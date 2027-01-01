// Textes du tadabbur, générés par scripts/tadabbur/generate.py : ne pas modifier à la main.
// Ils ne sont chargés qu'au premier usage (require dans les fonctions), pas au démarrage.
// Les clés « s:a » suivent la numérotation de حفص ; map/<riwaya>.json fait la correspondance.
export const getTafsir = () => require('./tafsir.json');
export const getGharib = () => require('./gharib.json');
export const getWaqfat = () => require('./waqfat.json');
export const getActions = () => require('./actions.json');

const MAPS = {
  qaloon: () => require('./map/qaloon.json'),
  hafs: () => require('./map/hafs.json'),
  warsh: () => require('./map/warsh.json'),
  doori: () => require('./map/doori.json'),
};
export const getRiwayaMap = (riwaya) => MAPS[riwaya]?.() ?? null;
