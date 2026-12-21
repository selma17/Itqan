// Mises à jour via Google Play (In-App Updates).
// Google Play dit lui-même si une version plus récente est disponible pour CET utilisateur
// (il respecte le déploiement progressif) : plus besoin d'attendre la mise à jour de version.json.
import { Platform, Linking } from 'react-native';

const PACKAGE = 'com.selma.itqan';
export const STORE_URL = `https://play.google.com/store/apps/details?id=${PACKAGE}`;

let PlayUpdates = null;
if (Platform.OS === 'android') {
  try {
    PlayUpdates = require('expo-in-app-updates');
  } catch {
    PlayUpdates = null; // module natif absent (Expo Go, ancien build de dev)
  }
}

// { available, versionCode } ou null si Google Play n'a pas pu répondre
// (app installée hors Play Store, pas de services Google, build de dev…).
export const checkPlayUpdate = async () => {
  if (!PlayUpdates || __DEV__) return null;
  try {
    const res = await PlayUpdates.checkForUpdate();
    return { available: !!res?.updateAvailable, versionCode: res?.storeVersion ?? null };
  } catch {
    return null;
  }
};

// Ouvre l'écran de mise à jour Google Play (téléchargement + installation sans quitter l'app).
// false si ce n'est pas possible : on ouvrira alors la fiche Play Store.
export const startPlayUpdate = async () => {
  if (!PlayUpdates) return false;
  try {
    return !!(await PlayUpdates.startUpdate(true));
  } catch {
    return false;
  }
};

// Ouvre la fiche de l'app dans l'application Play Store, sinon dans le navigateur.
export const openStorePage = async (url = STORE_URL) => {
  try {
    await Linking.openURL(`market://details?id=${PACKAGE}`);
  } catch {
    try {
      await Linking.openURL(url);
    } catch {}
  }
};
