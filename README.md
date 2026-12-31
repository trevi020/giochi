# Giochi di Capodanno

Giochi da festa per tablet, ognuno con il suo stile. Sito statico su GitHub Pages: i contenuti
stanno nei file JSON di ogni gioco. Unica eccezione: il Buzzer Quiz usa Firebase per far parlare
la TV con i telefoni.

| Gioco | Cartella | Contenuti |
|---|---|---|
| Taboo | `taboo/` | `taboo/carte.json` |
| Quiz Master | `quiz/` | `quiz/domande.json` |
| Nomi, Cose, Città | `nomi-cose-citta/` | `nomi-cose-citta/dati.json` |
| 5 Secondi | `cinque-secondi/` | `cinque-secondi/domande.json` |
| Buzzer Quiz | `buzzer/` | `buzzer/domande.json` |

## Pubblicare la prima volta (solo dal sito di GitHub)

1. Su github.com: **New repository** → nome `giochi` → **Public** → **Create repository**.
2. **uploading an existing file** → trascina tutto il contenuto di questa cartella (anche
   `.nojekyll`) → **Commit changes**. Con Git o Claude Code invece basta un `git push`.
3. **Settings → Pages** → *Source*: **Deploy from a branch** → branch **main**, cartella
   **/ (root)** → **Save**.
4. Dopo un minuto circa il sito è su `https://<tuo-utente>.github.io/giochi/`.

## Aggiornare le carte di Taboo

1. Nel Google Foglio di Taboo: menu **🎲 Taboo → Esporta per GitHub** → **Scarica carte.json**.
2. Su GitHub apri la cartella `taboo` → **Add file → Upload files** → trascina `carte.json` →
   **Commit changes**. Il file vecchio viene sostituito.
3. Dopo un minuto circa il tablet usa il mazzo nuovo; se il gioco era aperto, ricarica la pagina.

**Preparare il foglio (una volta sola):**
- importa `apps-script/taboo/Taboo_database.xlsx` in Google Fogli, oppure usa il tuo foglio
  attuale;
- in **Estensioni → Apps Script**, sostituisci Code.gs con `apps-script/taboo/Code.gs` e salva;
- ricarica il foglio; al primo "Esporta" Google chiede l'autorizzazione per leggere il foglio
  e creare il file su Drive;
- non serve nessun deployment. Il vecchio deployment come app web puoi archiviarlo da
  **Distribuisci → Gestisci deployment**.

## Aggiornare le domande del Quiz Master

1. Nel Google Foglio del quiz: menu **❓ Quiz Master → Esporta per GitHub** → **Scarica domande.json**.
2. Su GitHub apri la cartella `quiz` → **Add file → Upload files** → trascina `domande.json` →
   **Commit changes**.

**Preparare il foglio (una volta sola):** in **Estensioni → Apps Script** sostituisci il vecchio
`Code.gs` con `apps-script/quiz/Code.gs` (il file `Index.html` si può eliminare), salva e
ricarica il foglio. Il foglio `Domande` resta com'è.

## Aggiornare Nomi, Cose, Città e 5 Secondi

Stesso procedimento degli altri giochi. **Preparare il foglio (una volta sola):** importa in Google
Fogli `apps-script/nomi-cose-citta/NomiCoseCitta_database.xlsx` (oppure
`apps-script/cinque-secondi/CinqueSecondi_database.xlsx`), poi in **Estensioni → Apps Script**
incolla il `Code.gs` della stessa cartella, salva e ricarica il foglio.

- Nomi, Cose, Città: menu **✏️ Nomi Cose Città → Esporta per GitHub** → `dati.json` nella
  cartella `nomi-cose-citta` del repository. Fogli: Categorie, Jolly, Imprevisti, Impostazioni
  (il foglio "Legenda effetti" spiega gli effetti automatici degli imprevisti).
- 5 Secondi: menu **⏱️ 5 Secondi → Esporta per GitHub** → `domande.json` nella cartella
  `cinque-secondi`. Fogli: Domande, Impostazioni.

## Aggiornare le domande del Buzzer Quiz

Le domande stanno in `buzzer/domande.json` (210 domande, 11 categorie, 3 difficoltà). Si
modificano dal foglio Google come per gli altri giochi.

**Preparare il foglio (una volta sola):** importa in Google Fogli
`apps-script/buzzer/Buzzer_database.xlsx` (**File → Importa → Carica**, "Crea un nuovo foglio di
lavoro"), poi in **Estensioni → Apps Script** incolla `apps-script/buzzer/Code.gs`, salva e
ricarica il foglio. Il foglio "Leggimi" spiega le colonne.

**Esportare:** menu **🔔 Buzzer Quiz → Esporta per GitHub** → **Scarica domande.json** → su GitHub
apri la cartella `buzzer` → **Add file → Upload files** → trascina il file → **Commit changes**.
Con **Mostra anteprime immagini** vedi le immagini direttamente nel foglio, in colonna J.

## Buzzer Quiz: collegare Firebase (una volta sola)

Senza Firebase il Buzzer Quiz funziona solo in **modalità prova**: TV e "telefoni" sono schede
dello stesso browser. Per giocare con i telefoni veri:

1. Vai su <https://console.firebase.google.com> → **Crea un progetto** (nome a piacere, per
   esempio `giochi-capodanno`; Google Analytics non serve).
2. **Build → Realtime Database → Crea database** → posizione **Belgio (europe-west1)** →
   **Avvia in modalità bloccata**.
3. Nella scheda **Regole** del database incolla il contenuto di `firebase/database.rules.json`
   → **Pubblica**. Così si legge e si scrive solo dentro `stanze/<codice>` e solo dal gioco.
4. **Build → Authentication → Inizia → Metodo di accesso → Anonimo → Attiva → Salva**.
   In **Authentication → Impostazioni → Domini autorizzati** aggiungi `trevi020.github.io`.
5. Ingranaggio **⚙ → Impostazioni progetto → Le tue app** → icona **Web `</>`** → nome `giochi`
   (Firebase Hosting non serve) → **Registra app**. Copia l'oggetto `firebaseConfig`: deve
   contenere anche `databaseURL`; se manca, prendilo in alto nella pagina Realtime Database.
6. In `buzzer/index.html` sostituisci `const FIREBASE_CONFIG = null;` con
   `const FIREBASE_CONFIG = { apiKey: "…", authDomain: "…", databaseURL: "…", projectId: "…", appId: "…" };`
   e pubblica su GitHub.

La `apiKey` di Firebase non è una password: identifica il progetto ed è fatta per stare nelle
pagine web. A proteggere i dati sono le regole del punto 3. Il piano gratuito (Spark) basta e
avanza per una festa.

**Come si gioca:** sul tablet collegato alla TV apri il gioco → **Schermo della partita** →
scegli A (con il conduttore) o B (senza) → **Crea la stanza**. Gli altri inquadrano il QR (oppure
aprono l'indirizzo e scrivono il codice di 4 lettere) e mettono il loro nome. Il conduttore entra
dal telefono con **Sono il conduttore**. A fine serata **Chiudi stanza** cancella i dati.

Per provare sul computer anche con Firebase configurato, aggiungi `?prova` all'indirizzo.

## Sul tablet

Apri l'indirizzo in Chrome → menu **⋮ → Aggiungi a schermata Home / Installa app**. Dall'icona
"G" i giochi si aprono a tutto schermo, senza barre del browser.

Quello che i giochi devono ricordare (carte e domande già uscite, partita in corso, storico)
resta sul tablet. Per rimettere in gioco tutto usa **Rimettile in gioco** nella configurazione
di Taboo o di 5 Secondi (nel Quiz Master: "reset cronologia").

## Provare sul computer

```bash
python3 -m http.server 8000
```

Poi apri http://localhost:8000. Con il doppio clic su `index.html` i giochi partono con 5 carte
o domande di prova, perché il browser blocca la lettura del JSON da file.
