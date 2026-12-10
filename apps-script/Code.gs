/**
 * Ninnio parent survey: stores answers in this Google Sheet and serves live counts.
 * Deploy: Deploy → New deployment → Web app, Execute as: Me, Who has access: Anyone.
 * Put the web app URL into config.js (ENDPOINT) on the survey site.
 */
// The Google Sheet that holds the answers (its id is in its URL). Empty = the Sheet this script is bound to.
const SPREADSHEET_ID = '1BGYFUqhTld5jMl5Z5wU1Cl0cTadMonamLo0E3-36Hww';
const SHEET = 'Answers';
const META = ['received_at', 'id', 'lang', 'source'];
// Answers that can hold personal text: kept in the Sheet, never in public counts.
const PRIVATE = ['country', 'story', 'more', 'email', 'talk', 'other'];
const MAX_BODY = 20000;

function sheet_() {
  const ss = SPREADSHEET_ID ? SpreadsheetApp.openById(SPREADSHEET_ID) : SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(SHEET);
  if (!sh) {
    sh = ss.insertSheet(SHEET);
    sh.appendRow(META);
    sh.setFrozenRows(1);
  }
  return sh;
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    const body = (e.postData && e.postData.contents) || '';
    if (body.length > MAX_BODY) return json_({ ok: false, error: 'too_large' });
    const data = JSON.parse(body);
    if (!/^[0-9a-f-]{36}$/i.test(data.id || '')) return json_({ ok: false, error: 'bad_id' });
    const answers = data.answers || {};

    lock.waitLock(20000);
    const sh = sheet_();
    let header = sh.getRange(1, 1, 1, sh.getLastColumn()).getValues()[0];

    // One row per person: a resend with the same id is ignored.
    const ids = sh.getLastRow() > 1 ? sh.getRange(2, 2, sh.getLastRow() - 1, 1).getValues().flat() : [];
    if (ids.indexOf(data.id) !== -1) return json_({ ok: true, duplicate: true });

    const keys = Object.keys(answers).filter((k) => /^[a-z_]+(\.[a-z_0-9]+)?$/.test(k));
    const missing = keys.filter((k) => header.indexOf(k) === -1);
    if (missing.length) {
      sh.getRange(1, header.length + 1, 1, missing.length).setValues([missing]);
      header = header.concat(missing);
    }
    const row = header.map((h) => {
      if (h === 'received_at') return new Date();
      if (h === 'id') return data.id;
      if (h === 'lang') return String(data.lang || '').slice(0, 5);
      if (h === 'source') return String(data.source || '').slice(0, 60);
      const v = answers[h];
      if (v == null) return '';
      const text = String(v).slice(0, 4000);
      // Text that starts like a formula is stored as plain text.
      return /^[=+\-@]/.test(text) ? "'" + text : text;
    });
    sh.appendRow(row);
    CacheService.getScriptCache().remove('stats');
    return json_({ ok: true });
  } catch (err) {
    console.error(err);
    return json_({ ok: false, error: String(err) });
  } finally {
    lock.releaseLock();
  }
}

function doGet(e) {
  if (!e || !e.parameter || e.parameter.action !== 'stats') return json_({ ok: true });
  const cache = CacheService.getScriptCache();
  const hit = cache.get('stats');
  if (hit) return ContentService.createTextOutput(hit).setMimeType(ContentService.MimeType.JSON);

  const values = sheet_().getDataRange().getValues();
  const header = values.shift();
  const stats = { n: values.length, answered: {}, counts: {} };
  header.forEach((h, col) => {
    if (META.indexOf(h) !== -1 || PRIVATE.indexOf(h.split('.')[0]) !== -1) return;
    let answered = 0;
    const counts = {};
    values.forEach((r) => {
      const v = String(r[col] || '');
      if (!v) return;
      answered++;
      v.split('|').forEach((x) => (counts[x] = (counts[x] || 0) + 1));
    });
    stats.answered[h] = answered;
    stats.counts[h] = counts;
  });
  const out = JSON.stringify(stats);
  cache.put('stats', out, 60);
  return ContentService.createTextOutput(out).setMimeType(ContentService.MimeType.JSON);
}
