const PROPERTY_TIME_ZONE = 'Asia/Manila';
const WINDOW_NIGHTS = 365;
const ROOM_NUMBERS = ['1', '2', '3', '4', '5'];
const MASTER_HEADER = ['Date', ...ROOM_NUMBERS];
const STATUSES = new Set(['Available', 'Booked', 'Unavailable']);

function doGet() {
  try {
    const publicId = PropertiesService.getScriptProperties().getProperty('PUBLIC_SPREADSHEET_ID');
    if (!publicId) {
      throw new Error('Missing public workbook ID.');
    }

    const { values } = Sheets.Spreadsheets.Values.get(publicId, 'MASTER!A1:F', {
      valueRenderOption: 'UNFORMATTED_VALUE',
      dateTimeRenderOption: 'FORMATTED_STRING',
    });
    const today = Utilities.formatDate(new Date(), PROPERTY_TIME_ZONE, 'yyyy-MM-dd');
    return json_({ dates: normalizeAvailability_(values, today) });
  } catch {
    console.error('The public availability feed could not be read or validated.');
    return json_({ error: 'Availability unavailable.' });
  }
}

function normalizeAvailability_(values, today) {
  const [header, ...rows] = values || [];
  if (!header || header.length !== MASTER_HEADER.length
      || MASTER_HEADER.some((label, index) => String(header[index]) !== label)) {
    throw new Error('Invalid MASTER header.');
  }

  const roomsByDate = new Map();
  for (const [date, ...statuses] of rows) {
    const rooms = Object.fromEntries(ROOM_NUMBERS.map((room, index) => {
      const status = statuses[index];
      if (status == null || status === '') return [room, null];
      if (!STATUSES.has(status)) throw new Error('Invalid Room Night status.');
      return [room, status];
    }));

    if (date == null || date === '') {
      if (Object.values(rooms).some(status => status !== null)) {
        throw new Error('Room Night status is missing a date.');
      }
      continue;
    }
    if (!isDateKey_(date) || roomsByDate.has(date)) {
      throw new Error('Invalid or duplicate Room Night date.');
    }
    roomsByDate.set(date, rooms);
  }

  const date = new Date(today + 'T00:00:00Z');
  const unknown = Object.fromEntries(ROOM_NUMBERS.map(room => [room, null]));
  return Array.from({ length: WINDOW_NIGHTS }, () => {
    const dateKey = date.toISOString().slice(0, 10);
    date.setUTCDate(date.getUTCDate() + 1);
    return { date: dateKey, rooms: roomsByDate.get(dateKey) ?? unknown };
  });
}

function isDateKey_(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }
  const parsed = new Date(value + 'T00:00:00Z');
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
}

function json_(payload) {
  return ContentService.createTextOutput(JSON.stringify(payload)).setMimeType(ContentService.MimeType.JSON);
}
