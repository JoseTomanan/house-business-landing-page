# Google Apps Script availability web app

The web app reads evaluated values from `MASTER!A1:F` in the public workbook using the Advanced Sheets service with the `spreadsheets.readonly` scope. By default, when the calendar enters view, the landing page requests /api/availability once. The Next.js route fetches the deployed web app, validates its response, and returns only the calendar window and room statuses. Month changes reuse that result.

## Prepare the public workbook

1. Before Management attaches formulas, have their installer(s) delete the legacy `publishAvailability` and `hidePastRoomNights` triggers from this project's **Triggers** page. The publisher overwrites the cells intended for formulas. The new web app uses no triggers.
2. Keep the existing public workbook's `MASTER!A1:F1` headers as `Date`, `1`, `2`, `3`, `4`, and `5`. Management attaches and authorizes the cross-spreadsheet formulas in `MASTER`. Each formula imports dates from column A and Availability Status from column I of the private Room tabs `1` through `5`, matching by date. Limit imports to those columns and restrict edit access to trusted operators. [Google Sheets IMPORTRANGE documentation](https://support.google.com/docs/answer/3093340?hl=en)
3. Each row has one unique `YYYY-MM-DD` date. If formulas return native Sheets dates, set the date display format to `yyyy-mm-dd`. Each Room cell contains `Available`, `Booked`, `Unavailable`, or a blank.
4. Set the public workbook's **General access** to **Anyone with the link** and **Viewer**. Open the link signed out and confirm the `MASTER` matrix is visible with Viewer access.

## Deploy with clasp

Use the designated Google account with access to the Apps Script project and public workbook. Enable the Apps Script API in [Apps Script settings](https://script.google.com/home/usersettings). Create or reuse the standalone project and put its Script ID in an untracked local `clasp/.clasp.json` as `{"scriptId":"YOUR_SCRIPT_ID"}`.

From the repository root:

```sh
cd clasp
npx @google/clasp@3.3.0 login
npx @google/clasp@3.3.0 status
npx @google/clasp@3.3.0 push
npx @google/clasp@3.3.0 open-script
```

Confirm that `status` lists only `appsscript.json` and `Availability.gs` before pushing. The manifest enables the Advanced Sheets service. For a standard Google Cloud project, also enable the Google Sheets API in the associated Cloud project. [Advanced Google services](https://developers.google.com/apps-script/guides/services/advanced)

In the Apps Script editor, set `PUBLIC_SPREADSHEET_ID` in **Project Settings → Script properties** to the ID between `/d/` and `/edit` in the public workbook URL. Delete any legacy `PRIVATE_SPREADSHEET_ID` property. Under **Deploy**, create a versioned **Web app** deployment. For an existing web app, edit its deployment and select a new version to keep the same URL. Set **Execute as** to **Me** (the deploying account) and **Who has access** to **Anyone**, which allows signed-out guests. Authorize or reauthorize the deployment for the read-only Sheets scope if prompted. Copy the production URL ending in `/exec`. [Apps Script web app documentation](https://developers.google.com/apps-script/guides/web)

## Endpoint contract

`GET /exec` responds with JSON containing 365 consecutive date rows, from today through 364 nights ahead inclusive in `Asia/Manila`. Each date has statuses for rooms `1` through `5`. A missing date or blank status yields `null` for the affected Room Nights, meaning **Availability unknown**. The endpoint skips fully blank rows and omits valid rows outside the window. A sample of one row in the response:

```json
{
  "dates": [
    {
      "date": "2026-12-24",
      "rooms": {"1": "Available", "2": "Booked", "3": "Unavailable", "4": null, "5": "Available"}
    }
  ]
}
```

A read failure or invalid header, date, duplicate date, or status returns `{"error":"Availability unavailable."}`. Treat the error field as failure even when Apps Script returns HTTP 200. HTTP clients must follow redirects from Apps Script's Content Service. [Apps Script Content Service redirects](https://developers.google.com/apps-script/guides/content#redirects)

## Local comparison for issue #19

Six alternating pairs of production builds on loopback used fresh 390 × 844 Chromium contexts, December 25 in Manila and 484 synthetic dates. The baseline used the original full read. Both versions ran the script in Node with in-memory Sheets responses. The table reports medians in milliseconds. The first row measures from calendar intersection to two frames after today's button appeared. The jump measures from month selection to two frames after the destination day appeared.

| Measurement | Full year | Staged |
| --- | ---: | ---: |
| First month usable | 50 | 50 |
| First API request | 7 | 4 |
| Jump directly to month six | 29 | 29 |
| Sheets calls if staying in month one | 1 | 1 |
| Sheets calls if browsing ahead | 1 | 2 |

On this fixture the full read spans 2,910 cells. The initial request covers 234 cells and the remainder covers 1,968. The median second API request took 7 ms. The open-ended range can extend past the populated rows. Each layout fallback adds one full read. These timings exclude Google network, redirects, formula evaluation and Sheets execution. The live baseline in issue #19 recorded a 1,750 ms first month, including 1,701 ms for Google requests. Keep the single read pending a live comparison.

## Verify the prototype

1. Use a separate versioned test web app with the public workbook ID in Script Properties. Fetch `/exec` and `/exec?start=YYYY-MM-DD&end=YYYY-MM-DD` signed out. Bounds are inclusive, must occur exactly once each and must lie within the current Manila window. Invalid queries return the generic error before a Sheets call.
2. Compare the two ranges joined in date order with the full feed on a stable workbook, including blank statuses and the dates on either side of the split. Check with Management that row 2 advances to today and dates remain consecutive. On December 25, 2026 the first read requests `MASTER!A1:F39`. The second batches `MASTER!A1:F1` and `MASTER!A40:F366`. An unexpected date or row count triggers a full validated read. A successful bounded read validates only its header and requested rows. Errors and duplicate dates elsewhere can escape detection.
3. Point a local checkout's route at the test deployment. Compare the default `/api/availability` with `?range=initial` and the inclusive `?start=…&end=…` remainder. Each staged result has the full navigation `window`, requested `range` and date-keyed `availability`. Measure Sheets service calls in execution logs separately from signed-out browser timings. Include fallback frequency, first-month usability, direct jumps and browsing through month two.
4. Keep the full-year build unless the initial improvement consistently justifies the later wait. Deploy and verify the compatible script first. The previous script returns dates outside a requested range, which the website rejects. Build with `NEXT_PUBLIC_STAGED_AVAILABILITY=true` to enable the staged calendar. Unset the flag and rebuild to restore a single request.

## Verify the cutover

1. Open the production `/exec` URL signed out or fetch it with `curl --fail --location "YOUR_EXEC_URL"`. Confirm it returns JSON with 365 consecutive dates, today's Manila date first, and only dates and Room statuses.
2. With Management, choose an approved in-window source Room Night and confirm a representative status change in the private log. Wait for formula recalculation and verify that the new value reaches the corresponding cell in public `MASTER` and the same date and Room in `/exec`. If using a test status, restore the original availability and verify it propagates.
3. If the deployment URL changes, update the feed URL in `app/api/availability/route.ts` and verify the calendar against the signed-out feed.
