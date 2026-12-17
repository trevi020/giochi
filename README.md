# Giochi di Capodanno

Giochi da festa per tablet, ognuno con il suo stile. Sito statico su GitHub Pages: nessun
collegamento a servizi esterni, i contenuti stanno nei file JSON di ogni gioco.

| Gioco | Cartella | Contenuti |
|---|---|---|
| Taboo | `taboo/` | `taboo/carte.json` |
| Quiz Master | `quiz/` | `quiz/domande.json` |
| Nomi, Cose, Città | `nomi-cose-citta/` | `nomi-cose-citta/dati.json` |
| 5 Secondi | `cinque-secondi/` | `cinque-secondi/domande.json` |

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
