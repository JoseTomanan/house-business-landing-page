# Tomanan Transient House

Guests can browse five rooms in Sta. Barbara, Pangasinan, compare nightly rates, check availability and send a booking inquiry through Messenger, Viber, or WhatsApp. **An inquiry leaves the room available.** After payment, record the booking in the private Google Sheet.

## Owner’s guide

You can make routine updates in a web browser. You’ll need edit access to the private Google Sheet for availability and a GitHub account with write access to this repository for website changes.

| What do you want to change? | Where to go |
| --- | --- |
| Book a room, block dates or reopen a night | [Private Google Sheet instructions](#update-availability) |
| Nightly rates, address, map pin or contact details | [constants.ts](constants.ts) |
| Room cover or gallery photos | [app/room-photos](app/room-photos) |
| Room name or guest capacity | [components/room-carousel.tsx](components/room-carousel.tsx) |
| House photos at the top of the page | [app/hero](app/hero) |

### Update availability

1. Open the **private** booking spreadsheet. Choose the tab matching the room number, from `1` to `5`.
2. Find the date in column **A**. In the same row, set **Availability Status** in column **I** to `Booked` after payment, `Unavailable` for repairs or other closures, or `Available` to reopen the night. A blank cell shows **Availability unknown**.
3. Repeat for each night of the stay. For a Friday arrival and Sunday checkout, mark **Friday and Saturday** as booked. Sunday stays open for the next guest. Check-in starts at 2 p.m. and checkout is by noon, local time.
4. Give Google Sheets time to update, then reload the website and select the dates in the calendar. Check the status beside the correct room number.

Keep guest names, contact details and payments private. The public `MASTER` sheet copies dates and room statuses automatically. Editing its cells can break the formulas.

### Save a website change on GitHub

1. Sign in to [the repository](https://github.com/JoseTomanan/house-business-landing-page) on a computer. Open the file or folder from the table above.
2. For text, click the **pencil** to edit. For photos, choose **Add file → Upload files** inside the correct folder. Follow the examples below.
3. Review the changes, then click **Commit changes**. A commit saves a version you can refer back to. Give it a short description such as `Update Room 4 nightly rate`.
4. Choose **Create a new branch** to keep your edits separate until review. Give it a short name like `room-4-rate`, save, then follow the prompts to **Create pull request**. This asks the site maintainer to review and combine your changes with the main website files.
5. Wait for the automated checks to pass. If a check fails, send the pull request link to the maintainer. Once the change is merged into `main` and the updated site is published, open the live website on your phone and verify the change.

If you can’t see the editing or upload controls, ask the repository owner for write access.

### Change a nightly rate or contact detail

Open [constants.ts](constants.ts). **Constants** are saved settings the website reuses. Find the setting by name with **Ctrl+F** (Mac **⌘+F**). Change only the value after the equals sign. Keep the name, quotation marks around text and final semicolon in place.

For example, to charge **₱1,500 per night for Room 4**, find `ROOM_4_NIGHTLY_RATE` and change its line to

```ts
export const ROOM_4_NIGHTLY_RATE = 1_500;
```

The underscore separates thousands. You can also type `1500`. Use whole pesos without quotes, commas or a peso sign. The website adds the currency formatting. For another room, find the same setting with that room’s number.

| Setting | What to enter |
| --- | --- |
| `HOUSE_ADDRESS` | The full address guests should see. |
| `GOOGLE_MAPS_URL` | The link copied from **Share → Copy link** on the correct Google Maps pin. Update this separately from the address. |
| `FACEBOOK_PAGE_ID` | The numeric Facebook page ID inside the quotes. Both Facebook and Messenger links use it. Leave the two link formulas below it intact. |
| `VIBER_NUMBER`, `WHATSAPP_NUMBER`, `MOBILE_NUMBER` | Each service has its own number. Use international format, for example `"+63 908 811 8119"`. If all three use the new number, edit all three lines. |

After publication, check the rate on the right room and tap any changed links to confirm they open the correct location, page or contact.

### Add or replace room photos

**The filename tells the website which room gets the photo.** The cover appears first. Tap the room picture to see the rest in filename order.

| Room | Cover photo | Next extra photo if a, b and c are taken |
| --- | --- | --- |
| 1 · Terrace Room | `room-1.webp` | `room-1d.webp` |
| 2 · Intimacy Room | `room-2.webp` | `room-2d.webp` |
| 3 · Super Private Room | `room-3.webp` | `room-3d.webp` |
| 4 · French Room | `room-4.webp` | `room-4d.webp` |
| 5 · Family Room | `room-5.webp` | `room-5d.webp` |

1. Save a copy of your photo in **WebP** format using your photo editor’s export or conversion option. Changing the filename alone leaves a JPEG or PNG in its original format.
2. Look in [app/room-photos](app/room-photos) for names already in use. To **add** two photos to Room 2 after `room-2c.webp`, name them `room-2d.webp` and `room-2e.webp`. Use exactly one lowercase letter after the room number. The gallery skips names like `room-2aa.webp` and `room-2-bed.webp`. Gaps in the letters are fine.
3. To **replace** a photo, use its exact existing filename. For example, uploading `room-2.webp` replaces Room 2’s cover. Check the room number before uploading.
4. Upload the files directly into [app/room-photos](app/room-photos) and follow [the GitHub steps](#save-a-website-change-on-github). The site finds matching photos automatically when it’s built.
5. After publication, tap the room cover, swipe through the gallery and check that the cover, order and room are correct.

To **remove** an extra photo, open it on GitHub, choose **Delete file** from the file menu and save the change for review. Keep a cover for each room.

### Change room names, guest counts or house photos

- **Room details** — Open [room-carousel.tsx](components/room-carousel.tsx) and find the room by its current name. Edit only the text inside the quotes after `name:` or `guests:`, for example `guests: "1–3"`. Keep the room number and rate reference together so the photos and price match.
- **House slideshow** — Replace the matching WebP file in [app/hero](app/hero) using its exact name. Use `house.webp` for the street view, `house2.webp` for the driveway and `roof-deck.webp` for the roof deck. Ask the maintainer to update [the slideshow descriptions](components/hero-carousel.tsx) if the view changes or to add a new slide.

## Developer setup

The site uses Next.js, React and TypeScript. Use Node.js 24 to match [CI](.github/workflows/ci.yml). From the repository root, run

```sh
npm ci
npm run dev
```

Open [localhost:3000](http://localhost:3000). For a production build, run `npm run build` followed by `npm start`.

Run the same checks as CI with

```sh
npm run typecheck
npm test
npx playwright install --with-deps chromium
npm run test:browser
```

The calendar requests [the availability route](app/api/availability/route.ts), which reads a Google Apps Script feed covering 365 nights starting today in Manila. See the [Apps Script setup and verification guide](clasp/README.md) for workbook permissions, deployment and feed changes. [CONTEXT.md](CONTEXT.md) defines the booking terms.

The default calendar loads all 365 nights on first intersection. To try the two-stage prototype locally, run `NEXT_PUBLIC_STAGED_AVAILABILITY=true npm run dev` against a compatible test feed. Playwright enables this setting and supplies fixture responses. The first request covers the current and following months. Choosing the second or a later month, or searching for a stay that needs later nights, starts one request for the rest of the window. Keep the flag unset for the single-request build until the [deployment checks](clasp/README.md#verify-the-prototype) pass.
