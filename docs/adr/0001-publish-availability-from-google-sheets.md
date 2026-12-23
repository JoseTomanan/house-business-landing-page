# Publish availability from Google Sheets

Management records each room night's availability in column K of the existing room income logs. Spreadsheet formulas consolidate Room, Date, and Status into a separate private master spreadsheet and generate monthly matrices in a public spreadsheet. The website reads the public spreadsheet through the Google Sheets API, which keeps guest names and payment records out of the website's data source and lets management update each room night once.

## Consequences

Formula updates can take time to reach the public spreadsheet, so the calendar may briefly show an earlier status. The website loads availability when a guest opens the calendar, and management confirms availability in Messenger.
