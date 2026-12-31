/**
 * BUZZER QUIZ – database su Google Fogli + esportazione per GitHub Pages
 *
 * Il foglio NON è collegato al sito: serve solo a scrivere le domande.
 * Quando è pronto: menu "🔔 Buzzer Quiz" → "Esporta per GitHub".
 * Viene creato il file domande.json nella cartella di Drive "Giochi – esportazioni";
 * lo scarichi e lo carichi nella cartella buzzer/ del repository GitHub.
 *
 * Fogli usati:
 *   Domande      → ID | Categoria | Difficoltà | Domanda | Immagine | Risposta | Curiosità | Fonte immagine | Attiva
 *                  (la colonna J "Anteprima" la riempie il menu "Mostra anteprime" e non viene esportata)
 *   Impostazioni → Chiave | Valore | Descrizione
 *
 * Le categorie compaiono nel gioco nell'ordine in cui le trovi scendendo nel foglio Domande.
 * Le domande devono essere diverse da quelle del Quiz Master.
 *
 * Installazione: importa Buzzer_database.xlsx in Google Fogli, poi
 * Estensioni → Apps Script, incolla questo file come Code.gs, salva e ricarica il foglio.
 * Non serve nessun deployment.
 */

const CARTELLA_EXPORT = 'Giochi – esportazioni';
const NOME_FILE = 'domande.json';
const INTESTAZIONI = ['ID', 'Categoria', 'Difficoltà', 'Domanda', 'Immagine', 'Risposta', 'Curiosità', 'Fonte immagine', 'Attiva'];
const COL_ANTEPRIMA = 10;
const DIFFICOLTA = ['Facile', 'Media', 'Difficile'];
const IMPOSTAZIONI_DEFAULT = [
  ['PuntiGiusta', 1, 'Punti per una risposta giusta (1, 2 o 3)'],
  ['PenalitaSbagliata', 0, 'Punti tolti per una risposta sbagliata (0 o 1)'],
  ['SecondiPrenotazione', 20, 'Senza conduttore: secondi per prenotarsi (10, 20, 30; 0 = senza limite)'],
  ['SecondiRisposta', 0, 'Secondi per rispondere dopo la prenotazione (5 o 10; 0 = nessun timer)'],
  ['NumeroDomande', 10, 'Domande per partita (5, 10, 20; 0 = tutte)'],
  ['Suoni', 'SI', 'SI / NO'],
  ['TitoloEvento', 'Capodanno 2027', 'Titolo dell\'evento']
];

/* ------------------------------------------------------------------ */
/*  Menu                                                               */
/* ------------------------------------------------------------------ */

function onOpen() {
  SpreadsheetApp.getUi()
    .createMenu('🔔 Buzzer Quiz')
    .addItem('Esporta per GitHub', 'esportaPerGitHub')
    .addItem('Controlla le domande', 'menuControlla')
    .addItem('Mostra anteprime immagini', 'menuAnteprime')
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
      '\n\nEsportare lo stesso? (le righe senza domanda o senza risposta vengono saltate)', ui.ButtonSet.YES_NO);
    if (r !== ui.Button.YES) return;
  }
  const dati = datiGioco_(ss);
  if (!dati.domande.length) { ui.alert('Nessuna domanda attiva da esportare.'); return; }

  const file = salvaSuDrive_(dati);
  if (!file) { ui.alert('Il file su Drive è risultato vuoto (0 byte). Riprova.'); return; }
  mostraDownload_(ui, file, dati.domande.length + ' domande in ' + dati.categorie.length + ' categorie',
    dati.versione, 'buzzer');
}

function menuControlla() {
  const p = controlla_(SpreadsheetApp.getActiveSpreadsheet());
  SpreadsheetApp.getUi().alert(p.length ? p.slice(0, 40).join('\n') : 'Tutto a posto.');
}

/** Scrive in colonna J una formula =IMAGE() per vedere le immagini nel foglio. */
function menuAnteprime() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sh = ss.getSheetByName('Domande');
  if (!sh || sh.getLastRow() < 2) return;
  const n = sh.getLastRow() - 1;
  sh.getRange(1, COL_ANTEPRIMA).setValue('Anteprima').setFontWeight('bold');
  const formule = [];
  for (let i = 0; i < n; i++) formule.push(['=IF(E' + (i + 2) + '="";"";IMAGE(E' + (i + 2) + '))']);
  sh.getRange(2, COL_ANTEPRIMA, n, 1).setFormulas(formule);
  sh.setColumnWidth(COL_ANTEPRIMA, 140);
  SpreadsheetApp.getUi().alert('Anteprime aggiunte in colonna J (puoi allargare le righe per vederle meglio).');
}

function menuPreparaFogli() {
  assicuraFogli_(SpreadsheetApp.getActiveSpreadsheet());
  SpreadsheetApp.getUi().alert('Fogli Domande e Impostazioni pronti.');
}

/* ------------------------------------------------------------------ */
/*  Lettura                                                            */
/* ------------------------------------------------------------------ */

/** Formato di domande.json, letto da buzzer/index.html. */
function datiGioco_(ss) {
  const domande = [];
  righe_(ss).forEach(function (r, i) {
    if (!r[3] || !r[5] || String(r[8] || 'SI').toUpperCase() === 'NO') return;
    const d = { id: r[0] || 'B' + (i + 2), categoria: r[1] || 'Varie', difficolta: difficolta_(r[2]) || 'Media', domanda: r[3] };
    if (r[4]) d.immagine = r[4];
    d.risposta = r[5];
    if (r[6]) d.info = r[6];
    if (r[7]) d.fonte = r[7];
    domande.push(d);
  });
  const categorie = [];
  domande.forEach(function (d) { if (categorie.indexOf(d.categoria) === -1) categorie.push(d.categoria); });
  return {
    gioco: 'buzzer',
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

function difficolta_(v) {
  const d = String(v || '').charAt(0).toUpperCase() + String(v || '').slice(1).toLowerCase();
  return DIFFICOLTA.indexOf(d) > -1 ? d : '';
}

function controlla_(ss) {
  const p = [];
  const ids = {}, testi = {};
  righe_(ss).forEach(function (r, i) {
    const riga = i + 2;
    if (!r.join('')) return;
    if (!r[3]) { p.push('Riga ' + riga + ': domanda mancante'); return; }
    if (!r[5]) p.push('Riga ' + riga + ': risposta mancante');
    if (r[0]) { if (ids[r[0]]) p.push('Riga ' + riga + ': ID ' + r[0] + ' già alla riga ' + ids[r[0]]); ids[r[0]] = riga; }
    else p.push('Riga ' + riga + ': ID mancante');
    if (!r[1]) p.push('Riga ' + riga + ': categoria mancante (diventa "Varie")');
    if (r[2] && !difficolta_(r[2])) p.push('Riga ' + riga + ': difficoltà "' + r[2] + '" non valida (Facile, Media, Difficile)');
    if (r[4] && !/^https:\/\//i.test(r[4])) p.push('Riga ' + riga + ': l\'immagine deve essere un indirizzo che inizia con https://');
    if (!r[4]) {   // le domande con immagine possono avere lo stesso testo ("Di quale regione è questa bandiera?")
      const k = r[3].toLowerCase();
      if (testi[k]) p.push('Riga ' + riga + ': domanda uguale alla riga ' + testi[k]);
      testi[k] = riga;
    }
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
    puntiGiusta: vicino_(out.PuntiGiusta, [1, 2, 3], 1),
    penalitaSbagliata: vicino_(Math.abs(Number(out.PenalitaSbagliata) || 0), [0, 1], 0),
    secondiPrenotazione: vicino_(out.SecondiPrenotazione, [10, 20, 30, 0], 20),
    secondiRisposta: vicino_(out.SecondiRisposta, [5, 10, 0], 0),
    numeroDomande: vicino_(out.NumeroDomande, [5, 10, 20, 0], 10),
    suoni: si_(out.Suoni),
    titoloEvento: String(out.TitoloEvento || '')
  };
}

/** Il gioco offre solo alcuni valori: prende quello ammesso più vicino (0 resta 0). */
function vicino_(v, ammessi, def) {
  const n = Number(v);
  if (v === '' || v === null || isNaN(n)) return def;
  if (n === 0 && ammessi.indexOf(0) > -1) return 0;
  let best = def, dist = Infinity;
  ammessi.forEach(function (a) { if (a && Math.abs(a - n) < dist) { dist = Math.abs(a - n); best = a; } });
  return best;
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
    '<p><a href="' + scarica + '" target="_blank" style="display:inline-block;background:#FFC94A;color:#2B1810;border:2px solid #2B1810;border-radius:8px;padding:8px 14px;font-weight:bold;text-decoration:none">Scarica ' + NOME_FILE + '</a> ' +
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
