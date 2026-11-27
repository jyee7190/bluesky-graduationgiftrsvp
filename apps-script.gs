/**
 * Paste this into Extensions > Apps Script inside your Google Sheet.
 * It receives each form submission and adds one row to the "Responses" tab.
 */

var HEADERS = [
  "Timestamp", "Category", "Name", "Attending", "Note",
  "Address 1", "Address 2", "City", "Postcode", "State", "Country",
  "Portfolio consent"
];

// Run this once by hand (select setupSheet, press Run) to create the tab and headers.
function setupSheet() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName("Responses") || ss.insertSheet("Responses");
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(HEADERS);
    sheet.setFrozenRows(1);
    sheet.getRange(1, 1, 1, HEADERS.length).setFontWeight("bold");
  }
}

function doPost(e) {
  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    var p = e.parameter || {};
    var out = ContentService.createTextOutput(JSON.stringify({ ok: true }))
      .setMimeType(ContentService.MimeType.JSON);

    // Ignore empty or junk submissions
    if (!p.name || !p.category) return out;

    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var sheet = ss.getSheetByName("Responses");
    if (!sheet) { setupSheet(); sheet = ss.getSheetByName("Responses"); }

    sheet.appendRow([
      new Date(),
      safe(p.category), safe(p.name), safe(p.attending), safe(p.note),
      safe(p.address1), safe(p.address2), safe(p.city), safe(p.postcode),
      safe(p.state), safe(p.country),
      safe(p.consent)
    ]);
    return out;
  } finally {
    lock.release();
  }
}

// Stops anything typed in the form from being treated as a spreadsheet formula.
function safe(v) {
  v = (v || "").toString().slice(0, 500);
  return /^[=+\-@]/.test(v) ? "'" + v : v;
}
