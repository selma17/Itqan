// R8 en mode « optimize » pour les builds de release.
// Le modèle Expo utilise proguard-android.txt, qui contient -dontoptimize :
// Google Play compterait alors 0 % d'optimisation (minimum demandé : 25 %).
const { withAppBuildGradle } = require('expo/config-plugins');

module.exports = (config) =>
  withAppBuildGradle(config, (cfg) => {
    cfg.modResults.contents = cfg.modResults.contents.replace(
      'getDefaultProguardFile("proguard-android.txt")',
      'getDefaultProguardFile("proguard-android-optimize.txt")'
    );
    return cfg;
  });
