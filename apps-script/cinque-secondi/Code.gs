/**
 * 5 SECONDI – database su Google Fogli + esportazione per GitHub Pages
 *
 * Il foglio NON è collegato al sito: serve solo a scrivere le richieste ("Dimmi 3 …").
 * Quando è pronto: menu "⏱️ 5 Secondi" → "Esporta per GitHub".
 * Viene creato il file domande.json nella cartella di Drive "Giochi – esportazioni";
 * lo scarichi e lo carichi nella cartella cinque-secondi/ del repository GitHub.
 *
 * Fogli usati:
 *   Domande      → ID | Richiesta | Categoria | Difficoltà | Attiva
 *   Impostazioni → Chiave | Valore | Descrizione
 *
 * Installazione: importa CinqueSecondi_database.xlsx in Google Fogli, poi
 * Estensioni → Apps Script, incolla questo file come Code.gs, salva e ricarica il foglio.
 * Non serve nessun deployment.
 */

const CARTELLA_EXPORT = 'Giochi – esportazioni';
const NOME_FILE = 'domande.json';
const INTESTAZIONI = ['ID', 'Richiesta', 'Categoria', 'Difficoltà', 'Attiva'];
const DIFFICOLTA = ['Facile', 'Media', 'Difficile'];
const IMPOSTAZIONI_DEFAULT = [
  ['Secondi', 5, 'Secondi per rispondere (3-15)'],
  ['PunteggioVittoria', 10, 'Punti per vincere'],
  ['EscludiUscite', 'SI', 'SI = sul tablet le richieste già uscite in partite precedenti vanno in fondo'],
  ['Suoni', 'SI', 'SI / NO'],
  ['TitoloEvento', 'Capodanno 2027', 'Titolo della scheda del browser']
];

/* ------------------------------------------------------------------ */
/*  Menu                                                               */
/* ------------------------------------------------------------------ */

function onOpen() {
  SpreadsheetApp.getUi()
    .createMenu('⏱️ 5 Secondi')
    .addItem('Esporta per GitHub', 'esportaPerGitHub')
    .addItem('Controlla le richieste', 'menuControlla')
    .addSeparator()
    .addItem('Prepara i fogli', 'menuPreparaFogli')
    .addToUi();
}

function esportaPerGitHub() {
  const ui = SpreadsheetApp.getUi();
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  assicuraFogli_(ss);

  const problemi = controlla_(ss);
  if (problemi.length) {
    const r = ui.alert('Ci sono ' + problemi.length + ' avvisi',
      problemi.slice(0, 15).join('\n') + (problemi.length > 15 ? '\n…' : '') +
      '\n\nEsportare lo stesso? (le righe senza richiesta vengono saltate)', ui.ButtonSet.YES_NO);
    if (r !== ui.Button.YES) return;
  }
  const dati = datiGioco_(ss);
  if (!dati.domande.length) { ui.alert('Nessuna richiesta attiva da esportare.'); return; }

  const file = salvaSuDrive_(dati);
  if (!file) { ui.alert('Il file su Drive è risultato vuoto (0 byte). Riprova.'); return; }
  mostraDownload_(ui, file, dati.domande.length + ' richieste in ' + dati.categorie.length + ' categorie',
    dati.versione, 'cinque-secondi');
}

function menuControlla() {
  const p = controlla_(SpreadsheetApp.getActiveSpreadsheet());
  SpreadsheetApp.getUi().alert(p.length ? p.slice(0, 40).join('\n') : 'Tutto a posto.');
}

function menuPreparaFogli() {
  assicuraFogli_(SpreadsheetApp.getActiveSpreadsheet());
  SpreadsheetApp.getUi().alert('Fogli Domande e Impostazioni pronti.');
}

/* ------------------------------------------------------------------ */
/*  Lettura                                                            */
/* ------------------------------------------------------------------ */

/** Formato di domande.json, letto da cinque-secondi/index.html. */
function datiGioco_(ss) {
  const domande = [];
  righe_(ss).forEach(function (r, i) {
    const testo = r[1];
    if (!testo || String(r[4] || 'SI').toUpperCase() === 'NO') return;
    const diff = r[3].charAt(0).toUpperCase() + r[3].slice(1).toLowerCase();
    domande.push({
      id: r[0] || 'R' + (i + 2),
      testo: testo,
      categoria: r[2] || 'Varie',
      difficolta: DIFFICOLTA.indexOf(diff) > -1 ? diff : 'Media'
    });
  });
  const categorie = [];
  domande.forEach(function (d) { if (categorie.indexOf(d.categoria) === -1) categorie.push(d.categoria); });
  return {
    gioco: 'cinque-secondi',
    versione: Utilities.formatDate(new Date(), Session.getScriptTimeZone(), "yyyy-MM-dd'T'HH:mm"),
    impostazioni: leggiImpostazioni_(ss),
    categorie: categorie,
    domande: domande
  };
}

function righe_(ss) {
  const sh = ss.getSheetByName('Domande');
  if (!sh || sh.getLastRow() < 2) return [];
  return sh.getRange(2, 1, sh.getLastRow() - 1, INTESTAZIONI.length).getDisplayValues()
    .map(function (r) { return r.map(function (v) { return String(v || '').trim(); }); });
}

function controlla_(ss) {
  const p = [];
  const ids = {}, testi = {};
  righe_(ss).forEach(function (r, i) {
    const riga = i + 2;
    if (!r.join('')) return;
    if (!r[1]) { p.push('Riga ' + riga + ': richiesta mancante'); return; }
    if (r[0]) { if (ids[r[0]]) p.push('Riga ' + riga + ': ID ' + r[0] + ' già alla riga ' + ids[r[0]]); ids[r[0]] = riga; }
    else p.push('Riga ' + riga + ': ID mancante');
    const k = r[1].toLowerCase();
    if (testi[k]) p.push('Riga ' + riga + ': richiesta uguale alla riga ' + testi[k]);
    testi[k] = riga;
    const d = r[3].charAt(0).toUpperCase() + r[3].slice(1).toLowerCase();
    if (r[3] && DIFFICOLTA.indexOf(d) === -1) p.push('Riga ' + riga + ': difficoltà "' + r[3] + '" non valida');
  });
  return p;
}

function leggiImpostazioni_(ss) {
  const out = {};
  IMPOSTAZIONI_DEFAULT.forEach(function (r) { out[r[0]] = r[1]; });
  const si = ss.getSheetByName('Impostazioni');
  if (si && si.getLastRow() > 1) {
    si.getRange(2, 1, si.getLastRow() - 1, 2).getValues().forEach(function (r) {
      const k = String(r[0]).trim();
      if (k) out[k] = r[1];
    });
  }
  const si_ = function (v) { return String(v).trim().toUpperCase() !== 'NO'; };
  return {
    secondi: clampNum_(out.Secondi, 3, 15, 5),
    punteggioVittoria: clampNum_(out.PunteggioVittoria, 3, 100, 10),
    escludiUscite: si_(out.EscludiUscite),
    suoni: si_(out.Suoni),
    titoloEvento: String(out.TitoloEvento || '')
  };
}

/* ------------------------------------------------------------------ */
/*  Utilità (uguali negli script di tutti i giochi)                    */
/* ------------------------------------------------------------------ */

/** Salva il JSON su Drive come testo solo ASCII (accenti → \uXXXX): niente file vuoti. */
function salvaSuDrive_(dati) {
  const json = JSON.stringify(dati).replace(/[\u007f-￿]/g, function (c) {
    return '\\u' + ('0000' + c.charCodeAt(0).toString(16)).slice(-4);
  });
  const blob = Utilities.newBlob(json, 'application/json', NOME_FILE);
  const it = DriveApp.getFoldersByName(CARTELLA_EXPORT);
  const cartella = it.hasNext() ? it.next() : DriveApp.createFolder(CARTELLA_EXPORT);
  const vecchi = cartella.getFilesByName(NOME_FILE);
  while (vecchi.hasNext()) vecchi.next().setTrashed(true);
  const file = cartella.createFile(blob);
  return file.getSize() ? file : null;
}

function mostraDownload_(ui, file, riassunto, versione, cartellaGitHub) {
  const scarica = 'https://drive.google.com/uc?export=download&id=' + file.getId();
  const html = HtmlService.createHtmlOutput(
    '<div style="font-family:Arial,sans-serif;font-size:14px;line-height:1.5">' +
    '<p><b>' + riassunto + '</b> · ' + Math.max(1, Math.round(file.getSize() / 1024)) + ' KB · versione ' + versione + '</p>' +
    '<p><a href="' + scarica + '" target="_blank" style="display:inline-block;background:#FFE14D;color:#1A1A1A;border:2px solid #1A1A1A;border-radius:8px;padding:8px 14px;font-weight:bold;text-decoration:none">Scarica ' + NOME_FILE + '</a> ' +
    '&nbsp;<a href="' + file.getUrl() + '" target="_blank">oppure aprilo su Drive</a></p>' +
    '<p>Poi su GitHub: cartella <b>' + cartellaGitHub + '</b> → <b>Add file → Upload files</b> → trascina il file → <b>Commit changes</b>.</p>' +
    '<p style="color:#666">Il file è anche nella cartella di Drive "' + CARTELLA_EXPORT + '".</p></div>'
  ).setWidth(480).setHeight(260);
  ui.showModalDialog(html, 'Esportazione pronta');
}

function assicuraFogli_(ss) {
  if (!ss.getSheetByName('Domande')) {
    const sh = ss.insertSheet('Domande');
    sh.getRange(1, 1, 1, INTESTAZIONI.length).setValues([INTESTAZIONI]).setFontWeight('bold');
    sh.setFrozenRows(1);
  }
  let si = ss.getSheetByName('Impostazioni');
  if (!si) {
    si = ss.insertSheet('Impostazioni');
    si.getRange(1, 1, 1, 3).setValues([['Chiave', 'Valore', 'Descrizione']]).setFontWeight('bold');
    si.getRange(2, 1, IMPOSTAZIONI_DEFAULT.length, 3).setValues(IMPOSTAZIONI_DEFAULT);
    si.setFrozenRows(1);
  } else {
    const presenti = si.getLastRow() > 1
      ? si.getRange(2, 1, si.getLastRow() - 1, 1).getValues().map(function (r) { return String(r[0]).trim(); }) : [];
    IMPOSTAZIONI_DEFAULT.forEach(function (riga) { if (presenti.indexOf(riga[0]) === -1) si.appendRow(riga); });
  }
}

function clampNum_(v, min, max, def) {
  const n = Number(v);
  if (v === '' || v === null || isNaN(n)) return def;
  return Math.max(min, Math.min(max, Math.round(n)));
}
