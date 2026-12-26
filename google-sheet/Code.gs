// The Board Wrapped -> Google Sheet
// Saves every board answer and waiting-list email from wrapped/index.html as a new row in this Sheet.
//
// Setup, once:
// 1. Open a new Google Sheet (sheets.new) and name it, e.g. "The Board Wrapped responses".
// 2. In the Sheet: Extensions > Apps Script. Delete what is there, paste this whole file, and save.
// 3. Deploy > New deployment > the gear next to "Select type" > Web app.
//    Execute as: Me.   Who has access: Anyone.   Then Deploy, and allow access when Google asks.
// 4. Copy the "Web app" URL (it ends in /exec) and put it in SHEET in wrapped/index.html.
//
// If you change this script later: Deploy > Manage deployments > edit (pencil) > Version: New version > Deploy.
// The URL stays the same.

const TABS = {
  board_answers: { name: "Answers", head: ["Time", "Answer"], cells: r => [r.answer] },
  board_waitlist: { name: "Waiting list", head: ["Time", "Email", "Favourite board"], cells: r => [r.email, r.favourite_board] },
};

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const data = JSON.parse(e.postData.contents);
    const tab = TABS[data.table];
    if (!tab) return reply({ ok: false, error: "unknown table" });
    const book = SpreadsheetApp.getActiveSpreadsheet();
    const sheet = book.getSheetByName(tab.name) || book.insertSheet(tab.name);
    if (sheet.getLastRow() === 0) {
      sheet.appendRow(tab.head);
      sheet.setFrozenRows(1);
      sheet.getRange(1, 1, 1, tab.head.length).setFontWeight("bold");
    }
    sheet.appendRow([new Date()].concat(tab.cells(data.row || {}).map(clean)));
    return reply({ ok: true });
  } catch (err) {
    return reply({ ok: false, error: String(err) });
  } finally {
    lock.releaseLock();
  }
}

// Plain text only, at most 2000 characters, and never read as a formula
function clean(v) {
  const s = v == null ? "" : String(v).slice(0, 2000);
  return /^[=+\-@]/.test(s) ? "'" + s : s;
}

function reply(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
