import { getAvailabilityWindow, parseAvailability } from "@/lib/availability";

const feedUrl = "https://script.google.com/macros/s/AKfycbxq8i1s1U5NcZvDZY77loQ3VtFXz8Hz2jmlZrQZYMh_F-g4pbSZho9IUAySznHfJXlr/exec";

export async function GET() {
  try {
    const response = await fetch(feedUrl, { cache: "no-store", signal: AbortSignal.timeout(15000) });
    if (!response.ok) throw new Error("Availability request failed");

    const feed: unknown = await response.json();
    const { nights, ...window } = getAvailabilityWindow(new Date());
    const availability = parseAvailability(feed, nights);
    return Response.json({ window, availability }, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return Response.json({ error: "Availability unavailable." }, { status: 502 });
  }
}
