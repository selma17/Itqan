import React from 'react';
import { View, TouchableOpacity, StyleSheet } from 'react-native';
import { Text } from './AppText';
import colors from '../../styles/homeColors';
import fonts from '../../styles/typography';
import { wp, fp } from '../../utils/responsive';

// Puces vertes supprimables. items : [{ key, label }]
const ChipList = ({ items, onRemove }) => {
  if (items.length === 0) return null;
  return (
    <View style={styles.container}>
      {items.map((item) => (
        <View key={item.key} style={styles.chip}>
          <TouchableOpacity style={styles.remove} onPress={() => onRemove(item.key)} hitSlop={6}>
            <Text style={styles.removeText}>✕</Text>
          </TouchableOpacity>
          <Text style={styles.text}>{item.label}</Text>
        </View>
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flexDirection: 'row-reverse', flexWrap: 'wrap', gap: wp(6), marginBottom: wp(8) },
  chip: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: wp(6),
    backgroundColor: colors.primary,
    borderRadius: wp(14),
    paddingVertical: wp(4),
    paddingHorizontal: wp(10),
  },
  text: { fontFamily: fonts.uiMedium, fontSize: fp(12), color: colors.textLight },
  remove: {
    width: wp(16),
    height: wp(16),
    borderRadius: wp(8),
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  removeText: { fontSize: fp(8), color: colors.textLight },
});

export default ChipList;
