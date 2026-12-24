# Google Apps Script availability web app

The web app reads evaluated values from `MASTER!A1:F` in the public workbook using the Advanced Sheets service with the `spreadsheets.readonly` scope. When the calendar enters view, the landing page requests /api/availability once. The Next.js route fetches the deployed web app, validates its response, and returns only the calendar window and room statuses. Month changes reuse that result.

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

## Verify the cutover

1. Open the production `/exec` URL signed out or fetch it with `curl --fail --location "YOUR_EXEC_URL"`. Confirm it returns JSON with 365 consecutive dates, today's Manila date first, and only dates and Room statuses.
2. With Management, choose an approved in-window source Room Night and confirm a representative status change in the private log. Wait for formula recalculation and verify that the new value reaches the corresponding cell in public `MASTER` and the same date and Room in `/exec`. If using a test status, restore the original availability and verify it propagates.
3. If the deployment URL changes, update the feed URL in `app/api/availability/route.ts` and verify the calendar against the signed-out feed.
