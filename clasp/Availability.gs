const PROPERTY_TIME_ZONE = 'Asia/Manila';
const ROOM_NAMES = ['1', '2', '3', '4', '5'];
const AVAILABILITY_STATUSES = ['Available', 'Booked', 'Unavailable'];
const MASTER_NAME = 'MASTER';
const MASTER_HEADER = ['Date', ...ROOM_NAMES];
const WINDOW_NIGHTS = 90;
const PRIVATE_ID_PROPERTY = 'PRIVATE_SPREADSHEET_ID';
const PUBLIC_ID_PROPERTY = 'PUBLIC_SPREADSHEET_ID';

function createPublicAvailabilitySpreadsheet() {
  const lock = LockService.getScriptLock();
  lock.waitLock(30000);
  try {
    const properties = PropertiesService.getScriptProperties();
    const existingId = properties.getProperty(PUBLIC_ID_PROPERTY);
    if (existingId) {
      console.log(SpreadsheetApp.openById(existingId).getUrl());
      return;
    }

    const spreadsheet = SpreadsheetApp.create('Tomanan Transient House Availability');
    spreadsheet.setSpreadsheetTimeZone(PROPERTY_TIME_ZONE);
    const master = spreadsheet.getSheets()[0];
    master.setName(MASTER_NAME);
    master.getRange(1, 1, 1, MASTER_HEADER.length).setValues([MASTER_HEADER]);
    master.setFrozenRows(1);
    SpreadsheetApp.flush();
    properties.setProperty(PUBLIC_ID_PROPERTY, spreadsheet.getId());
    console.log(spreadsheet.getUrl());
  } finally {
    lock.releaseLock();
  }
}

function publishAvailability() {
  const lock = LockService.getScriptLock();
  lock.waitLock(30000);
  try {
    const properties = PropertiesService.getScriptProperties();
    const privateId = properties.getProperty(PRIVATE_ID_PROPERTY);
    const publicId = properties.getProperty(PUBLIC_ID_PROPERTY);
    if (!privateId || !publicId || privateId === publicId) {
      throw new Error('Set distinct private and public spreadsheet IDs before publishing.');
    }

    const source = SpreadsheetApp.openById(privateId);
    const sourceTimeZone = source.getSpreadsheetTimeZone();
    const today = Utilities.formatDate(new Date(), PROPERTY_TIME_ZONE, 'yyyy-MM-dd');
    const date = new Date(today + 'T00:00:00Z');
    const dates = Array.from({ length: WINDOW_NIGHTS }, () => {
      const dateKey = date.toISOString().slice(0, 10);
      date.setUTCDate(date.getUTCDate() + 1);
      return dateKey;
    });
    const lastDate = dates[dates.length - 1];
    const rooms = ROOM_NAMES.map(room => readRoomNights_(source, room, sourceTimeZone, today, lastDate));
    const rows = dates.map(dateKey => [dateKey, ...rooms.map(room => room.get(dateKey) ?? '')]);

    const destination = SpreadsheetApp.openById(publicId);
    const sheets = destination.getSheets();
    if (sheets.length !== 1 || sheets[0].getName() !== MASTER_NAME) {
      throw new Error('The public spreadsheet must contain exactly one tab named MASTER.');
    }

    const master = sheets[0];
    const [header] = master.getRange(1, 1, 1, MASTER_HEADER.length).getDisplayValues();
    if (MASTER_HEADER.some((label, index) => header[index] !== label)) {
      throw new Error('Expected MASTER headers Date, 1, 2, 3, 4, and 5 in A1:F1.');
    }

    const writeHeight = Math.max(rows.length, master.getLastRow() - 1);
    while (rows.length < writeHeight) {
      rows.push(MASTER_HEADER.map(() => ''));
    }
    master.getRange(2, 1, WINDOW_NIGHTS, 1).setNumberFormat('@');
    master.getRange(2, 1, writeHeight, MASTER_HEADER.length).setValues(rows);
    SpreadsheetApp.flush();
    console.log(`Published availability for ${WINDOW_NIGHTS} dates from ${today} through ${lastDate}.`);
  } finally {
    lock.releaseLock();
  }
}

function getRoomSheet_(source, room) {
  const sheet = source.getSheetByName(room);
  if (!sheet) {
    throw new Error(`The private spreadsheet is missing Room ${room}'s tab.`);
  }
  return sheet;
}

function readRoomNights_(source, room, sourceTimeZone, firstDate, lastDate) {
  const sheet = getRoomSheet_(source, room);
  const rowCount = sheet.getLastRow();
  const roomNights = new Map();
  if (rowCount === 0) {
    return roomNights;
  }

  const dates = sheet.getRange(1, 1, rowCount, 1).getValues();
  const statuses = sheet.getRange(1, 9, rowCount, 1).getValues();
  dates.forEach(([value], index) => {
    const date = roomNightDate_(value, sourceTimeZone);
    if (!date || date < firstDate || date > lastDate) {
      return;
    }

    const [status] = statuses[index];
    if (status === '') {
      return;
    }
    if (!AVAILABILITY_STATUSES.includes(status)) {
      throw new Error(`Invalid Availability Status in Room ${room}, cell I${index + 1}.`);
    }
    if (roomNights.has(date)) {
      throw new Error(`Duplicate Room Night for Room ${room} on ${date}.`);
    }
    roomNights.set(date, status);
  });

  return roomNights;
}

function roomNightDate_(value, sourceTimeZone) {
  if (value instanceof Date && !Number.isNaN(value.getTime())) {
    return Utilities.formatDate(value, sourceTimeZone, 'yyyy-MM-dd');
  }
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return null;
  }
  const parsed = new Date(value + 'T00:00:00Z');
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value
    ? value
    : null;
}

function hidePastRoomNights() {
  const lock = LockService.getScriptLock();
  lock.waitLock(30000);
  try {
    const properties = PropertiesService.getScriptProperties();
    const privateId = properties.getProperty(PRIVATE_ID_PROPERTY);
    if (!privateId || privateId === properties.getProperty(PUBLIC_ID_PROPERTY)) {
      throw new Error('Set a private spreadsheet ID distinct from the public spreadsheet ID.');
    }

    const source = SpreadsheetApp.openById(privateId);
    const sourceTimeZone = source.getSpreadsheetTimeZone();
    const today = Utilities.formatDate(new Date(), PROPERTY_TIME_ZONE, 'yyyy-MM-dd');
    const sheets = ROOM_NAMES.map(room => getRoomSheet_(source, room));
    for (const sheet of sheets) {
      const rowCount = sheet.getLastRow();
      if (rowCount === 0) {
        continue;
      }

      const dates = sheet.getRange(1, 1, rowCount, 1).getValues();
      let firstPastRow = 0;
      for (let index = 0; index < dates.length; index++) {
        const date = roomNightDate_(dates[index][0], sourceTimeZone);
        const row = index + 1;
        if (date && date < today) {
          if (!firstPastRow) {
            firstPastRow = row;
          }
        } else if (firstPastRow) {
          sheet.hideRows(firstPastRow, row - firstPastRow);
          firstPastRow = 0;
        }
      }
      if (firstPastRow) {
        sheet.hideRows(firstPastRow, rowCount - firstPastRow + 1);
      }
    }
    SpreadsheetApp.flush();
  } finally {
    lock.releaseLock();
  }
}

function installAvailabilityTrigger() {
  const lock = LockService.getScriptLock();
  lock.waitLock(30000);
  try {
    const clockHandlers = new Set(
      ScriptApp.getProjectTriggers()
        .filter(trigger => trigger.getEventType() === ScriptApp.EventType.CLOCK)
        .map(trigger => trigger.getHandlerFunction())
    );
    if (!clockHandlers.has('publishAvailability')) {
      ScriptApp.newTrigger('publishAvailability').timeBased().everyMinutes(15).create();
    }
    if (!clockHandlers.has('hidePastRoomNights')) {
      // Apps Script can run up to 15 minutes on either side of the target minute.
      ScriptApp.newTrigger('hidePastRoomNights')
        .timeBased()
        .atHour(0)
        .nearMinute(15)
        .everyDays(1)
        .inTimezone(PROPERTY_TIME_ZONE)
        .create();
    }
  } finally {
    lock.releaseLock();
  }
}
