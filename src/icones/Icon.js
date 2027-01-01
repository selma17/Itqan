import React from 'react';
import Svg, { Path, Circle, Rect } from 'react-native-svg';

// Jeu d'icônes en trait (24x24). Chaque entrée est une liste d'éléments SVG.
const ICONS = {
  menu: [{ d: 'M4 6h16M4 12h16M4 18h16' }],
  close: [{ d: 'M18 6 6 18M6 6l12 12' }],
  'arrow-left': [{ d: 'M19 12H5M12 19l-7-7 7-7' }],
  'chevron-left': [{ d: 'M15 18l-6-6 6-6' }],
  clock: [{ circle: [12, 12, 10] }, { d: 'M12 6v6l4 2' }],
  mail: [{ rect: [2, 4, 20, 16, 2] }, { d: 'm22 7-10 6L2 7' }],
  bug: [
    { d: 'm8 2 1.88 1.88M14.12 3.88 16 2M9 7.13v-1a3.003 3.003 0 1 1 6 0v1' },
    { d: 'M12 20c-3.3 0-6-2.7-6-6v-3a4 4 0 0 1 4-4h4a4 4 0 0 1 4 4v3c0 3.3-2.7 6-6 6M12 20v-9' },
    { d: 'M6.53 9C4.6 8.8 3 7.1 3 5M6 13H2M3 21c0-2.1 1.7-3.9 3.8-4M20.97 5c0 2.1-1.6 3.8-3.5 4M22 13h-4M17.2 17c2.1.1 3.8 1.9 3.8 4' },
  ],
  'bar-chart': [{ d: 'M21 3v16a2 2 0 0 1-2 2H3M6 17V9M11 17V5M16 17v-3' }],
  plus: [{ d: 'M5 12h14M12 5v14' }],
  'chevron-right': [{ d: 'M9 18l6-6-6-6' }],
  'chevron-down': [{ d: 'M6 9l6 6 6-6' }],
  eye: [
    { d: 'M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z' },
    { circle: [12, 12, 3] },
  ],
  'eye-off': [
    { d: 'M9.88 9.88a3 3 0 1 0 4.24 4.24' },
    { d: 'M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68' },
    { d: 'M6.61 6.61A13.53 13.53 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61' },
    { d: 'M2 2l20 20' },
  ],
  refresh: [
    { d: 'M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8' },
    { d: 'M21 3v5h-5' },
    { d: 'M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16' },
    { d: 'M8 16H3v5' },
  ],
  'rotate-cw': [
    { d: 'M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8' },
    { d: 'M21 3v5h-5' },
  ],
  target: [
    { circle: [12, 12, 10] },
    { circle: [12, 12, 6] },
    { circle: [12, 12, 2] },
  ],
  'book-open': [
    { d: 'M12 7v14' },
    { d: 'M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z' },
  ],
  copy: [
    { rect: [8, 8, 14, 14, 2] },
    { d: 'M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2' },
  ],
  home: [
    { d: 'M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8' },
    { d: 'M3 10a2 2 0 0 1 .709-1.528l7-5.999a2 2 0 0 1 2.582 0l7 5.999A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z' },
  ],
  sliders: [
    { d: 'M10 5H3M12 19H3M14 3v4M16 17v4M21 12h-9M21 19h-5M21 5h-7M8 10v4M8 12H3' },
  ],
  'clipboard-check': [
    { rect: [8, 2, 8, 4, 1] },
    { d: 'M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2' },
    { d: 'm9 14 2 2 4-4' },
  ],
  'alert-circle': [{ circle: [12, 12, 10] }, { d: 'M12 8v4M12 16h.01' }],
  lightbulb: [
    { d: 'M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5' },
    { d: 'M9 18h6M10 22h4' },
  ],
  star: [{ d: 'M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z' }],
  share: [
    { circle: [18, 5, 3] },
    { circle: [6, 12, 3] },
    { circle: [18, 19, 3] },
    { d: 'M8.59 13.51l6.83 3.98M15.41 6.51l-6.82 3.98' },
  ],
  info: [{ circle: [12, 12, 10] }, { d: 'M12 16v-4M12 8h.01' }],
  help: [{ circle: [12, 12, 10] }, { d: 'M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3M12 17h.01' }],
  check: [{ d: 'M20 6 9 17l-5-5' }],
  'file-text': [
    { d: 'M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z' },
    { d: 'M14 2v6h6M16 13H8M16 17H8M10 9H8' },
  ],
  layers: [
    { d: 'M12 2 2 7l10 5 10-5z' },
    { d: 'm2 17 10 5 10-5M2 12l10 5 10-5' },
  ],
  'pie-chart': [
    { circle: [12, 12, 10] },
    { d: 'M12 6v6l4 2' },
  ],
  download: [{ d: 'M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3' }],
  // Bifurcation : deux suites qui se séparent après un tronc commun (المتشابهات).
  split: [{ d: 'M16 3h5v5M8 3H3v5M12 22v-8.3a4 4 0 0 0-1.172-2.872L3 3M15 9l6-6' }],
  // Horloge avec flèche de retour : revenir sur ses fautes au bon moment (أخطاؤك).
  history: [{ d: 'M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8M3 3v5h5M12 7v5l4 2' }],
  // Flamme (série de jours) : à utiliser avec fill pour une icône pleine.
  flame: [{ d: 'M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.07-2.14-.22-4.05 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.15.43-2.29 1-3a2.5 2.5 0 0 0 2.5 2.5z' }],
  // Liste cochée : lancer un quiz.
  'list-checks': [{ d: 'm3 17 2 2 4-4M3 7l2 2 4-4M13 6h8M13 12h8M13 18h8' }],
  bell: [{ d: 'M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9M10.3 21a2 2 0 0 0 3.4 0' }],
  trash: [{ d: 'M3 6h18M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6M10 11v6M14 11v6' }],
};

// fill : remplissage facultatif (ex. étoile pleine) ; par défaut, icône en trait.
const Icon = ({ name, size = 22, color = '#2d5a3e', strokeWidth = 1.8, fill = 'none' }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill={fill}>
    {(ICONS[name] || []).map((el, i) => {
      const common = {
        stroke: color,
        strokeWidth,
        strokeLinecap: 'round',
        strokeLinejoin: 'round',
      };
      if (el.circle) {
        const [cx, cy, r] = el.circle;
        return <Circle key={i} {...common} cx={cx} cy={cy} r={r} />;
      }
      if (el.rect) {
        const [x, y, w, h, rx] = el.rect;
        return <Rect key={i} {...common} x={x} y={y} width={w} height={h} rx={rx} />;
      }
      return <Path key={i} {...common} d={el.d} />;
    })}
  </Svg>
);

export default Icon;
