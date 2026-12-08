/**
 * Réception du questionnaire amont – Gérer une relation client difficile (Lorient, 11/12/2026)
 * Script lié à un NOUVEAU Google Sheet (ne pas réutiliser celui d'octobre).
 * Même formulaire qu'en octobre : POST FormData, mêmes noms de champs.
 * Déploiement : Application Web, exécuter en tant que "Moi", accès "Tout le monde".
 */
var SHEET_NAME = 'Réponses';
var FIELDS = ['nom','poste','entreprise','anciennete','frequence','situation','attente','formation_deja','email','contrainte'];
var HEADERS = ['Horodatage','Prénom et nom','Poste','Entreprise','Ancienneté','Fréquence','Situation difficile','Attentes','Formation déjà suivie','Email','Contrainte / besoin'];
var MAXLEN = 1000;
var RETENTION_DAYS = 90;

function doPost(e) { return save_((e && e.parameter) || {}); }
function doGet(e)  { return save_((e && e.parameter) || {}); }   // test rapide dans le navigateur

function save_(p) {
  if (!String(p.nom || '').trim()) return out_({ok:false, error:'nom manquant'});
  var lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);
    var row = [new Date()];
    FIELDS.forEach(function(k){ row.push(clean_(p[k])); });
    sheet_().appendRow(row);
    return out_({ok:true});
  } catch (err) {
    return out_({ok:false, error:'occupé'});
  } finally {
    try { lock.releaseLock(); } catch (x) {}
  }
}

function sheet_() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sh = ss.getSheetByName(SHEET_NAME) || ss.insertSheet(SHEET_NAME);
  if (sh.getLastRow() === 0) {
    sh.appendRow(HEADERS);
    sh.setFrozenRows(1);
    sh.getRange(1,1,1,HEADERS.length).setFontWeight('bold').setBackground('#0B7C9D').setFontColor('#FFFFFF');
    sh.setColumnWidths(1,HEADERS.length,170);
  }
  return sh;
}

function clean_(v) {
  var s = String(v == null ? '' : v).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, ' ').trim().slice(0, MAXLEN);
  if (/^[=+\-@]/.test(s)) s = "'" + s;   // neutralise les formules
  return s;
}

function out_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}

/** À exécuter une fois : crée l'onglet et la purge quotidienne (RGPD, 90 jours). */
function install() {
  sheet_();
  ScriptApp.getProjectTriggers().forEach(function(t){ if (t.getHandlerFunction()==='purge') ScriptApp.deleteTrigger(t); });
  ScriptApp.newTrigger('purge').timeBased().everyDays(1).atHour(3).create();
}

function purge() {
  var sh = sheet_(), n = sh.getLastRow();
  if (n < 2) return;
  var lim = new Date(Date.now() - RETENTION_DAYS*86400000);
  var d = sh.getRange(2,1,n-1,1).getValues();
  for (var i = d.length-1; i >= 0; i--) if (d[i][0] instanceof Date && d[i][0] < lim) sh.deleteRow(i+2);
}
