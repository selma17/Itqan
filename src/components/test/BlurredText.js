import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

const COPIES = 40;
const RADIUS = 0.2; // rayon du flou, relatif à la taille de police
const GOLDEN_ANGLE = 2.399963;

// Décalages répartis uniformément dans un disque (spirale de Fibonacci) : un flou lisse, sans « fantômes ».
const OFFSETS = Array.from({ length: COPIES }, (_, i) => {
  const r = RADIUS * Math.sqrt((i + 0.5) / COPIES);
  const angle = i * GOLDEN_ANGLE;
  return { x: Math.cos(angle) * r, y: Math.sin(angle) * r };
});

// Flou obtenu en superposant des copies très translucides du texte, légèrement décalées.
// (Le textShadow d'un texte transparent n'est pas rendu sur Android.)
const BlurredText = ({ children, style, fontSize }) => (
  <View>
    {OFFSETS.map((o, i) => (
      <Text
        key={i}
        style={[
          style,
          styles.copy,
          i === 0 ? null : styles.absolute,
          i === 0 ? null : { transform: [{ translateX: o.x * fontSize }, { translateY: o.y * fontSize }] },
        ]}
        accessible={i === 0}
        importantForAccessibility={i === 0 ? 'auto' : 'no-hide-descendants'}
      >
        {children}
      </Text>
    ))}
  </View>
);

const styles = StyleSheet.create({
  copy: { opacity: 0.06 },
  absolute: { position: 'absolute', left: 0, right: 0, top: 0 },
});

export default BlurredText;
