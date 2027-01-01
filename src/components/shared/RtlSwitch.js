import React from 'react';
import { Switch } from 'react-native';
import colors from '../../styles/homeColors';

// Interrupteur de l'app. Sens RTL : le cercle passe à gauche quand l'option est activée.
const RtlSwitch = ({ value, onValueChange, label }) => (
  <Switch
    value={value}
    onValueChange={onValueChange}
    trackColor={{ false: colors.borderLight, true: colors.primary }}
    thumbColor={value ? colors.goldButton : colors.bgWhite}
    style={{ transform: [{ scaleX: -1 }] }}
    accessibilityLabel={label}
  />
);

export default RtlSwitch;
