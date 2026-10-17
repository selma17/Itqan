import React from 'react';
import { View, Image, StyleSheet } from 'react-native';

const LOGO = require('../../../assets/noBgIcon.png');

// Le disque vert du logo occupe ~0.385 de l'image, centré en (0.505, 0.451).
const LOGO_SCALE = 2.6;
const CENTER_X = 0.505;
const CENTER_Y = 0.451;

// Logo de l'app : le disque vert seul, rond, sans cadre ni rotation.
const LogoMark = ({ size = 80 }) => {
  const imgSize = size * LOGO_SCALE;

  return (
    <View style={[styles.circle, { width: size, height: size, borderRadius: size / 2 }]}>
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
  );
};

const styles = StyleSheet.create({
  circle: { overflow: 'hidden' },
});

export default LogoMark;
