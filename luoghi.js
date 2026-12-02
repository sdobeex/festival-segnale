// Info e luoghi generata dai dati di Supabase: galleria delle sedi e schede con gli eventi.
// Funzioni comuni (apriDatabase, leggiTabella, dataLeggibile, creaElemento) in supabase-config.js.

const galleriaSedi = document.getElementById('galleria-sedi');
const slideSedi = document.getElementById('slide-sedi');
const messaggioSedi = document.getElementById('sedi-messaggio');
const schedeSedi = document.getElementById('schede-sedi');
const messaggioSchede = document.getElementById('schede-messaggio');

// 1. Una slide della galleria: fotografia, luogo e indirizzo.
function creaSlide(sede) {
  const slide = creaElemento('div', 'swiper-slide');
  const figura = creaElemento('figure', 'venue-slide');
  const immagine = creaElemento('img');
  immagine.src = sede.immagine;
  immagine.alt = sede.immagine_alt ?? '';
  immagine.width = 1200;
  immagine.height = 675;
  const didascalia = creaElemento('figcaption');
  didascalia.append(
    creaElemento('h3', '', sede.luogo),
    creaElemento('p', '', sede.indirizzo + ' · ' + sede.nome + ' nel festival immaginario.')
  );
  figura.append(immagine, didascalia);
  slide.append(figura);
  return slide;
}

// 2. Una scheda per sede: luogo, nome nel festival, indirizzo, indicazioni ed eventi ospitati.
//    eventiDellaSede è null se la tabella eventi non si è potuta leggere.
function creaSchedaSede(sede, eventiDellaSede) {
  const scheda = creaElemento('article', 'venue-address');
  const indicazioni = creaElemento('a', '', 'Indicazioni per ' + sede.luogo);
  indicazioni.href = 'https://www.google.com/maps/dir/?api=1&destination='
    + encodeURIComponent(sede.indirizzo);
  const paragrafoIndicazioni = creaElemento('p');
  paragrafoIndicazioni.append(indicazioni);

  scheda.append(
    creaElemento('h4', 'venue-address-title', sede.luogo),
    creaElemento('p', 'event-meta', sede.nome + ' nel festival'),
    creaElemento('p', '', sede.indirizzo),
    paragrafoIndicazioni,
    creaElemento('h5', 'venue-events-title', 'Eventi in questa sede')
  );

  if (eventiDellaSede === null) {
    scheda.append(creaElemento('p', 'venue-events-empty', 'Elenco degli eventi non disponibile.'));
  } else if (eventiDellaSede.length === 0) {
    scheda.append(creaElemento('p', 'venue-events-empty', 'Nessun evento in questa sede.'));
  } else {
    const lista = creaElemento('ul', 'venue-events');
    for (const evento of eventiDellaSede) {
      const voce = creaElemento('li');
      voce.append(
        creaElemento('span', 'venue-event-time', dataLeggibile(evento.data) + ', ' + evento.orario),
        creaElemento('span', 'venue-event-name', evento.titolo)
      );
      lista.append(voce);
    }
    scheda.append(lista);
  }
  return scheda;
}

// 3. Stato di errore: messaggi visibili, il resto della pagina (mappa, meteo) continua a funzionare.
function mostraErroreSedi(errore) {
  galleriaSedi.hidden = true;
  slideSedi.replaceChildren();
  schedeSedi.replaceChildren();
  messaggioSedi.textContent = 'Le fotografie delle sedi non sono disponibili. Riprova più tardi.';
  messaggioSchede.textContent = 'Le informazioni sulle sedi non sono disponibili. Riprova più tardi.';
  console.error(errore);
}

// 4. Lettura delle tabelle, poi galleria e schede. Swiper parte solo dopo l'arrivo dei dati.
async function caricaSedi() {
  let sedi;
  let eventi = null;
  try {
    const db = apriDatabase();
    const [risultatoSedi, risultatoEventi] = await Promise.allSettled([
      leggiTabella(db, 'sedi', 'id, nome, indirizzo, luogo, immagine, immagine_alt', ['id']),
      leggiTabella(db, 'eventi', 'id, titolo, data, orario, sede_id', ['data', 'orario', 'id'])
    ]);
    if (risultatoSedi.status === 'rejected') throw risultatoSedi.reason;
    sedi = risultatoSedi.value;
    if (risultatoEventi.status === 'fulfilled') eventi = risultatoEventi.value;
    else console.error(risultatoEventi.reason);
  } catch (errore) {
    mostraErroreSedi(errore);
    return;
  }

  if (sedi.length === 0) {
    galleriaSedi.hidden = true;
    messaggioSedi.textContent = 'Nessuna sede disponibile.';
    messaggioSchede.textContent = 'Nessuna sede disponibile.';
    return;
  }

  slideSedi.replaceChildren(...sedi.map(creaSlide));
  schedeSedi.replaceChildren(...sedi.map(sede =>
    creaSchedaSede(sede, eventi === null ? null : eventi.filter(e => e.sede_id === sede.id))));
  messaggioSedi.textContent = '';
  messaggioSchede.textContent = '';
  galleriaSedi.hidden = false;

  try {
    avviaGalleria();
  } catch (errore) {
    // Senza Swiper le fotografie restano comunque nella pagina.
    console.error(errore);
  }
}

caricaSedi();
