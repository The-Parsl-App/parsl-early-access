// Parsl early access -> Customer CRM sheet
// Paste into Extensions > Apps Script in the Parsl Customer CRM sheet,
// set SECRET to the same value as SHEET_WEBHOOK_SECRET in Vercel,
// then Deploy > New deployment > Web app (Execute as: Me, Access: Anyone).
const SECRET = 'REPLACE_WITH_SECRET';
const TAB = 'Early access';
const HEAD = ['Received (Lagos)', 'Name', 'Organisation', 'Role', 'Buildings', 'Email or WhatsApp', 'Consent', 'Page', 'Status', 'Owner', 'Notes'];

function doPost(e) {
  const d = JSON.parse(e.postData.contents || '{}');
  if (d.secret !== SECRET) return out({ ok: false });
  const ss = SpreadsheetApp.getActive();
  let sh = ss.getSheetByName(TAB);
  if (!sh) { sh = ss.insertSheet(TAB); sh.appendRow(HEAD); sh.setFrozenRows(1); sh.getRange(1, 1, 1, HEAD.length).setFontWeight('bold'); }
  const when = Utilities.formatDate(new Date(d.receivedAt || Date.now()), 'Africa/Lagos', 'EEE d MMM yyyy, HH:mm');
  sh.appendRow([when, d.name, d.org, d.role, d.sites, d.contact, d.consent ? 'Yes' : 'No', d.page, 'New', 'Ade', '']);
  MailApp.sendEmail('theparslapp@gmail.com', 'New Parsl Ops early access request: ' + d.org,
    [d.name + ' (' + (d.role || 'role not given') + ') at ' + d.org, 'Buildings: ' + (d.sites || 'not given'), 'Contact: ' + d.contact, '', 'Reply within two working days. The row is in the Early access tab of the CRM.'].join('\n'));
  return out({ ok: true });
}
function out(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
