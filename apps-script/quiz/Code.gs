/**
 * QUIZ MASTER – esportazione delle domande per GitHub Pages
 *
 * Il foglio NON è collegato al sito: serve solo a scrivere le domande.
 * Quando sono pronte: menu "❓ Quiz Master" → "Esporta per GitHub".
 * Viene creato (o aggiornato) il file domande.json nella cartella di Drive
 * "Giochi – esportazioni"; lo scarichi e lo carichi nella cartella quiz/
 * del repository GitHub al posto di quello vecchio.
 *
 * Foglio usato (invariato):
 *   Domande → ID | Categoria | Difficoltà | Domanda | Corretta | Errata 1 | Errata 2 | Info
 *
 * Le domande vengono esportate esattamente come le restituiva getQuestions()
 * della vecchia web app, quindi il gioco (quiz/index.html) funziona come prima.
 *
 * Installazione: Estensioni → Apps Script, sostituisci il vecchio Code.gs con
 * questo file (Index.html non serve più), salva e ricarica il foglio.
 * Al primo uso Google chiede l'autorizzazione (lettura del foglio e creazione
 * del file su Drive). Non serve nessun deployment.
 */

const SHEET_DOMANDE = 'Domande';
const CARTELLA_EXPORT = 'Giochi – esportazioni';
const NOME_FILE = 'domande.json';
const DIFFICOLTA = ['Facile', 'Media', 'Difficile'];

/* ------------------------------------------------------------------ */
/*  Menu                                                               */
/* ------------------------------------------------------------------ */

function onOpen() {
  SpreadsheetApp.getUi()
    .createMenu('❓ Quiz Master')
    .addItem('Esporta per GitHub', 'esportaPerGitHub')
    .addItem('Controlla le domande', 'menuControllaDomande')
    .addToUi();
}

/** Crea o aggiorna domande.json su Drive e mostra il link per scaricarlo. */
function esportaPerGitHub() {
  const ui = SpreadsheetApp.getUi();
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  if (!ss.getSheetByName(SHEET_DOMANDE)) { ui.alert('Manca il foglio "' + SHEET_DOMANDE + '".'); return; }

  const controllo = controllaDomande_(ss);
  if (controllo.problemi.length) {
    const r = ui.alert('Ci sono ' + controllo.problemi.length + ' problemi nelle domande',
      controllo.problemi.slice(0, 15).join('\n') + (controllo.problemi.length > 15 ? '\n…' : '') +
      '\n\nEsportare lo stesso? (le righe senza ID, domanda o risposta corretta vengono saltate)', ui.ButtonSet.YES_NO);
    if (r !== ui.Button.YES) return;
  }

  const domande = getQuestions();
  if (!domande.length) { ui.alert('Nessuna domanda da esportare.'); return; }
  const dati = {
    gioco: 'quiz',
    versione: Utilities.formatDate(new Date(), Session.getScriptTimeZone(), "yyyy-MM-dd'T'HH:mm"),
    domande: domande
  };

  // Testo solo ASCII: lettere accentate ed emoji (🎲) diventano \uXXXX, che il browser
  // rilegge identiche. Così il file non può rovinarsi per problemi di codifica.
  const json = JSON.stringify(dati).replace(/[\u007f-\uffff]/g, function (c) {
    return '\\u' + ('0000' + c.charCodeAt(0).toString(16)).slice(-4);
  });
  const blob = Utilities.newBlob(json, 'application/json', NOME_FILE);

  // Il file vecchio va nel cestino di Drive e ne viene creato uno nuovo a partire dal blob
  const cartella = cartellaExport_();
  const vecchi = cartella.getFilesByName(NOME_FILE);
  while (vecchi.hasNext()) vecchi.next().setTrashed(true);
  const file = cartella.createFile(blob);

  const kb = Math.round(file.getSize() / 1024);
  if (!file.getSize()) {
    ui.alert('Il file su Drive è risultato vuoto (0 byte). Riprova; se succede ancora, scrivimi questo messaggio.');
    return;
  }

  const scarica = 'https://drive.google.com/uc?export=download&id=' + file.getId();
  const html = HtmlService.createHtmlOutput(
    '<div style="font-family:Arial,sans-serif;font-size:14px;line-height:1.5">' +
    '<p><b>' + domande.length + ' domande</b> · ' + kb + ' KB · versione ' + dati.versione + '</p>' +
    '<p><a href="' + scarica + '" target="_blank" style="display:inline-block;background:#FFE14D;color:#1A1A1A;border:2px solid #1A1A1A;border-radius:8px;padding:8px 14px;font-weight:bold;text-decoration:none">Scarica domande.json</a> ' +
    '&nbsp;<a href="' + file.getUrl() + '" target="_blank">oppure aprilo su Drive</a></p>' +
    '<p>Poi su GitHub: cartella <b>quiz</b> → <b>Add file → Upload files</b> → trascina il file → <b>Commit changes</b>. ' +
    'Il sito si aggiorna in circa un minuto.</p>' +
    '<p style="color:#666">Il file è anche nella cartella di Drive "' + CARTELLA_EXPORT + '".</p></div>'
  ).setWidth(480).setHeight(260);
  ui.showModalDialog(html, 'Esportazione pronta');
}

function menuControllaDomande() {
  const c = controllaDomande_(SpreadsheetApp.getActiveSpreadsheet());
  SpreadsheetApp.getUi().alert(c.problemi.length
    ? c.problemi.slice(0, 40).join('\n') + (c.problemi.length > 40 ? '\n…e altri ' + (c.problemi.length - 40) : '')
    : 'Tutto a posto: ' + c.totale + ' domande.');
}

/* ------------------------------------------------------------------ */
/*  Lettura (identica alla vecchia web app)                           */
/* ------------------------------------------------------------------ */

function getQuestions() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = ss.getSheetByName(SHEET_DOMANDE);
  if (!sheet) return [];

  // getDisplayValues restituisce sempre testo: niente problemi con numeri o date
  const data = sheet.getDataRange().getDisplayValues();

  // Colonne: ID, Categoria, Difficoltà, Domanda, Corretta, Errata 1, Errata 2, Info
  return data.slice(1)
    .filter(row => row[0] && row[3] && row[4])
    .map(row => ({
      id: String(row[0]).trim(),
      categoria: String(row[1]).trim(),
      difficolta: String(row[2]).trim(),
      domanda: String(row[3]).trim(),   // per "Bandiere" è l'URL dell'immagine
      correct: String(row[4]).trim(),
      wrong1: String(row[5]).trim(),
      wrong2: String(row[6]).trim(),
      info: String(row[7] || '').trim()
    }));
}

/* ------------------------------------------------------------------ */
/*  Controllo (solo avvisi, non cambia nulla nel foglio)              */
/* ------------------------------------------------------------------ */

function controllaDomande_(ss) {
  const sh = ss.getSheetByName(SHEET_DOMANDE);
  const problemi = [];
  if (!sh) return { totale: 0, problemi: ['Manca il foglio "' + SHEET_DOMANDE + '"'] };
  const righe = sh.getDataRange().getDisplayValues().slice(1);
  const idVisti = {};
  let totale = 0;
  righe.forEach(function (r, i) {
    const riga = i + 2;
    r = r.map(function (v) { return String(v || '').trim(); });
    if (!r.join('')) return;
    totale++;
    if (!r[0]) problemi.push('Riga ' + riga + ': ID mancante (la domanda viene saltata)');
    else if (idVisti[r[0]]) problemi.push('Riga ' + riga + ': ID ' + r[0] + ' già alla riga ' + idVisti[r[0]]);
    else idVisti[r[0]] = riga;
    if (!r[1]) problemi.push('Riga ' + riga + ': categoria mancante');
    if (DIFFICOLTA.indexOf(r[2]) === -1) problemi.push('Riga ' + riga + ': difficoltà "' + r[2] + '" non valida (Facile, Media o Difficile): nel gioco non uscirebbe mai');
    if (!r[3]) problemi.push('Riga ' + riga + ': testo della domanda mancante (viene saltata)');
    if (!r[4]) problemi.push('Riga ' + riga + ': risposta corretta mancante (viene saltata)');
    if (!r[5] || !r[6]) problemi.push('Riga ' + riga + ': manca una risposta errata');
  });
  return { totale: totale, problemi: problemi };
}

function cartellaExport_() {
  const it = DriveApp.getFoldersByName(CARTELLA_EXPORT);
  return it.hasNext() ? it.next() : DriveApp.createFolder(CARTELLA_EXPORT);
}
