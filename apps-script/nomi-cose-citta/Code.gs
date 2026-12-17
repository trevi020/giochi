/**
 * NOMI, COSE, CITTÀ – database su Google Fogli + esportazione per GitHub Pages
 *
 * Il foglio NON è collegato al sito: serve solo a scrivere categorie, jolly e imprevisti.
 * Quando è pronto: menu "✏️ Nomi Cose Città" → "Esporta per GitHub".
 * Viene creato il file dati.json nella cartella di Drive "Giochi – esportazioni";
 * lo scarichi e lo carichi nella cartella nomi-cose-citta/ del repository GitHub.
 *
 * Fogli usati:
 *   Categorie    → Categoria | Predefinita (SI/NO) | Attiva (SI/NO)
 *   Jolly        → Categoria jolly | Attiva
 *   Imprevisti   → Imprevisto | Effetto | Attivo
 *   Impostazioni → Chiave | Valore | Descrizione
 *   Legenda effetti (solo promemoria, non viene letto)
 *
 * Effetti degli imprevisti che il gioco applica da solo:
 *   doppio · tempoMeta · tempoExtra · senzaStop · dueLettere   (vuoto = solo la regola scritta)
 *
 * Installazione: importa NomiCoseCitta_database.xlsx in Google Fogli, poi
 * Estensioni → Apps Script, incolla questo file come Code.gs, salva e ricarica il foglio.
 * Non serve nessun deployment.
 */

const CARTELLA_EXPORT = 'Giochi – esportazioni';
const NOME_FILE = 'dati.json';
const EFFETTI = ['doppio', 'tempoMeta', 'tempoExtra', 'senzaStop', 'dueLettere'];

const FOGLI = {
  Categorie: ['Categoria', 'Predefinita', 'Attiva'],
  Jolly: ['Categoria jolly', 'Attiva'],
  Imprevisti: ['Imprevisto', 'Effetto', 'Attivo']
};
const IMPOSTAZIONI_DEFAULT = [
  ['SecondiRound', 90, 'Durata di un round in secondi (0 = nessun timer, solo il pulsante STOP)'],
  ['NumeroRound', 10, 'Quanti round si giocano (0 = finché ci sono lettere)'],
  ['SecondiDopoStop', 3, 'Secondi di "penne giù" dopo lo STOP (0 = stop immediato)'],
  ['Lettere', 'ABCDEFGILMNOPQRSTUVZ', 'Lettere che possono uscire'],
  ['ProbabilitaJolly', 30, 'Percentuale di round con una categoria jolly in più'],
  ['ProbabilitaImprevisto', 25, 'Percentuale di round con un imprevisto'],
  ['Suoni', 'SI', 'SI / NO'],
  ['TitoloEvento', 'Capodanno 2027', 'Titolo della scheda del browser']
];

/* ------------------------------------------------------------------ */
/*  Menu                                                               */
/* ------------------------------------------------------------------ */

function onOpen() {
  SpreadsheetApp.getUi()
    .createMenu('✏️ Nomi Cose Città')
    .addItem('Esporta per GitHub', 'esportaPerGitHub')
    .addItem('Controlla i dati', 'menuControlla')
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
      problemi.slice(0, 15).join('\n') + (problemi.length > 15 ? '\n…' : '') + '\n\nEsportare lo stesso?', ui.ButtonSet.YES_NO);
    if (r !== ui.Button.YES) return;
  }
  const dati = datiGioco_(ss);
  if (!dati.categorie.length) { ui.alert('Nessuna categoria attiva da esportare.'); return; }

  const file = salvaSuDrive_(dati);
  if (!file) { ui.alert('Il file su Drive è risultato vuoto (0 byte). Riprova.'); return; }
  mostraDownload_(ui, file,
    dati.categorie.length + ' categorie, ' + dati.jolly.length + ' jolly, ' + dati.imprevisti.length + ' imprevisti',
    dati.versione, 'nomi-cose-citta');
}

function menuControlla() {
  const p = controlla_(SpreadsheetApp.getActiveSpreadsheet());
  SpreadsheetApp.getUi().alert(p.length ? p.slice(0, 40).join('\n') : 'Tutto a posto.');
}

function menuPreparaFogli() {
  assicuraFogli_(SpreadsheetApp.getActiveSpreadsheet());
  SpreadsheetApp.getUi().alert('Fogli Categorie, Jolly, Imprevisti e Impostazioni pronti.');
}

/* ------------------------------------------------------------------ */
/*  Lettura                                                            */
/* ------------------------------------------------------------------ */

/** Formato di dati.json, letto da nomi-cose-citta/index.html. */
function datiGioco_(ss) {
  const attiva = function (v) { return String(v || 'SI').trim().toUpperCase() !== 'NO'; };
  const categorie = righe_(ss, 'Categorie').filter(function (r) { return r[0] && attiva(r[2]); })
    .map(function (r) { return { nome: r[0], predefinita: String(r[1]).trim().toUpperCase() === 'SI' }; });
  const jolly = righe_(ss, 'Jolly').filter(function (r) { return r[0] && attiva(r[1]); })
    .map(function (r) { return r[0]; });
  const imprevisti = righe_(ss, 'Imprevisti').filter(function (r) { return r[0] && attiva(r[2]); })
    .map(function (r) { return { testo: r[0], effetto: EFFETTI.indexOf(r[1]) > -1 ? r[1] : '' }; });
  return {
    gioco: 'nomi-cose-citta',
    versione: Utilities.formatDate(new Date(), Session.getScriptTimeZone(), "yyyy-MM-dd'T'HH:mm"),
    impostazioni: leggiImpostazioni_(ss),
    categorie: categorie,
    jolly: jolly,
    imprevisti: imprevisti
  };
}

function righe_(ss, nome) {
  const sh = ss.getSheetByName(nome);
  if (!sh || sh.getLastRow() < 2) return [];
  return sh.getRange(2, 1, sh.getLastRow() - 1, FOGLI[nome].length).getDisplayValues()
    .map(function (r) { return r.map(function (v) { return String(v || '').trim(); }); });
}

function controlla_(ss) {
  const p = [];
  const visti = {};
  righe_(ss, 'Categorie').forEach(function (r, i) {
    if (!r[0]) return;
    const k = r[0].toLowerCase();
    if (visti[k]) p.push('Categorie, riga ' + (i + 2) + ': "' + r[0] + '" ripetuta');
    visti[k] = true;
  });
  const pred = righe_(ss, 'Categorie').filter(function (r) { return r[0] && String(r[1]).toUpperCase() === 'SI'; }).length;
  if (!pred) p.push('Nessuna categoria predefinita: segna SI nella colonna Predefinita per almeno 3 categorie');
  righe_(ss, 'Imprevisti').forEach(function (r, i) {
    if (r[0] && r[1] && EFFETTI.indexOf(r[1]) === -1) p.push('Imprevisti, riga ' + (i + 2) + ': effetto "' + r[1] + '" sconosciuto (viene ignorato)');
  });
  const imp = leggiImpostazioni_(ss);
  if (imp.lettere.length < 5) p.push('Impostazioni: servono almeno 5 lettere');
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
  const lettere = Array.from(new Set(String(out.Lettere || '').toUpperCase().replace(/[^A-Z]/g, '').split(''))).sort().join('');
  return {
    secondiRound: clampNum_(out.SecondiRound, 0, 600, 90),
    numeroRound: clampNum_(out.NumeroRound, 0, 26, 10),
    secondiDopoStop: clampNum_(out.SecondiDopoStop, 0, 10, 3),
    lettere: lettere || 'ABCDEFGILMNOPQRSTUVZ',
    probabilitaJolly: clampNum_(out.ProbabilitaJolly, 0, 100, 30),
    probabilitaImprevisto: clampNum_(out.ProbabilitaImprevisto, 0, 100, 25),
    suoni: String(out.Suoni).trim().toUpperCase() !== 'NO',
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
  Object.keys(FOGLI).forEach(function (nome) {
    if (ss.getSheetByName(nome)) return;
    const sh = ss.insertSheet(nome);
    sh.getRange(1, 1, 1, FOGLI[nome].length).setValues([FOGLI[nome]]).setFontWeight('bold');
    sh.setFrozenRows(1);
  });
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
