import React from 'react';
import { View, Image, StyleSheet } from 'react-native';
import colors from '../../styles/homeColors';

const LOGO = require('../../../assets/noBgIcon.png');

// Le disque vert du logo occupe ~0.38 de l'image, centré en (0.506, 0.45).
const LOGO_SCALE = 2.4;
const CENTER_X = 0.506;
const CENTER_Y = 0.45;

// Losange vert (carré arrondi pivoté) contenant le logo de l'app.
const LogoDiamond = ({ size = 40 }) => {
  const imgSize = size * LOGO_SCALE;
  const margin = (size * Math.SQRT2 - size) / 2;

  return (
    <View
      style={[
        styles.diamond,
        { width: size, height: size, borderRadius: size * 0.22, margin },
      ]}
    >
      <View style={[styles.counterRotate, { width: size, height: size }]}>
        <Image
          source={LOGO}
          resizeMode="contain"
          style={{
            position: 'absolute',
            width: imgSize,
            height: imgSize,
            left: size / 2 - imgSize * CENTER_X,
            top: size / 2 - imgSize * CENTER_Y,
          }}
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  diamond: {
    backgroundColor: colors.primary,
    borderWidth: 1.5,
    borderColor: colors.secondary,
    overflow: 'hidden',
    transform: [{ rotate: '45deg' }],
  },
  counterRotate: {
    transform: [{ rotate: '-45deg' }],
  },
});

export default LogoDiamond;
