# Segnale — Resoconto del lavoro con l’AI

Strumento usato: Claude (Anthropic), con accesso alla cartella del progetto sul mio computer e al browser integrato per le verifiche.

## Sessione 1 — Consegna 10: i dati su Supabase

- **Cosa ho chiesto:** eseguire la consegna 10 partendo dai file della base di recupero (`festival-segnale-base-esercitazione-10`), visto che nel mio sito mancavano le consegne precedenti.
- **Base:** i file della base sono stati copiati nella mia repository `festival-segnale`, mantenendo la cronologia Git. La `progettazione/moodboard.pdf` della base **non** è stata copiata, perché è un esempio del docente.
- **Codice generato e usato:**
  - `supabase-config.js`: indirizzo del progetto, publishable key e funzioni comuni (lettura di una tabella, data in italiano);
  - `programma.js` legge `eventi` e `sedi` con `supabase-js` 2.118.0 da CDN, al posto del foglio Google; restano i messaggi di caricamento, nessun evento ed errore e «Sede da definire»;
  - `luoghi.js` genera la galleria e le schede delle sedi (con gli eventi di ciascuna) da `sedi` ed `eventi`; Swiper parte solo dopo l’arrivo dei dati (`galleria.js` ora contiene la funzione `avviaGalleria()`);
  - stili per l’elenco degli eventi nelle schede delle sedi in `style.css`;
  - `dati/SCHEMA.md` aggiornata con tipi, chiave esterna e regola di sola lettura.
- **Scelte fatte durante il lavoro:**
  - eventi e sedi si leggono in parallelo;
  - se in Info e luoghi non si legge solo la tabella `eventi`, le sedi compaiono comunque con «Elenco degli eventi non disponibile».
- **Verifiche prima di collegare il database vero:** in un browser di prova ho simulato le risposte di Supabase con i dati dei CSV. Ho controllato:
  - dati normali: 6 schede e 3 sedi;
  - nome di una sede cambiato: aggiornato in entrambe le pagine;
  - `eventi` vuota: «Nessun evento in programma»;
  - `sede_id` inesistente: «Sede da definire»;
  - chiave sbagliata: messaggi d’errore in entrambe le pagine;
  - `sedi` vuota: «Nessuna sede disponibile»;
  - Swiper avviato dopo i dati con 3 slide, titoli in ordine.
- **Problema e soluzione:** nel primo test la regola che bloccava le richieste esterne bloccava anche il finto Supabase, perché nel browser di prova vince l’ultima regola registrata. Ho cambiato l’ordine delle regole.
- **Database Supabase (creato con il connettore Supabase di Claude):** il progetto l’ho creato io (accesso con GitHub, regione Irlanda `eu-west-1`), poi ho collegato il connettore e Claude ha:
  - creato le tabelle `sedi` ed `eventi` con i tipi richiesti (`id` `int8` chiave primaria, `latitudine`/`longitudine` `float8`, gli altri campi `text`, `sede_id` `int8`);
  - aggiunto la chiave esterna `eventi_sede_id_fkey` verso `sedi.id`;
  - attivato la Row Level Security con la sola regola «Enable read access for all users» (`SELECT`) su ciascuna tabella, più `grant select ... to anon`; tolti a `anon` gli altri permessi;
  - inserito le 3 sedi e i 6 eventi dei CSV della base;
  - recuperato indirizzo del progetto e publishable key, inseriti in `supabase-config.js`. La secret key non è stata usata né condivisa.
- **Verifiche sul database vero:**
  - controllo delle impostazioni: RLS attiva, una regola `SELECT` per tabella, `anon` con il solo permesso `SELECT`, chiave esterna presente; nessun avviso dal controllo di sicurezza di Supabase;
  - un evento con `sede_id` 99 è stato rifiutato dalla chiave esterna;
  - dal browser, con la publishable key: 6 eventi e 3 sedi letti, `id` e `sede_id` come numeri; un tentativo di modificare una sede viene rifiutato («permission denied for table sedi»); una chiave con una lettera cambiata dà «Invalid API key».
