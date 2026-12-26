const PROPERTY_TIME_ZONE = 'Asia/Manila';
const WINDOW_NIGHTS = 365;
const ROOM_NUMBERS = ['1', '2', '3', '4', '5'];
const MASTER_HEADER = ['Date', ...ROOM_NUMBERS];
const STATUSES = new Set(['Available', 'Booked', 'Unavailable']);

const READ_OPTIONS = {
  valueRenderOption: 'UNFORMATTED_VALUE',
  dateTimeRenderOption: 'FORMATTED_STRING',
};

function doGet(e) {
  try {
    const publicId = PropertiesService.getScriptProperties().getProperty('PUBLIC_SPREADSHEET_ID');
    if (!publicId) {
      throw new Error('Missing public workbook ID.');
    }

    const today = Utilities.formatDate(new Date(), PROPERTY_TIME_ZONE, 'yyyy-MM-dd');
    const parameters = e?.parameters || {};
    const parameterCount = Object.keys(parameters).length;
    const bounded = parameterCount > 0;
    const lastNight = dateAfter_(today, WINDOW_NIGHTS - 1);
    const start = bounded ? parameters.start?.[0] : today;
    const end = bounded ? parameters.end?.[0] : lastNight;
    if (bounded && (parameterCount !== 2
        || parameters.start?.length !== 1 || parameters.end?.length !== 1
        || !isDateKey_(start) || !isDateKey_(end)
        || start < today || end < start || end > lastNight)) {
      throw new Error('Invalid availability range.');
    }
    const count = daysBetween_(start, end) + 1;
    const nights = Array.from({ length: count }, (_, index) => dateAfter_(start, index));
    let values;
    if (bounded) {
      // Only trust row offsets when every requested date matches the rolling layout.
      const first = daysBetween_(today, start) + 2;
      values = readRange_(publicId, first, first + count - 1);
      if (!values || values.length !== count + 1
          || nights.some((date, index) => values[index + 1]?.[0] !== date)) {
        values = null;
      }
    }
    if (!values) {
      values = Sheets.Spreadsheets.Values.get(publicId, 'MASTER!A1:F', READ_OPTIONS).values;
    }
    return json_({ dates: normalizeAvailability_(values, nights) });
  } catch {
    console.error('The public availability feed could not be read or validated.');
    return json_({ error: 'Availability unavailable.' });
  }
}

function daysBetween_(first, last) {
  return (Date.parse(last) - Date.parse(first)) / 86400000;
}

function dateAfter_(start, days) {
  return new Date(Date.parse(start) + days * 86400000).toISOString().slice(0, 10);
}

function readRange_(publicId, first, last) {
  const service = Sheets.Spreadsheets.Values;
  if (first === 2) {
    return service.get(publicId, 'MASTER!A1:F' + last, READ_OPTIONS).values;
  }
  const { valueRanges } = service.batchGet(publicId, {
    ...READ_OPTIONS,
    ranges: ['MASTER!A1:F1', 'MASTER!A' + first + ':F' + last],
  });
  return [...(valueRanges[0].values || []), ...(valueRanges[1].values || [])];
}

function normalizeAvailability_(values, nights) {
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

  const unknown = Object.fromEntries(ROOM_NUMBERS.map(room => [room, null]));
  return nights.map(date => ({ date, rooms: roomsByDate.get(date) ?? unknown }));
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
