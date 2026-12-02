// Programma di Segnale letto dal database Supabase: tabelle eventi e sedi.
// Funzioni comuni (apriDatabase, leggiTabella, dataLeggibile, creaElemento) in supabase-config.js.

const elenco = document.getElementById('elenco-eventi');
const messaggio = document.getElementById('messaggio');
let eventi = [];
let sedi = [];

// 1. Ogni evento trova la propria sede. Da Supabase id e sede_id arrivano come numeri.
function creaScheda(evento) {
  const sede = sedi.find(sede => sede.id === evento.sede_id);
  if (!sede) console.warn('Sede inesistente per evento', evento.id, evento.sede_id);

  const scheda = creaElemento('article', 'event-card');
  const immagine = creaElemento('img');
  immagine.src = evento.immagine;
  immagine.alt = evento.immagine_alt ?? '';
  immagine.width = 900;
  immagine.height = 600;
  const corpo = creaElemento('div', 'event-body');
  const meta = creaElemento('p', 'event-meta',
    dataLeggibile(evento.data) + ' · ' + evento.orario + ' · ' + evento.categoria);
  const titolo = creaElemento('h3', '', evento.titolo);
  const descrizione = creaElemento('p', '', evento.descrizione);
  const luogo = creaElemento('p', 'event-place');
  luogo.append(creaElemento('strong', '', 'Sede: '), sede ? sede.nome : 'Sede da definire');
  corpo.append(meta, titolo, descrizione, luogo);
  scheda.append(immagine, corpo);
  return scheda;
}

// 2. Elenco vuoto oppure una scheda per ogni evento.
function mostraProgramma() {
  elenco.replaceChildren();
  if (eventi.length === 0) {
    messaggio.textContent = 'Nessun evento in programma.';
    return;
  }
  messaggio.textContent = eventi.length === 1
    ? '1 evento in programma.'
    : eventi.length + ' eventi in programma.';
  for (const evento of eventi) elenco.appendChild(creaScheda(evento));
}

// 3. Lettura delle due tabelle e stati: caricamento, nessun evento, errore.
async function caricaProgramma() {
  elenco.replaceChildren();
  messaggio.textContent = 'Caricamento del programma…';
  try {
    const db = apriDatabase();
    [eventi, sedi] = await Promise.all([
      leggiTabella(db, 'eventi',
        'id, titolo, data, orario, categoria, descrizione, immagine, immagine_alt, sede_id',
        ['data', 'orario', 'id']),
      leggiTabella(db, 'sedi', 'id, nome', ['id'])
    ]);
    mostraProgramma();
  } catch (errore) {
    elenco.replaceChildren();
    messaggio.textContent = 'Il programma non è disponibile. Riprova più tardi.';
    console.error(errore);
  }
}

caricaProgramma();
