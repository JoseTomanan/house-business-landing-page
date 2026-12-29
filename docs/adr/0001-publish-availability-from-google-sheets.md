# Publish availability from Google Sheets

Management records Availability Status in column I alongside the date in column A of the private room tabs `1` through `5`. Management attaches cross-spreadsheet formulas in the separate public workbook's `MASTER` tab and authorizes the import. The formulas use only dates and statuses and match each Room Night by date. Public sharing is Viewer access, and editing access is restricted to trusted operators because destination editors can import other ranges from an authorized source. [Google Sheets IMPORTRANGE documentation](https://support.google.com/docs/answer/3093340?hl=en)

`MASTER!A1:F` has headers `Date`, `1`, `2`, `3`, `4`, and `5`. Each row represents one date in `YYYY-MM-DD` format and each Room has one cell containing `Available`, `Booked`, `Unavailable`, or a blank. The calendar covers today through 364 nights ahead in `Asia/Manila`. An empty status cell or a missing date appears as **Availability unknown**.

The standalone Apps Script tracked in `clasp/` is a read-only web app. Its `GET /exec` endpoint reads evaluated values from `MASTER!A1:F` in the configured public workbook and returns normalized JSON for the calendar's 365-night window. Its deployment needs the public workbook ID only. The API returns dates and room statuses, with a generic error if the feed is unavailable or invalid. The website fetches that endpoint when a guest opens the calendar and uses the response to build the monthly matrix. The deployment is verified without signing in. [Apps Script web app documentation](https://developers.google.com/apps-script/guides/web)

## Conditional two-stage read (issue #19)

The default remains one full read. The prototype trades a second request for guests browsing ahead for a smaller first Sheets read. Selecting the second or a later month triggers one read for the remaining nights. A stay search also triggers this read when a check-in in the first month needs coverage beyond the initial two months (#22). A successful range establishes coverage even if some dates have no known statuses. A new Manila day invalidates the old window on navigation.

Row offsets depend on a rolling layout. Verify the header and every requested date, then use the full validated read if dates are missing or shifted. The shortcut cannot detect errors or duplicate dates outside its rows. Adoption requires Management to confirm the layout and a separate deployment to demonstrate consistently faster first-month access with acceptable later waits. The no-query path supports rollback.

## Consequences

Google Sheets formula recalculation controls when source changes appear in `MASTER`. At cutover, remove any previously installed publishing trigger so the formulas retain control of the cells. Verify that a representative status change reaches `MASTER` and the deployed endpoint. Management confirms availability in Messenger.
