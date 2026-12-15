// Retire les harakat (fatha, kasra, damma, shadda, soukoun, tanwin…) d'un texte.
// La police d'interface (Readex Pro) affiche mal certaines voyelles : « آل عِمران »
// apparaissait tronqué en « آل ». Les noms de sourates de l'interface passent donc
// par ici ; le texte des آيات, lui, garde toujours ses voyelles.
const HARAKAT = /[ً-ٰٟۖ-ۭ]/g;

export const stripHarakat = (text) => (typeof text === 'string' ? text.replace(HARAKAT, '') : text);
