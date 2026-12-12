/*
 * Krushi Pranali: saves website orders and enquiries to this Google Sheet.
 *
 * Setup:
 * 1. Create a Google Sheet, then open Extensions > Apps Script.
 * 2. Paste this whole file into Code.gs and save.
 * 3. Deploy > New deployment > type "Web app".
 *    Execute as: Me. Who has access: Anyone.
 * 4. Copy the web app URL (ends in /exec) into SHEET_URL at the top of script.js.
 *
 * The "Orders" and "Enquiries" tabs are created on the first submission.
 * If you edit this file later, use Deploy > Manage deployments > Edit > New version
 * so the same URL keeps working.
 */

const SHEETS = {
  order: {
    name: 'Orders',
    cols: ['at', 'id', 'name', 'phone', 'address', 'city', 'pin', 'items', 'subtotal', 'shipping', 'total', 'pay', 'message'],
    head: ['Time', 'Order ID', 'Name', 'Mobile', 'Address', 'City / Village', 'PIN', 'Items', 'Subtotal (₹)', 'Delivery (₹)', 'Total (₹)', 'Payment', 'Message']
  },
  enquiry: {
    name: 'Enquiries',
    cols: ['at', 'name', 'village', 'crop', 'quantity', 'phone'],
    head: ['Time', 'Name', 'Village', 'Crop', 'Quantity', 'Mobile']
  }
};

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const data = JSON.parse(e.postData.contents);
    const cfg = SHEETS[data.type];
    if (!cfg) return reply({ ok: false, error: 'unknown type' });

    const ss = SpreadsheetApp.getActiveSpreadsheet();
    let sh = ss.getSheetByName(cfg.name);
    if (!sh) {
      sh = ss.insertSheet(cfg.name);
      sh.appendRow(cfg.head);
      sh.getRange(1, 1, 1, cfg.head.length).setFontWeight('bold');
      sh.setFrozenRows(1);
    }

    // store time as a real date; prefix text with ' so Sheets keeps "+91 ..." and PINs as typed
    const row = cfg.cols.map(c => {
      const v = data[c] ?? '';
      if (c === 'at') return v ? new Date(v) : new Date();
      return typeof v === 'string' && /^[+=\-@0-9]/.test(v) ? "'" + v : v;
    });
    sh.appendRow(row);
    return reply({ ok: true });
  } catch (err) {
    return reply({ ok: false, error: String(err) });
  } finally {
    lock.releaseLock();
  }
}

function reply(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
