/**
 * TABOO – database su Google Fogli + esportazione per GitHub Pages
 *
 * Il foglio NON è collegato al sito: serve solo a scrivere e controllare le carte.
 * Quando il mazzo è pronto: menu "🎲 Taboo" → "Esporta per GitHub".
 * Viene creato (o aggiornato) il file carte.json nella cartella di Drive
 * "Giochi – esportazioni"; lo scarichi e lo carichi nella cartella taboo/
 * del repository GitHub al posto di quello vecchio.
 *
 * Fogli usati:
 *   Carte        → ID | Parola | Tabu1 | Tabu2 | Tabu3 | Tabu4 | Tabu5 | Categoria | Difficolta | Attiva
 *   Impostazioni → Chiave | Valore | Descrizione   (valori proposti all'avvio del gioco)
 *
 * Installazione: Estensioni → Apps Script, incolla questo file come Code.gs,
 * salva e ricarica il foglio. Al primo uso Google chiede l'autorizzazione
 * (lettura del foglio e creazione del file su Drive). Non serve nessun deployment.
 */

const SHEET_CARTE = 'Carte';
const SHEET_IMPOSTAZIONI = 'Impostazioni';
const CARTELLA_EXPORT = 'Giochi – esportazioni';
const NOME_FILE = 'carte.json';

const INTESTAZIONI_CARTE = ['ID', 'Parola', 'Tabu1', 'Tabu2', 'Tabu3', 'Tabu4', 'Tabu5', 'Categoria', 'Difficolta', 'Attiva'];
const DIFFICOLTA = ['Facile', 'Media', 'Difficile'];

const IMPOSTAZIONI_DEFAULT = [
  ['DurataTurno', 60, 'Secondi per turno'],
  ['PunteggioVittoria', 30, 'Punti per vincere (si chiude il giro in corso)'],
  ['PassoPerTurno', 3, 'Carte saltabili per turno (-1 = illimitati)'],
  ['PenalitaTabu', 1, 'Punti tolti per ogni parola tabù detta'],
  ['PenalitaPasso', 0, 'Punti tolti per ogni passo'],
  ['Suoni', 'SI', 'SI / NO'],
  ['Neve', 'SI', 'SI = neve animata che cade sullo sfondo'],
  ['FiocchiNeve', 70, 'Quantità di fiocchi (0-160)'],
  ['EscludiUscite', 'SI', 'SI = sul tablet le carte già uscite in partite precedenti vanno in fondo al mazzo'],
  ['TitoloEvento', 'Capodanno 2027', 'Titolo della scheda del browser']
];

/* ------------------------------------------------------------------ */
/*  Menu                                                               */
/* ------------------------------------------------------------------ */

function onOpen() {
  SpreadsheetApp.getUi()
    .createMenu('🎲 Taboo')
    .addItem('Esporta per GitHub', 'esportaPerGitHub')
    .addItem('Controlla le carte', 'menuControllaCarte')
    .addSeparator()
    .addItem('Prepara i fogli', 'menuPreparaFogli')
    .addToUi();
}

/** Crea carte.json su Drive (il vecchio va nel cestino) e mostra il link per scaricarlo. */
function esportaPerGitHub() {
  const ui = SpreadsheetApp.getUi();
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  assicuraFogli_(ss);

  const controllo = controllaCarte_(ss);
  if (controllo.problemi.length) {
    const r = ui.alert('Ci sono ' + controllo.problemi.length + ' problemi nelle carte',
      controllo.problemi.slice(0, 15).join('\n') + (controllo.problemi.length > 15 ? '\n…' : '') +
      '\n\nEsportare lo stesso? (le righe senza parola vengono saltate)', ui.ButtonSet.YES_NO);
    if (r !== ui.Button.YES) return;
  }

  const dati = datiGioco_(ss);
  if (!dati.carte.length) { ui.alert('Nessuna carta attiva da esportare.'); return; }

  const file = salvaSuDrive_(dati);
  if (!file) { ui.alert('Il file su Drive è risultato vuoto (0 byte). Riprova.'); return; }
  mostraDownload_(ui, file, dati.carte.length + ' carte in ' + dati.categorie.length + ' categorie', dati.versione, 'taboo');
}

function menuControllaCarte() {
  const c = controllaCarte_(SpreadsheetApp.getActiveSpreadsheet());
  SpreadsheetApp.getUi().alert(c.problemi.length
    ? c.problemi.slice(0, 40).join('\n') + (c.problemi.length > 40 ? '\n…e altri ' + (c.problemi.length - 40) : '')
    : 'Tutto a posto: ' + c.totale + ' carte.');
}

function menuPreparaFogli() {
  assicuraFogli_(SpreadsheetApp.getActiveSpreadsheet());
  SpreadsheetApp.getUi().alert('Fogli Carte e Impostazioni pronti.');
}

/* ------------------------------------------------------------------ */
/*  Lettura e controllo                                                */
/* ------------------------------------------------------------------ */

/** Formato di carte.json, letto da taboo/index.html. */
function datiGioco_(ss) {
  const sh = ss.getSheetByName(SHEET_CARTE);
  const last = sh.getLastRow();
  const carte = [];
  if (last > 1) {
    sh.getRange(2, 1, last - 1, INTESTAZIONI_CARTE.length).getValues().forEach(function (r) {
      const parola = String(r[1] || '').trim();
      if (!parola) return;
      if (String(r[9] || 'SI').trim().toUpperCase() === 'NO') return;
      const diff = String(r[8] || 'Media').trim();
      carte.push({
        id: String(r[0] || parola).trim(),
        parola: parola,
        tabu: [r[2], r[3], r[4], r[5], r[6]].map(function (t) { return String(t || '').trim(); }).filter(String),
        categoria: String(r[7] || 'Varie').trim(),
        difficolta: DIFFICOLTA.indexOf(diff) > -1 ? diff : 'Media'
      });
    });
  }
  const categorie = Array.from(new Set(carte.map(function (c) { return c.categoria; }))).sort();
  return {
    gioco: 'taboo',
    versione: Utilities.formatDate(new Date(), Session.getScriptTimeZone(), "yyyy-MM-dd'T'HH:mm"),
    impostazioni: leggiImpostazioni_(ss),
    categorie: categorie,
    carte: carte
  };
}

function controllaCarte_(ss) {
  const sh = ss.getSheetByName(SHEET_CARTE);
  const last = sh.getLastRow();
  const problemi = [];
  const parole = {}, idVisti = {};
  let totale = 0;
  if (last > 1) {
    sh.getRange(2, 1, last - 1, INTESTAZIONI_CARTE.length).getValues().forEach(function (r, i) {
      const riga = i + 2;
      const p = String(r[1] || '').trim();
      if (!p) return;
      totale++;
      const k = p.toLowerCase();
      if (parole[k]) problemi.push('Riga ' + riga + ': "' + p + '" già alla riga ' + parole[k]);
      else parole[k] = riga;
      const id = String(r[0] || '').trim();
      if (!id) problemi.push('Riga ' + riga + ': ID mancante');
      else if (idVisti[id]) problemi.push('Riga ' + riga + ': ID ' + id + ' già alla riga ' + idVisti[id]);
      else idVisti[id] = riga;
      const n = [r[2], r[3], r[4], r[5], r[6]].filter(function (t) { return String(t).trim(); }).length;
      if (n < 5) problemi.push('Riga ' + riga + ': solo ' + n + ' parole tabù');
      const d = String(r[8] || '').trim();
      if (d && DIFFICOLTA.indexOf(d) === -1) problemi.push('Riga ' + riga + ': difficoltà "' + d + '" non valida');
    });
  }
  return { totale: totale, problemi: problemi };
}

function leggiImpostazioni_(ss) {
  const out = {};
  IMPOSTAZIONI_DEFAULT.forEach(function (r) { out[r[0]] = r[1]; });
  const si = ss.getSheetByName(SHEET_IMPOSTAZIONI);
  if (si && si.getLastRow() > 1) {
    si.getRange(2, 1, si.getLastRow() - 1, 2).getValues().forEach(function (r) {
      const k = String(r[0]).trim();
      if (k) out[k] = r[1];
    });
  }
  const si_ = function (v) { return String(v).trim().toUpperCase() !== 'NO'; };
  return {
    durataTurno: clampNum_(out.DurataTurno, 15, 300, 60),
    punteggioVittoria: clampNum_(out.PunteggioVittoria, 5, 500, 30),
    passoPerTurno: clampNum_(out.PassoPerTurno, -1, 50, 3),
    penalitaTabu: clampNum_(out.PenalitaTabu, 0, 10, 1),
    penalitaPasso: clampNum_(out.PenalitaPasso, 0, 10, 0),
    suoni: si_(out.Suoni),
    neve: si_(out.Neve),
    fiocchiNeve: clampNum_(out.FiocchiNeve, 0, 160, 70),
    escludiUscite: si_(out.EscludiUscite),
    titoloEvento: String(out.TitoloEvento || '')
  };
}

/* ------------------------------------------------------------------ */
/*  Utilità                                                            */
/* ------------------------------------------------------------------ */

/** Salva il JSON su Drive come testo solo ASCII (accenti → \uXXXX): niente file vuoti. */
function salvaSuDrive_(dati) {
  const json = JSON.stringify(dati).replace(/[\u007f-\uffff]/g, function (c) {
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
  if (!ss.getSheetByName(SHEET_CARTE)) {
    const sh = ss.insertSheet(SHEET_CARTE);
    sh.getRange(1, 1, 1, INTESTAZIONI_CARTE.length).setValues([INTESTAZIONI_CARTE]).setFontWeight('bold');
    sh.setFrozenRows(1);
  }
  let si = ss.getSheetByName(SHEET_IMPOSTAZIONI);
  if (!si) {
    si = ss.insertSheet(SHEET_IMPOSTAZIONI);
    si.getRange(1, 1, 1, 3).setValues([['Chiave', 'Valore', 'Descrizione']]).setFontWeight('bold');
    si.getRange(2, 1, IMPOSTAZIONI_DEFAULT.length, 3).setValues(IMPOSTAZIONI_DEFAULT);
    si.setFrozenRows(1);
  } else {
    const presenti = si.getLastRow() > 1
      ? si.getRange(2, 1, si.getLastRow() - 1, 1).getValues().map(function (r) { return String(r[0]).trim(); })
      : [];
    IMPOSTAZIONI_DEFAULT.forEach(function (riga) {
      if (presenti.indexOf(riga[0]) === -1) si.appendRow(riga);
    });
  }
}

function clampNum_(v, min, max, def) {
  const n = Number(v);
  if (v === '' || v === null || isNaN(n)) return def;
  return Math.max(min, Math.min(max, Math.round(n)));
}
