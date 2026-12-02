# Segnale — Scheda dati e schema

1. **Entità:** Sede ed Evento, due tabelle del database Supabase: `sedi` ed `eventi`.
2. **Campi, tipi ed esempi:** nelle tabelle seguenti. I tipi sono quelli delle colonne su Supabase (`int8` numero intero, `float8` numero con la virgola, `text` testo).
3. **Chiavi primarie:** `id` (`int8`, **Primary**) in ciascuna tabella, numerico, univoco e stabile. Sede 1 ed Evento 1 sono record diversi: gli identificativi sono univoci nella propria tabella.
4. **Relazione e chiave esterna:** una sede può ospitare zero o più eventi; ogni evento si svolge in una sede. `eventi.sede_id` è una **chiave esterna** verso `sedi.id` (vincolo `eventi_sede_id_fkey`): Supabase rifiuta un `sede_id` che non corrisponde a nessuna sede.
5. **Quantità:** sei eventi e tre sedi.
6. **Accesso:** Row Level Security attiva su entrambe le tabelle, con una sola regola **«Enable read access for all users»** (`SELECT`, per tutti, condizione `true`) e il permesso `grant select ... to anon`. Il sito usa la **publishable key**, che permette soltanto di leggere: non ci sono regole per inserire, modificare o cancellare. La secret key non è nel sito né nella repository.
7. **Aggiornamento:** la redazione modifica i dati dal pannello di Supabase (**Table Editor**). Le pagine leggono il database a ogni apertura: le modifiche compaiono ricaricando, senza toccare il codice e senza commit.
8. **Pagine:**
   - **Programma:** una scheda per evento, con il nome della sede preso da `sedi`.
   - **Info e luoghi:** una fotografia per sede nella galleria (luogo e indirizzo in didascalia) e una scheda per sede con nome nel festival, indirizzo, collegamento alle indicazioni ed elenco degli eventi ospitati.

| Sede (`sedi`) | Tipo | Esempio |
| --- | --- | --- |
| id | int8, chiave primaria | 1 |
| nome | text | Officina Nord — Sede centrale |
| indirizzo | text | Corso Duca degli Abruzzi 24, Torino |
| luogo | text | Politecnico, sede centrale |
| immagine | text, percorso | assets/luoghi/sede-centrale.jpg |
| immagine_alt | text | Facciata della sede centrale del Politecnico, con l’ingresso su corso Duca degli Abruzzi |
| latitudine | float8 | 45.0619 |
| longitudine | float8 | 7.6607 |

`luogo`, `immagine` e `immagine_alt` servono a Info e luoghi. `latitudine` e `longitudine` sono importate ma non ancora usate: servirebbero per la mappa facoltativa con Leaflet, mentre il sito usa la mappa uMap.

| Evento (`eventi`) | Tipo | Esempio |
| --- | --- | --- |
| id | int8, chiave primaria | 1 |
| titolo | text | Lettere in movimento |
| data | text, AAAA-MM-GG | 2026-06-12 |
| orario | text, HH:MM | 10:00 |
| categoria | text | Incontro |
| descrizione | text | Come cambia un messaggio quando cambiano le lettere? |
| immagine | text, percorso | assets/lettere-in-movimento.svg |
| immagine_alt | text | Lettere geometriche disposte su una griglia |
| sede_id | int8, chiave esterna → sedi.id | 1 |

Da Supabase `id` e `sede_id` arrivano come **numeri** (nel CSV del foglio Google erano testo): la pagina li confronta direttamente.

```mermaid
erDiagram
  SEDE ||--o{ EVENTO : ospita
  SEDE {
    int8 id PK
    text nome
    text indirizzo
    text luogo
    text immagine
    text immagine_alt
    float8 latitudine
    float8 longitudine
  }
  EVENTO {
    int8 id PK
    text titolo
    text data
    text orario
    text categoria
    text descrizione
    text immagine
    text immagine_alt
    int8 sede_id FK
  }
```

I file `dati/eventi.csv` e `dati/sedi.csv` sono quelli usati per creare le due tabelle; i dati validi sono quelli su Supabase.

## Notizie, sorgente esterna

Le notizie della Home restano sul foglio Google: la scheda `notizie` importa con una sola formula `IMPORTFEED` (colonne scelte con `CHOOSECOLS`) le ultime cinque notizie del feed RSS di ANSA Piemonte, con i campi `titolo`, `link` e `data` (testo in inglese, per esempio `Sun, 22 Nov 2026 18:56:10 +0100`). Non sono collegate a eventi e sedi.
