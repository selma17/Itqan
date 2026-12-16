import React from 'react';
import { View, StyleSheet } from 'react-native';
import colors from '../../styles/homeColors';
import { wp } from '../../utils/responsive';
import { reviewSteps } from '../../utils/spacedRepetition';

// Échelle de révision : une barre dorée par révision réussie (nombre selon la وتيرة).
const ReviewLadder = ({ step, mastered }) => (
  <View style={styles.row}>
    {Array.from({ length: reviewSteps() }, (_, i) => (
      <View key={i} style={[styles.bar, (mastered || i < step) && styles.on]} />
    ))}
  </View>
);

const styles = StyleSheet.create({
  row: { flex: 1, flexDirection: 'row-reverse', gap: wp(4) },
  bar: { flex: 1, height: wp(6), borderRadius: wp(3), backgroundColor: '#EFE8D2' },
  on: { backgroundColor: colors.secondary },
});

export default ReviewLadder;
