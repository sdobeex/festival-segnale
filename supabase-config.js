// Collegamento al database Supabase, condiviso da Programma e Info e luoghi.
// La publishable key può stare nel sito: i dati sono protetti dalle regole di Row Level Security
// (solo lettura per tutti). La secret key non va mai né qui né nella repository.
const SUPABASE_URL = 'https://kroiadkasrdlrrcgigsd.supabase.co';
const SUPABASE_KEY = 'sb_publishable_sia_6rpLRfCtIk1r8J9ZEA_vvxl_PdT';

// Crea il client dentro una funzione: se la libreria non arriva o l'indirizzo è sbagliato,
// l'errore viene gestito dalla pagina invece di bloccarla.
function apriDatabase() {
  return supabase.createClient(SUPABASE_URL, SUPABASE_KEY);
}

// Legge una tabella e restituisce sempre un elenco; un errore di Supabase diventa un'eccezione.
// Con la regola di lettura assente Supabase non dà errore: restituisce un elenco vuoto.
async function leggiTabella(db, tabella, colonne, ordine = []) {
  let richiesta = db.from(tabella).select(colonne);
  for (const campo of ordine) richiesta = richiesta.order(campo);
  const { data, error } = await richiesta;
  if (error) throw error;
  return data ?? [];
}

// Data in italiano, per esempio "venerdì 12 giugno".
// L'ora fissata a mezzogiorno evita che il giorno cambi per effetto del fuso orario.
function dataLeggibile(data) {
  const giorno = new Date(data + 'T12:00:00');
  if (Number.isNaN(giorno.getTime())) return data;
  return giorno.toLocaleDateString('it-IT', { weekday: 'long', day: 'numeric', month: 'long' });
}

function creaElemento(tag, classe, testo) {
  const elemento = document.createElement(tag);
  if (classe) elemento.className = classe;
  if (testo !== undefined) elemento.textContent = testo;
  return elemento;
}
