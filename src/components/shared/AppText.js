import React, { forwardRef } from 'react';
import { Text as RNText, TextInput as RNTextInput } from 'react-native';

// Agrandissement maximal accepté depuis la taille de police du système : au-delà, les
// textes débordaient (cartes coupées, boutons tronqués). Un composant peut le changer
// avec sa propre prop maxFontSizeMultiplier (ou allowFontScaling={false}).
// React 19 n'applique plus Text.defaultProps : tout le code importe Text et TextInput
// d'ici (voir scripts/tools/use_app_text.py).
export const FONT_SCALE_MAX = 1.2;

export const Text = forwardRef((props, ref) => (
  <RNText maxFontSizeMultiplier={FONT_SCALE_MAX} {...props} ref={ref} />
));
Text.displayName = 'AppText';

export const TextInput = forwardRef((props, ref) => (
  <RNTextInput maxFontSizeMultiplier={FONT_SCALE_MAX} {...props} ref={ref} />
));
TextInput.displayName = 'AppTextInput';
