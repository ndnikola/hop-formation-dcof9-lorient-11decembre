/**
 * Réception des attentes – Gérer une relation client difficile (Lorient, 11/12/2026)
 * Script lié à un Google Sheet. Déploiement : Application Web, exécuter en tant que "Moi",
 * accès "Tout le monde". Appel en GET (paramètres d'URL), comme le reste de la chaîne.
 */
var SHEET_NAME = 'Attentes';
var HEADERS = ['Horodatage','Prénom','Métier / structure','Situation vécue','Canal','Confort (1-5)','Réussite récente','Attente','Adaptation','Délai saisie (ms)'];
var LIMITS = {prenom:60, metier:120, situation:600, reussi:500, attente:500, adapt:200, canal:30, confort:1};
var RETENTION_DAYS = 90;

function doGet(e) {
  var p = (e && e.parameter) ? e.parameter : {};
  if (p.website) return out_({ok:true});                 // pot de miel : on fait semblant
  if (!clean_(p.prenom, LIMITS.prenom) || !clean_(p.attente, LIMITS.attente)) return out_({ok:false, error:'champs obligatoires'});
  if (Number(p.delay) < 3000) return out_({ok:false, error:'trop rapide'});   // anti-robot

  var lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);
    var sh = sheet_();
    var conf = String(p.confort || '');
    if (!/^[1-5]?$/.test(conf)) conf = '';
    sh.appendRow([
      new Date(),
      clean_(p.prenom, LIMITS.prenom),
      clean_(p.metier, LIMITS.metier),
      clean_(p.situation, LIMITS.situation),
      clean_(p.canal, LIMITS.canal),
      conf,
      clean_(p.reussi, LIMITS.reussi),
      clean_(p.attente, LIMITS.attente),
      clean_(p.adapt, LIMITS.adapt),
      Number(p.delay) || ''
    ]);
    return out_({ok:true});
  } catch (err) {
    return out_({ok:false, error:'serveur occupé'});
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
    sh.getRange(1,1,1,HEADERS.length).setFontWeight('bold').setBackground('#0E2954').setFontColor('#FFFFFF');
    sh.setColumnWidths(1,HEADERS.length,160);
    sh.getRange(2,1,500,HEADERS.length).setWrap(true).setVerticalAlignment('top');
  }
  return sh;
}

// Neutralise les formules (injection) et borne la longueur
function clean_(v, max) {
  var s = String(v == null ? '' : v).replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, max);
  if (/^[=+\-@]/.test(s)) s = "'" + s;
  return s;
}

function out_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}

/** À exécuter une fois : crée l'onglet et un déclencheur quotidien de purge RGPD. */
function install() {
  sheet_();
  ScriptApp.getProjectTriggers().forEach(function(t){ if (t.getHandlerFunction()==='purge') ScriptApp.deleteTrigger(t); });
  ScriptApp.newTrigger('purge').timeBased().everyDays(1).atHour(3).create();
}

/** Supprime les lignes de plus de RETENTION_DAYS jours. */
function purge() {
  var sh = sheet_(), n = sh.getLastRow();
  if (n < 2) return;
  var lim = new Date(Date.now() - RETENTION_DAYS*86400000);
  var d = sh.getRange(2,1,n-1,1).getValues();
  for (var i = d.length-1; i >= 0; i--) if (d[i][0] instanceof Date && d[i][0] < lim) sh.deleteRow(i+2);
}

/** Test manuel depuis l'éditeur. */
function testLocal() {
  Logger.log(doGet({parameter:{prenom:'Test', attente:'Rester calme', delay:'9000'}}).getContent());
}
