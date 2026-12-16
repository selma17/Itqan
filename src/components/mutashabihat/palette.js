// Une couleur par آية d'un groupe : les mots qui la distinguent sont surlignés de cette couleur.
// Tons différents en teinte et en clarté (lisibles aussi pour les daltoniens).
export const VERSE_COLORS = [
  { fg: '#8A3D0E', bg: '#FCE6D4' },
  { fg: '#1D4F8C', bg: '#DFEAF8' },
  { fg: '#1E5E47', bg: '#DCEFE5' },
  { fg: '#5E3592', bg: '#ECE3F7' },
  { fg: '#6B4A12', bg: '#F5E8C8' },
  { fg: '#8C1D4F', bg: '#F8DFEA' },
  { fg: '#2F5F6B', bg: '#DDEEF1' },
  { fg: '#4A4A4A', bg: '#ECECEC' },
];

export const verseColor = (i) => VERSE_COLORS[i % VERSE_COLORS.length];

export const QURAN_FONT = 'ScheherazadeNew_400Regular';
