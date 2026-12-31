# Giochi di Capodanno — contesto per Claude Code

Raccolta di giochi da festa (**Taboo**, **Quiz Master**, **Nomi, Cose, Città**, **5 Secondi**, **Buzzer Quiz**) usati su un
tablet **Huawei MatePad 11**, in orizzontale e in verticale, spesso installati come app a
schermo intero. Sito **completamente statico** pubblicato su **GitHub Pages**.
Il proprietario è Alberto: rispondi e commenta in **italiano**, e consegna file completi
pronti all'uso, non frammenti.

## Regole di progetto (non cambiarle senza chiedere)

- **Nessun backend e nessun collegamento ai Google Fogli.** Il repository è pubblico: niente
  URL di Apps Script, token, chiavi o dati personali nel codice. I contenuti arrivano da file
  JSON esportati a mano dal foglio (menu "Esporta per GitHub") e caricati qui.
  **Unica eccezione, approvata da Alberto:** il Buzzer Quiz usa **Firebase Realtime Database**
  (con accesso anonimo) per far parlare TV e telefoni. La configurazione web di Firebase
  (`FIREBASE_CONFIG` in `buzzer/index.html`) è pubblica per natura; la sicurezza sta nelle regole
  `firebase/database.rules.json`. Nessun altro gioco deve usare servizi esterni.
  Progetto Firebase di Alberto: `quizbuzzer-96e3c` (database in europe-west1, accesso Anonimo
  attivo, dominio `trevi020.github.io` autorizzato).
- **Percorsi sempre relativi** (`taboo/`, `../`, `carte.json`): il sito vive sotto
  `https://<utente>.github.io/<repo>/`, quindi un `/` iniziale punterebbe fuori dal sito.
- **Niente build, niente framework, niente dipendenze npm.** Ogni gioco è un solo
  `index.html` con CSS e JS dentro. Uniche risorse esterne: Google Fonts (Bricolage Grotesque in Taboo, Limelight e Josefin Sans
  nel menu, Alfa Slab One e Bitter in Nomi Cose Città, Monoton e Outfit in 5 Secondi, Bungee e
  Nunito nel Buzzer Quiz), le immagini delle domande (flagcdn.com, Wikimedia Commons) e l'SDK
  Firebase da gstatic.com caricato solo dal Buzzer Quiz.
- **Interfaccia in italiano**, accessibile: veri `<button>`, `aria-label` sui pulsanti con
  sola icona, contrasto sufficiente, `prefers-reduced-motion` rispettato.
- Quello che va ricordato tra una partita e l'altra resta in `localStorage` del dispositivo,
  sempre dentro `try/catch`.

## Stile grafico: "Neve e Mezzanotte"

Scelto dal proprietario tra diverse proposte; è il riferimento per Taboo (il Quiz Master
resta con la sua grafica originale). Il menu ha uno stile suo, vedi sotto.

- Sfondo blu notte uniforme `#1C2A5E` (ombre `#0D1533`), neve animata che cade (div `.flake`
  creati in JS, animazioni `snowfall` + `snowsway`), collina bianca in basso con bordo nero.
- Stile "arcade": bordi neri spessi `#1A1A1A` (3–4 px), ombre piene sfalsate (`5px 5px 0`),
  angoli 14–28 px, carte leggermente ruotate (`-1.5deg`).
- Colori: giallo `#FFE14D` (logo, accenti), rosso `#D83A34`, verde `#239157`, chip `#EEF2FB`.
  Palette squadre: `#D83A34 #239157 #2F6BE0 #E07A12 #8E44C9 #0E8C8C`.
- Carattere: Bricolage Grotesque 500/700/800, maiuscolo per titoli e pulsanti.
- Logo: pillola gialla "NOMEGIOCO" con etichetta nera dell'anno (a dicembre mostra l'anno nuovo).

## Stili degli altri giochi (ogni gioco ha il suo, scelto da Alberto tra i bozzetti)

- **Nomi, Cose, Città → "Scatola di gioco vintage"**: carta crema `#F3E6D0` a puntini, cornice
  rossa `#B8322A` fissa ai bordi dello schermo con filo tratteggiato blu `#1F3557`, pannelli
  avorio `#FBF5EA` con intestazione colorata (rosso, verde `#2E6E5A`, blu), pulsanti pieni con
  ombra in basso, timbri rotondi ruotati. Titoli Alfa Slab One, testi Bitter.
- **5 Secondi → "Fuochi al neon"**: fondo quasi nero `#0B0820`, neon rosa `#FF4FB0`, azzurro
  `#5FF3FF`, lime `#C6FF5F` con alone (box-shadow/text-shadow), fuochi d'artificio stilizzati
  fissi sullo sfondo, ogni giocatore ha un colore neon. Logo e vincitore in Monoton, testi Outfit.
- **Buzzer Quiz → "Sipario e luci da studio"** (provvisorio, scelto da Claude per il prototipo):
  sipario di velluto bordeaux a pieghe (`#4A0C1C`/`#6C162D`), frangia dorata in alto, fasci di luce,
  oro `#FFC94A` (scuro `#B07A12`), crema `#FFF4DA` per i pannelli della domanda, cornice a
  lampadine che "corrono" attorno alla domanda, pulsante PRENOTA verde rotondo sul telefono.
  Titoli Bungee, testi Nunito.

## Stile del menu principale: "Déco nero e oro" su verde smeraldo

Scelto da Alberto tra i bozzetti (variante 1A dello stile "Brindisi Art Déco", con lo sfondo
verde dello stile 1). Vale solo per `index.html`: menu e giochi hanno di proposito stili diversi.

- Sfondo verde smeraldo `#0E3B2E`, carte `#12483A`; oro `#D4AF5A` (chiaro `#E8CF8A`) per logo,
  filetti, etichette e pulsante "Gioca"; testo avorio `#F3EBD7`, secondario `#D9E5DD` / `#A9C2B5`.
- Caratteri: **Limelight** (logo "GIOCHI", titolo, nomi dei giochi) e **Josefin Sans** (testi,
  maiuscoletto molto spaziato per etichette e pulsanti).
- Decorazioni: raggiera dorata sottile che parte dal basso al centro, angoli a gradoni nei
  quattro angoli dello schermo, divisorio con rombo sotto il titolo.
- Carte: bordo oro da 1 px più un secondo filo interno (box-shadow inset), motivo a gradini
  sopra l'etichetta, nome in maiuscolo, pulsante pieno oro senza angoli arrotondati.
- Niente neve e niente stile arcade. Il menu non scorre: misure con `clamp()`/`vmin`, sul
  telefono le carte vanno una sotto l'altra senza descrizione; sul tablet in verticale sono
  carte orizzontali una sotto l'altra (nome e descrizione a sinistra, "Gioca" a destra). Con 5
  giochi in orizzontale le carte sono 5 colonne.

## Adattamento allo schermo (importante)

Le pagine di gioco **non devono mai scorrere**. In `taboo/index.html` tutta l'interfaccia sta
in un "palco" `#stage` di misura logica fissa, scalato con `transform` per riempire lo schermo:

- orizzontale: larghezza 1280, altezza = quella disponibile (minimo 700);
- verticale (`body.portrait`): larghezza 720, altezza minima 1000;
- `--k` (0.82–1.25) scala le misure verticali principali: carta, timer, pulsanti;
- liste lunghe (4 squadre, riepilogo turno) scorrono **dentro** il loro riquadro, la pagina no;
- con un campo di testo attivo il ridimensionamento viene rimandato (tastiera virtuale).

Ogni schermata ha il pulsante **schermo intero** (`[data-fs]`, tasto F). Con il manifest
(`display: fullscreen`) il sito si installa come app dal menu del browser.

## Struttura

```
index.html                  menu dei giochi (elenco nell'array GIOCHI)
manifest.webmanifest        app installabile, percorsi relativi
icons/                      icone 192/512 + maskable
.nojekyll                   GitHub Pages serve i file così come sono
taboo/index.html            gioco Taboo
taboo/carte.json            mazzo esportato dal foglio (non modificarlo a mano se non per prove)
apps-script/taboo/Code.gs   script del Google Foglio con il menu "Esporta per GitHub"
apps-script/taboo/Taboo_database.xlsx   modello del foglio (da importare in Google Fogli)
quiz/index.html             gioco Quiz Master
quiz/domande.json           domande esportate dal foglio (2095 domande, dal foglio "Quiz 2026")
                            quiz/index.html = Index.html originale, cambia solo il caricamento
apps-script/quiz/Code.gs    script del foglio del quiz, menu "❓ Quiz Master → Esporta per GitHub"
_originali/quiz/            Code.gs e Index.html della vecchia web app (fuori da Git)
nomi-cose-citta/index.html  gioco Nomi, Cose, Città
nomi-cose-citta/dati.json   categorie, jolly, imprevisti, impostazioni (esportati dal foglio)
apps-script/nomi-cose-citta/Code.gs + NomiCoseCitta_database.xlsx   script e modello del foglio
cinque-secondi/index.html   gioco 5 Secondi
cinque-secondi/domande.json richieste "Dimmi 3 …" (esportate dal foglio)
buzzer/index.html           Buzzer Quiz (prototipo): TV (?tv), telefono (?s=CODICE), pagina iniziale
buzzer/domande.json         210 domande in 11 categorie e 3 difficoltà (60 con immagine), scritte da Claude
apps-script/buzzer/Code.gs + Buzzer_database.xlsx                   script e modello del foglio
firebase/database.rules.json regole del Realtime Database da incollare nella console Firebase
apps-script/cinque-secondi/Code.gs + CinqueSecondi_database.xlsx    script e modello del foglio
```

Tutti gli script Apps Script salvano il JSON su Drive come testo solo ASCII tramite
`Utilities.newBlob` (funzione `salvaSuDrive_`): con `createFile(nome, testo)` il file usciva vuoto.
I contenuti iniziali dei due giochi nuovi li ha scritti Claude; i modelli `.xlsx` contengono gli
stessi dati, pronti da importare in Google Fogli.

`apps-script/` contiene solo copie di riferimento: quel codice gira nel foglio di Alberto,
non sul sito. Si aggiorna incollandolo nell'editor di Apps Script.

### Formato di `taboo/carte.json`

```json
{
  "gioco": "taboo",
  "versione": "2026-12-17T20:45",
  "impostazioni": { "durataTurno": 60, "punteggioVittoria": 30, "passoPerTurno": 3,
                    "penalitaTabu": 1, "penalitaPasso": 0, "suoni": true, "neve": true,
                    "fiocchiNeve": 70, "escludiUscite": true, "titoloEvento": "Capodanno 2027" },
  "categorie": ["Animali", "..."],
  "carte": [ { "id": "T0001", "parola": "Panettone",
               "tabu": ["Natale", "Dolce", "Milano", "Canditi", "Pandoro"],
               "categoria": "Cibo e cucina", "difficolta": "Facile" } ]
}
```

Se cambi questo formato, aggiorna nello stesso momento `apps-script/taboo/Code.gs`
(funzione `datiGioco_`) e la lettura in `taboo/index.html` (`caricaCarte`).

### Logica di Taboo, in breve

- Da 2 a 4 squadre; chi descrive ruota tra i giocatori della squadra; il tabù lo controlla la
  squadra successiva.
- Turno a tempo: Presa +1, Tabù −penalità, Passo (limitato). La carta sullo schermo allo
  scadere del tempo vale "nessun punto". Nel riepilogo l'esito di ogni carta si corregge
  toccandola.
- La vittoria si controlla solo a giro completo; in caso di pareggio in testa si gioca un giro
  di spareggio.
- Memoria locale: `taboo_partita_v2` (partita in corso, ripresa dopo un ricaricamento),
  `taboo_uscite_v1` (quante volte è uscita ogni carta: le nuove escono prima),
  `taboo_storico_v1` (ultime 100 partite).
- Tastiera: → presa · ↓ passo · ← tabù · Spazio pausa · F schermo intero.
- Aperto con doppio clic (`file://`) il browser blocca il JSON e il gioco usa 5 carte di prova.

## Provare in locale

```bash
python3 -m http.server 8000        # oppure: npx serve .
# computer:  http://localhost:8000/
# MatePad sulla stessa Wi-Fi: http://<IP-del-PC>:8000/
```

Prima di dichiarare finita una modifica all'interfaccia controlla almeno queste misure:
1280×720 e 1280×800 (orizzontale), 800×1200 (verticale), 390×750 (telefono).
Con Playwright, se disponibile, verifica che `document.documentElement.scrollHeight <=
innerHeight` e che nessun elemento esca dal `#stage`.

## Pubblicare

Il repository GitHub va creato **pubblico** (Pages gratuito) con Pages attivo dal branch `main`,
cartella `/ (root)`.

```bash
git add -A && git commit -m "…" && git push
```

Con GitHub CLI, la prima volta:

```bash
gh repo create giochi --public --source . --push
gh api -X POST repos/{owner}/giochi/pages -f "source[branch]=main" -f "source[path]=/"
```

Indirizzo finale: `https://<utente>.github.io/giochi/`. GitHub tiene i file in cache per circa
10 minuti; il gioco legge il JSON con `cache: 'no-cache'`, quindi un mazzo nuovo arriva subito
dopo la pubblicazione.

## Quiz Master

`quiz/index.html` è **l'`Index.html` originale della web app, senza modifiche** (copia in
`_originali/quiz/`): l'unica differenza è che al posto di `google.script.run…getQuestions()`
legge `domande.json` con `fetch`. **Non cambiare grafica, layout o regole del quiz** se
Alberto non lo chiede esplicitamente.

### Formato di `quiz/domande.json`

Le domande sono esattamente l'array che restituiva `getQuestions()`:

```json
{
  "gioco": "quiz", "versione": "2026-12-17T21:30",
  "domande": [ { "id": "Q001", "categoria": "Storia - 🎲 1", "difficolta": "Media",
                 "domanda": "… (per Bandiere: URL dell'immagine)", "correct": "…",
                 "wrong1": "…", "wrong2": "…", "info": "…" } ]
}
```

Il gioco accetta anche un array semplice. Si aggiorna con l'esportazione dal foglio
(`apps-script/quiz/Code.gs`, menu "❓ Quiz Master → Esporta per GitHub"). Lo script scrive il
JSON solo in ASCII (accenti ed emoji come `\uXXXX`) e lo salva su Drive tramite un Blob: con
`createFile(nome, testo)` il file usciva di 0 byte.

## Nomi, Cose, Città

### Formato di `nomi-cose-citta/dati.json`

```json
{
  "gioco": "nomi-cose-citta", "versione": "2026-12-17T23:30",
  "impostazioni": { "secondiRound": 90, "numeroRound": 10, "secondiDopoStop": 3,
                    "lettere": "ABCDEFGILMNOPQRSTUVZ", "probabilitaJolly": 30,
                    "probabilitaImprevisto": 25, "suoni": true, "titoloEvento": "Capodanno 2027" },
  "categorie": [ { "nome": "Nomi", "predefinita": true } ],
  "jolly": [ "Cose che si trovano in frigorifero" ],
  "imprevisti": [ { "testo": "Punti doppi! …", "effetto": "doppio" } ]
}
```

Effetti che il gioco applica da solo: `doppio` (punti ×2 nel segnapunti), `tempoMeta`, `tempoExtra`
(+30 s), `senzaStop` (STOP disattivato), `dueLettere` (si estraggono due lettere). Effetto vuoto =
regola solo scritta. Se cambi il formato aggiorna `apps-script/nomi-cose-citta/Code.gs`
(`datiGioco_`) e `normalizza` in `nomi-cose-citta/index.html`.

### Logica, in breve

- 2–10 giocatori, ognuno scrive sul suo foglio. Configurazione: secondi per round (0 = solo STOP),
  numero di round (0 = finché ci sono lettere), secondi di "penne giù" dopo lo STOP, categorie,
  lettere ammesse, jolly/imprevisti on/off.
- Round: dado con la lettera (mai ripetuta nella partita; "Cambia lettera" prima del via), con
  probabilità una categoria jolly in più e/o un imprevisto → "Via!" → timer con barra (ticchettio
  negli ultimi 10 s) e grande pulsante STOP → segnapunti: per ogni giocatore −5/+5/+10 o numero
  scritto (legenda 10 unica · 5 uguale · 20 unico ad aver risposto · 0) → conferma.
- Fine: classifica e tabella round per round; il menu ☰ (che mette in pausa) corregge i totali.
- Memoria locale: `ncc_partita_v1` (ripresa), `ncc_storico_v1`. Tastiera: Spazio = lancia/via/STOP.

## 5 Secondi

### Formato di `cinque-secondi/domande.json`

```json
{
  "gioco": "cinque-secondi", "versione": "2026-12-17T23:30",
  "impostazioni": { "secondi": 5, "punteggioVittoria": 10, "escludiUscite": true, "suoni": true,
                    "titoloEvento": "Capodanno 2027" },
  "categorie": [ "Vita quotidiana", "…" ],
  "domande": [ { "id": "S001", "testo": "Dimmi 3 cose fredde", "categoria": "Vita quotidiana",
                 "difficolta": "Facile" } ]
}
```

### Logica, in breve

- 2–10 giocatori a turno. "Via!" mostra la richiesta e parte il conto alla rovescia (anello che
  si svuota, ticchettio sempre più acuto, ultimo secondo frenetico, buzzer finale).
- Fatto = +1 a chi ha risposto, il turno passa al giocatore dopo. Sbagliato o tempo scaduto = la
  stessa richiesta passa al successivo ("vietato ripetere"); se fa il giro senza risposte si va
  al turno dopo con una richiesta nuova. Vince chi arriva per primo ai punti fissati.
- Mazzo filtrato per categorie e difficoltà; le richieste mai uscite sul tablet escono prima.
- Memoria locale: `cinque_partita_v1`, `cinque_uscite_v1`, `cinque_storico_v1`.
  Tastiera: Spazio/Invio = via, → fatto, ← sbagliato.

## Buzzer Quiz (prototipo)

Quiz con le domande sulla TV (tablet collegato via HDMI, Chromecast o mirroring) e un buzzer sul
telefono di ogni partecipante. **Una sola pagina, tre ruoli:** `buzzer/?tv` schermo della partita,
`buzzer/?s=CODICE` telefono (giocatore o conduttore), `buzzer/` pagina iniziale con le due scelte.

- **Rete:** Firebase Realtime Database + Auth anonima, SDK modulare 10.12.2 importato da gstatic
  solo quando serve. Con `FIREBASE_CONFIG = null` (o `?prova` nell'indirizzo) parte la
  **modalità prova**: stessa interfaccia di rete (`reteLocale`) ma su `localStorage` + evento
  `storage`, quindi TV e "telefoni" sono schede dello stesso browser; l'identità del telefono
  sta in `sessionStorage` (ogni scheda è un giocatore). Così si prova tutto senza Firebase.
- **Dati:** `stanze/<CODICE 4 lettere>/{info, cfg, stato, motore, segreto, giocatori, master,
  punti, premute, comandi}`. **La TV è l'unica che scrive `stato`, `punti`, `motore` e
  `segreto`** e fa da arbitro; i telefoni scrivono solo la propria voce in `giocatori` (o
  `master`), le prenotazioni in `premute/<giro>/<id>` (ora del server stimata) e i comandi in
  `comandi/<chiave>`, che la TV esegue (se validi per fase e mittente) e cancella.
- **Equità:** ogni telefono stima lo scarto con l'orologio del server
  (`.info/serverTimeOffset`) e registra l'ora della pressione; la TV, alla prima prenotazione,
  aspetta `FINESTRA_MS` (450 ms) e sceglie il tempo più basso. È il telefono a diventare verde
  quando il buzzer si apre, quindi il ritardo del mirroring non penalizza nessuno.
- **Fasi di `stato.fase`:** `lobby` → `domanda` (lettura, buzzer chiuso ~2 s) → `aperto` →
  `prenotato` → [solo B: `verifica`] → `esito` → domanda dopo … → `fine`.
- **Modalità A (con conduttore):** il conduttore non gioca; entra dal telefono con "Sono il
  conduttore", vede domanda e risposta (`segreto`), segna Giusta/Sbagliata (sbagliata = giocatore
  escluso e buzzer riaperto per gli altri; se non resta nessuno si mostra la risposta), "Nessuno:
  mostra la risposta", "Prossima domanda", "Termina", "Nuova partita". La TV ha gli stessi
  pulsanti come riserva.
- **Modalità B (senza conduttore):** chi prenota risponde a voce e preme **Avanti** → la risposta
  compare su TV e telefoni → un **altro giocatore a caso** (collegato) decide Giusta/Sbagliata dal
  suo telefono → dopo 7 s (`AUTO_MS`) si passa da soli alla domanda dopo. Se nessuno prenota entro
  il tempo scelto (10/20/30 s/∞) si mostra la risposta. Servono almeno 2 giocatori.
- **Prima di creare la stanza** si scelgono le categorie e le difficoltà (più voci insieme, oppure
  "Tutte"; con "Tutte" attivo, toccare una voce sceglie solo quella). Si vede quante domande
  restano con quei filtri; con zero domande "Crea la stanza" è disattivato. Filtri in `cfg`.
- **Tempo per rispondere** dopo la prenotazione: 5 s, 10 s o nessuno (`cfg.risposta`; in `stato`
  `rispostaAt`, `rispostaDur`, `scaduto`). Barra su TV e telefoni, tre bip negli ultimi 3 secondi.
  Allo scadere compare "Tempo scaduto" (scelta di Alberto): in B chi ha prenotato deve comunque
  premere Avanti per mostrare la risposta, poi il giudice decide; in A decide il conduttore.
- Punti per risposta giusta (+1/2/3) e penalità (0/−1) dalle impostazioni della TV; il telefono
  che si ricarica rientra da solo con lo stesso id (e con lo stesso nome si riprende il posto di
  un giocatore scollegato). La TV può riprendere la stanza dopo un ricaricamento ("Riprendi").
  "Chiudi stanza" cancella i dati della stanza da Firebase.
- QR della sala d'attesa generato in pagina (codificatore compatto, byte mode, correzione M,
  versioni 1–10), niente servizi esterni.
- Memoria locale: `buzzer_tv_v1` (stanza da riprendere), `buzzer_impostazioni_v1`,
  `buzzer_uscite_v1` (domande già uscite: le nuove prima), `buzzer_io_v1` (identità del telefono).

### Formato di `buzzer/domande.json`

```json
{
  "gioco": "buzzer", "versione": "2026-12-31T18:00",
  "impostazioni": { "puntiGiusta": 1, "penalitaSbagliata": 0, "secondiPrenotazione": 20,
                    "secondiRisposta": 0, "numeroDomande": 10, "suoni": true,
                    "titoloEvento": "Capodanno 2027" },
  "categorie": ["Bandiere", "Luoghi del mondo", "Arte", "Geografia", "Storia", "Scienza e natura",
                "Cinema e TV", "Musica", "Sport", "Cibo e tradizioni", "Curiosità"],
  "domande": [ { "id": "B001", "categoria": "Bandiere", "difficolta": "Facile",
                 "domanda": "Di quale regione italiana è questa bandiera?",
                 "immagine": "https://… (facoltativa)", "risposta": "Sardegna",
                 "info": "curiosità mostrata con la risposta", "fonte": "autore · licenza" } ]
}
```

Si aggiorna dal foglio Google (`apps-script/buzzer/Code.gs`, menu "🔔 Buzzer Quiz → Esporta per
GitHub"). Fogli: Domande (ID, Categoria, Difficoltà, Domanda, Immagine, Risposta, Curiosità, Fonte
immagine, Attiva), Impostazioni, Leggimi; il menu "Mostra anteprime immagini" mette `=IMAGE()` in
colonna J. Lo script porta i valori delle impostazioni al più vicino tra quelli offerti dal gioco.
Se cambi il formato aggiorna insieme `datiGioco_` nello script e `normalizza` in `buzzer/index.html`.

Le domande devono essere **diverse da quelle del Quiz Master** (controllate in automatico confrontando
risposte e parole chiave con `quiz/domande.json`). Le immagini vengono da flagcdn.com (bandiere degli
stati USA) e dall'immagine principale delle voci di Wikipedia (solo licenze libere, autore e licenza
in `fonte`).

