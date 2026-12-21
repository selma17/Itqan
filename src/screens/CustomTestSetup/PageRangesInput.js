import React from 'react';
import { View, TouchableOpacity } from 'react-native';
import { Text, TextInput } from '../../components/shared/AppText';
import colors from '../../styles/homeColors';
import styles from './styles';

const RangeField = ({ label, value, placeholder, onChange }) => (
  <View style={styles.inputGroup}>
    <Text style={styles.inputLabel}>{label}</Text>
    <TextInput
      style={styles.input}
      keyboardType="number-pad"
      maxLength={3}
      value={value}
      onChangeText={onChange}
      placeholder={placeholder}
      placeholderTextColor={colors.textSecondary}
    />
  </View>
);

// Liste de plages de pages (de / à) avec ajout et suppression.
const PageRangesInput = ({ ranges, onChange, onAdd, onRemove }) => (
  <>
    {ranges.map((range, index) => (
      <View key={index} style={styles.rangeRow}>
        <View style={styles.rangeInputs}>
          <RangeField
            label="من"
            value={range.from}
            placeholder="1"
            onChange={(value) => onChange(index, 'from', value)}
          />
          <RangeField
            label="إلى"
            value={range.to}
            placeholder="604"
            onChange={(value) => onChange(index, 'to', value)}
          />
        </View>
        {ranges.length > 1 && (
          <TouchableOpacity style={styles.removeButton} onPress={() => onRemove(index)} hitSlop={6}>
            <Text style={styles.removeButtonText}>✕</Text>
          </TouchableOpacity>
        )}
      </View>
    ))}
    <TouchableOpacity style={styles.addButton} onPress={onAdd} activeOpacity={0.7}>
      <Text style={styles.addButtonText}>+ إضافة نطاق</Text>
    </TouchableOpacity>
  </>
);

export default PageRangesInput;
