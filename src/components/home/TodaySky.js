import React, { memo } from 'react';
import { View, StyleSheet } from 'react-native';
import Svg, { Defs, LinearGradient, RadialGradient, Stop, Rect, Circle, Path, G } from 'react-native-svg';

// Fond de « مراجعة اليوم » : ciel selon l'heure + silhouette de mosquée, dessiné ici
// (aucune image, aucun droit). Le côté droit est assombri pour que le texte reste lisible.
const W = 358;
const H = 214;
const BASE = H - 58; // ligne du sol, juste au-dessus de la barre du bas

const SKIES = {
  fajr: { stops: ['#10223A', '#3A5D6B', '#D9A86A'], sil: '#0B1822', stars: 0.5, glow: '#F3C27A' },
  day: { stops: ['#2E6E4C', '#5FA27C', '#B9DEC4'], sil: '#123D27', sun: true },
  maghrib: { stops: ['#22213F', '#8C4660', '#EE9B57'], sil: '#140D1B', glow: '#FFC37A' },
  night: { stops: ['#06170F', '#0E3322', '#1F5A3B'], sil: '#031009', stars: 1, moon: true },
};

// Moment de la journée d'après l'heure locale (approximatif, sans horaires de prière).
export const skyKind = (date = new Date()) => {
  const h = date.getHours();
  if (h >= 4 && h < 7) return 'fajr';
  if (h >= 7 && h < 17) return 'day';
  if (h >= 17 && h < 20) return 'maghrib';
  return 'night';
};

// Positions fixes (générateur pseudo-aléatoire à graine) : le ciel ne « saute » pas.
const seeded = (seed) => () => {
  seed = (seed * 16807) % 2147483647;
  return seed / 2147483647;
};
const rnd = seeded(7);
const STARS = Array.from({ length: 45 }, () => ({
  x: 5 + rnd() * 345,
  y: 4 + rnd() * 106,
  r: [0.6, 0.8, 1, 1.3][Math.floor(rnd() * 4)],
  o: [0.4, 0.6, 0.9][Math.floor(rnd() * 3)],
}));
const rndCity = seeded(3);
const CITY = [];
for (let x = 0; x < W;) {
  const w = 14 + Math.floor(rndCity() * 17);
  CITY.push({ x, w, h: 8 + Math.floor(rndCity() * 15) });
  x += w;
}

const CX = 88;
const MINARETS = [[CX - 80, BASE - 118, 7], [CX + 80, BASE - 118, 7], [CX - 68, BASE - 92, 5], [CX + 68, BASE - 92, 5]];

const Mosque = ({ color }) => (
  <>
    <G fill={color} opacity={0.45}>
      {CITY.map(b => <Rect key={b.x} x={b.x} y={BASE - b.h} width={b.w} height={b.h + 60} />)}
    </G>
    <G fill={color}>
      <Rect x={CX - 62} y={BASE - 34} width={124} height={40} />
      <Path d={`M${CX - 40},${BASE - 34} C${CX - 42},${BASE - 78} ${CX + 42},${BASE - 78} ${CX + 40},${BASE - 34}Z`} />
      <Rect x={CX - 1.2} y={BASE - 86} width={2.4} height={12} />
      <Circle cx={CX} cy={BASE - 88} r={2.6} />
      {[-52, 52].map(dx => (
        <G key={dx}>
          <Path d={`M${CX + dx - 14},${BASE - 34} C${CX + dx - 15},${BASE - 54} ${CX + dx + 15},${BASE - 54} ${CX + dx + 14},${BASE - 34}Z`} />
          <Rect x={CX + dx - 0.8} y={BASE - 58} width={1.6} height={7} />
        </G>
      ))}
      {MINARETS.map(([mx, top, w]) => (
        <G key={mx}>
          <Rect x={mx - w / 2} y={top + 10} width={w} height={BASE - top} />
          <Rect x={mx - w / 2 - 2} y={top + 28} width={w + 4} height={3} />
          <Path d={`M${mx - w / 2},${top + 10} L${mx},${top - 4} L${mx + w / 2},${top + 10}Z`} />
        </G>
      ))}
      <Rect x={0} y={BASE} width={W} height={H - BASE} />
    </G>
  </>
);

// compact : carte basse (rien à réviser) → on garde le milieu du dessin (coupole, minarets).
const TodaySky = ({ kind = 'night', compact = false }) => {
  const s = SKIES[kind] || SKIES.night;
  return (
    // Svg en 100 % dans une vue plein cadre : sans largeur/hauteur explicites, il garde
    // la taille du viewBox et laisse une bande non peinte à droite et en bas.
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
    <Svg width="100%" height="100%" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio={compact ? 'xMidYMid slice' : 'xMidYMax slice'}>
      <Defs>
        <LinearGradient id="tsSky" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor={s.stops[0]} />
          <Stop offset="0.55" stopColor={s.stops[1]} />
          <Stop offset="1" stopColor={s.stops[2]} />
        </LinearGradient>
        <LinearGradient id="tsVeil" x1="1" y1="0" x2="0" y2="0">
          <Stop offset="0" stopColor="#000" stopOpacity={0.42} />
          <Stop offset="0.55" stopColor="#000" stopOpacity={0} />
        </LinearGradient>
        {s.glow ? (
          <RadialGradient id="tsGlow" cx="0.3" cy="1" r="0.7">
            <Stop offset="0" stopColor={s.glow} stopOpacity={0.55} />
            <Stop offset="1" stopColor={s.glow} stopOpacity={0} />
          </RadialGradient>
        ) : null}
      </Defs>
      <Rect width={W} height={H} fill="url(#tsSky)" />
      {s.glow ? <Rect width={W} height={H} fill="url(#tsGlow)" /> : null}
      {s.stars ? STARS.map((st, i) => (
        <Circle key={i} cx={st.x} cy={st.y} r={st.r} fill="#FFF8E0" opacity={st.o * s.stars} />
      )) : null}
      {s.moon ? <Path d="M190,16 A20,20 0 1 0 190,56 A15,17 0 1 1 190,16Z" fill="#F1D98A" /> : null}
      {s.sun ? <Circle cx={60} cy={40} r={16} fill="#FFF3C4" opacity={0.9} /> : null}
      <Mosque color={s.sil} />
      <Rect width={W} height={H} fill="url(#tsVeil)" />
    </Svg>
    </View>
  );
};

export default memo(TodaySky);
