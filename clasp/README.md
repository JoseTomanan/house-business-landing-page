# Google Apps Script availability publisher

This standalone Apps Script reads column A (date) and column I (Availability Status) from tabs `1` through `5` in the private spreadsheet. Use Google Sheets date cells or ISO date text (`YYYY-MM-DD`) in column A. Column I accepts `Available`, `Booked`, and `Unavailable`. Missing Room Nights and blank statuses produce empty cells in the public matrix.

## Set up the Apps Script project

Use the Google account that can edit the private spreadsheet and will own the public spreadsheet and the scheduled triggers. Enable the Apps Script API in [Apps Script settings](https://script.google.com/home/usersettings).

Create a standalone project in [Apps Script](https://script.google.com/) and copy its Script ID from **Project Settings**. In this folder, create a local `.clasp.json` with `{"scriptId":"YOUR_SCRIPT_ID"}`. Use the existing publisher's Script ID when setting up another checkout.

From the repository root, run:

```sh
cd clasp
npx @google/clasp@3.3.0 login
npx @google/clasp@3.3.0 status
npx @google/clasp@3.3.0 push
npx @google/clasp@3.3.0 open-script
```

Confirm `status` lists only `appsscript.json` and `Availability.gs` before pushing.

## Create and verify the public spreadsheet

1. In the Apps Script editor under **Project Settings → Script properties**, set `PRIVATE_SPREADSHEET_ID` to the ID between `/d/` and `/edit` in the private spreadsheet URL.
2. For an existing public workbook, set `PUBLIC_SPREADSHEET_ID` to its ID in Script Properties. Dedicate the workbook to the feed with just `MASTER` and the headers `Date`, `1`, `2`, `3`, `4`, and `5` in `A1:F1`. To create a new workbook instead, run `createPublicAvailabilitySpreadsheet` and grant the requested permissions. It saves `PUBLIC_SPREADSHEET_ID` and shows the spreadsheet URL in the execution log. Later runs return that spreadsheet.
3. Run `publishAvailability`. Confirm it leaves the headers in place and writes one row per date from `A2` onward. Check a known Room Night against the private log. Verify a representative status change using a controlled test date or the next real booking update.
4. In the public spreadsheet, set **General access** to **Anyone with the link** and the role to **Viewer**. Open the URL signed out to confirm access. Share the URL and range `MASTER!A1:F` with the website integrator.
5. Run `installAvailabilityTrigger` as the designated owner. For existing projects, rerun it after pushing this update to add the nightly schedule. A manual run of `publishAvailability` refreshes the feed sooner.

The installer schedules publishing every 15 minutes and runs `hidePastRoomNights` daily between 12:00 and 12:30 a.m. Manila time using [Apps Script's trigger window](https://developers.google.com/apps-script/reference/script/clock-trigger-builder#nearMinute(Integer)). The nightly job hides rows dated before today in tabs `1` through `5` of the private spreadsheet. Today's rows stay visible, and past rows can be unhidden to review booking history. Run `hidePastRoomNights` manually to apply the cleanup immediately.

The public feed contains literal values for today through 89 days ahead in `Asia/Manila`. Dates are ISO text. Each run replaces the previous snapshot, including removing nights that have left the window. A missing source tab, invalid in-window status, or duplicate in-window Room Night with a status stops publishing and leaves the last successful snapshot in place. Inspect failures in **Executions** in the Apps Script editor. Keep the private spreadsheet ID and local clasp configuration out of Git.

The production deployment secret is named `PRIVATE_SPREADSHEET_ID` in GitHub Actions. The Apps Script runtime reads its own Script Property of the same name.
