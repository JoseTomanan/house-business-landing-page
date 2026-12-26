import { getAvailabilityWindow, getRequestedNights, parseAvailability } from "@/lib/availability";

const feedUrl = "https://script.google.com/macros/s/AKfycbxq8i1s1U5NcZvDZY77loQ3VtFXz8Hz2jmlZrQZYMh_F-g4pbSZho9IUAySznHfJXlr/exec";

export async function GET(request: Request) {
  const query = new URL(request.url).searchParams;
  const current = getAvailabilityWindow(new Date());
  const requested = getRequestedNights(current, query);
  const { start, end, months } = current;
  if (!requested) {
    return Response.json({ error: "Invalid availability range." }, { status: 400 });
  }

  const range = query.size ? { start: requested[0], end: requested[requested.length - 1] } : undefined;
  const url = new URL(feedUrl);
  if (range) url.search = new URLSearchParams(range).toString();

  try {
    const response = await fetch(url, { cache: "no-store", signal: AbortSignal.timeout(15000) });
    if (!response.ok) throw new Error("Availability request failed");

    const feed: unknown = await response.json();
    const availability = parseAvailability(feed, requested);
    return Response.json(
      { window: { start, end, months }, range, availability },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch {
    return Response.json({ error: "Availability unavailable." }, { status: 502 });
  }
}
