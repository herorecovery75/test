
/**
 * Smart Barber - Google Apps Script Backend (Real-time Optimized)
 */

const SPREADSHEET_ID = SpreadsheetApp.getActiveSpreadsheet().getId();
const BOOKINGS_SHEET = 'Bookings';
const CUSTOMERS_SHEET = 'Customers';

function doPost(e) {
  let result;
  try {
    const params = JSON.parse(e.postData.contents);
    const action = params.action;
    const data = params.data || {};

    switch (action) {
      case 'getBookings':
        result = getBookings();
        break;
      case 'saveBooking':
        result = saveBooking(data);
        break;
      case 'syncCustomer':
        result = syncCustomer(data);
        break;
      case 'updateBooking': // เพิ่มกรณีแก้ไขข้อมูลเต็มรูปแบบ
        result = updateBooking(data);
        break;
      case 'updateBookingStatus':
        result = updateBookingStatus(data);
        break;
      case 'deleteBooking':
        result = deleteBooking(data);
        break;
      case 'testConnection':
        result = { success: true };
        break;
      default:
        result = { error: 'Invalid action' };
    }
  } catch (err) {
    result = { error: err.toString() };
  }

  return ContentService.createTextOutput(JSON.stringify(result))
    .setMimeType(ContentService.MimeType.JSON);
}

// ... (doGet and other helper functions stay the same)

function updateBooking(data) {
  const sheet = getOrCreateSheet(BOOKINGS_SHEET);
  const rows = sheet.getDataRange().getValues();
  for (let i = 1; i < rows.length; i++) {
    if (String(rows[i][0]) === String(data.id)) {
      // Column index: ID(1), TS(2), Phone(3), Date(4), Time(5), Service(6), Status(7)
      sheet.getRange(i + 1, 3, 1, 5).setValues([[
        data.phone,
        data.date,
        data.time,
        data.service,
        data.status
      ]]);
      return { success: true };
    }
  }
  return { error: 'Not found' };
}

function updateBookingStatus(data) {
  const sheet = getOrCreateSheet(BOOKINGS_SHEET);
  const rows = sheet.getDataRange().getValues();
  for (let i = 1; i < rows.length; i++) {
    if (String(rows[i][0]) === String(data.id)) {
      sheet.getRange(i + 1, 7).setValue(data.status);
      return { success: true };
    }
  }
  return { error: 'Not found' };
}

// ... (rest of existing functions)

function getOrCreateSheet(name) {
  const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
  let sheet = ss.getSheetByName(name);
  if (!sheet) {
    sheet = ss.insertSheet(name);
    if (name === BOOKINGS_SHEET) {
      sheet.appendRow(['ID', 'Timestamp', 'Phone', 'Date', 'Time', 'Service', 'Status']);
      sheet.getRange(1, 1, 1, 7).setFontWeight('bold').setBackground('#f1c40f');
    } else if (name === CUSTOMERS_SHEET) {
      sheet.appendRow(['Phone', 'Name', 'History']);
      sheet.getRange(1, 1, 1, 3).setFontWeight('bold').setBackground('#3498db').setFontColor('white');
    }
  }
  return sheet;
}

function saveBooking(booking) {
  const sheet = getOrCreateSheet(BOOKINGS_SHEET);
  const id = 'BK' + Date.now().toString().slice(-6);
  sheet.appendRow([
    id,
    new Date(),
    booking.phone,
    booking.date,
    booking.time,
    booking.service,
    'pending'
  ]);
  return { success: true, id: id };
}

function getBookings() {
  const sheet = getOrCreateSheet(BOOKINGS_SHEET);
  const data = sheet.getDataRange().getValues();
  if (data.length <= 1) return [];
  data.shift(); 
  return data.map(row => ({
    id: String(row[0]),
    timestamp: row[1],
    phone: row[2],
    date: row[3],
    time: row[4],
    service: row[5],
    status: row[6] || 'pending'
  })).reverse();
}

function deleteBooking(data) {
  const sheet = getOrCreateSheet(BOOKINGS_SHEET);
  const rows = sheet.getDataRange().getValues();
  for (let i = 1; i < rows.length; i++) {
    if (String(rows[i][0]) === String(data.id)) {
      sheet.deleteRow(i + 1);
      return { success: true };
    }
  }
  return { error: 'Not found' };
}

function syncCustomer(customer) {
  const sheet = getOrCreateSheet(CUSTOMERS_SHEET);
  const data = sheet.getDataRange().getValues();
  let found = false;
  for (let i = 1; i < data.length; i++) {
    if (data[i][0] == customer.phone) {
      found = true;
      break;
    }
  }
  if (!found) {
    sheet.appendRow([customer.phone, customer.name || 'Customer', '']);
  }
  return { success: true };
}
