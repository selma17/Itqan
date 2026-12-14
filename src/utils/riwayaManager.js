// src/utils/riwayaManager.js
import * as FileSystem from 'expo-file-system/legacy';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { RIWAYAT } from '../data/riwayat';

const STORAGE_KEY_TEST    = 'riwaya_test';
const STORAGE_KEY_MUSHAF  = 'riwaya_mushaf';

// ── Chemin local d'un JSON téléchargé ─────────────────────────────
const getLocalPath = (riwayaId) =>
  FileSystem.documentDirectory + `${riwayaId}Quran.json`;

const getTempPath = (riwayaId) =>
  FileSystem.documentDirectory + `${riwayaId}Quran.download.json`;

// Une riwaya complète compte plus de 6000 versets (6214 en Qaloon, 6236 en Hafs).
const MIN_VERSES = 6000;

// ── Valider le contenu d'un JSON de riwaya ────────────────────────
// Lève une erreur si le fichier est tronqué, vide ou n'a pas la bonne forme.
export const validateRiwayaData = (data) => {
  if (!Array.isArray(data) || data.length < MIN_VERSES) {
    throw new Error('fichier de riwaya incomplet');
  }
  const sample = [data[0], data[Math.floor(data.length / 2)], data[data.length - 1]];
  const ok = sample.every(v =>
    v && typeof v.aya_text === 'string' && (v.sura_no ?? v.sora) != null && v.aya_no != null
  );
  if (!ok) throw new Error('fichier de riwaya invalide');
  return data;
};

const readAndValidate = async (path) => {
  const content = await FileSystem.readAsStringAsync(path);
  return validateRiwayaData(JSON.parse(content));
};

const safeDelete = async (path) => {
  try {
    await FileSystem.deleteAsync(path, { idempotent: true });
  } catch {}
};

// ── Vérifier si une riwaya est disponible localement ──────────────
export const isRiwayaDownloaded = async (riwayaId) => {
  if (riwayaId === 'qaloon') return true; // toujours bundlé
  const path = getLocalPath(riwayaId);
  const info = await FileSystem.getInfoAsync(path);
  return info.exists;
};

// ── Télécharger une riwaya ─────────────────────────────────────────
// onProgress(fraction) — fraction entre 0 et 1
export const downloadRiwaya = async (riwayaId, onProgress) => {
  const riwaya = RIWAYAT[riwayaId];
  if (!riwaya || riwaya.bundled) return { success: true };

  const localPath = getLocalPath(riwayaId);
  const tempPath = getTempPath(riwayaId);
  await safeDelete(tempPath);

  // Téléchargement dans un fichier temporaire : le fichier final n'existe
  // que si le téléchargement est complet et valide. Avant, un téléchargement
  // coupé laissait un fichier tronqué considéré comme « téléchargé ».
  const downloadResumable = FileSystem.createDownloadResumable(
    riwaya.downloadUrl,
    tempPath,
    { headers: { 'Accept': 'application/octet-stream' } },
    ({ totalBytesWritten, totalBytesExpectedToWrite }) => {
      if (onProgress && totalBytesExpectedToWrite > 0) {
        onProgress(totalBytesWritten / totalBytesExpectedToWrite);
      }
    }
  );

  try {
    const result = await downloadResumable.downloadAsync();
    if (!result || result.status !== 200) {
      await safeDelete(tempPath);
      return { success: false, error: 'statut inattendu' };
    }
    await readAndValidate(tempPath);
    await safeDelete(localPath);
    await FileSystem.moveAsync({ from: tempPath, to: localPath });
    return { success: true, path: localPath };
  } catch (e) {
    console.warn('Download error:', e);
    await safeDelete(tempPath);
    return { success: false, error: e?.message };
  }
};

// ── Supprimer une riwaya téléchargée ──────────────────────────────
export const deleteRiwaya = async (riwayaId) => {
  if (riwayaId === 'qaloon') return; // ne jamais supprimer qaloon
  const path = getLocalPath(riwayaId);
  const info = await FileSystem.getInfoAsync(path);
  if (info.exists) await FileSystem.deleteAsync(path);
};

// ── Charger les données d'une riwaya ──────────────────────────────
export const loadRiwayaData = async (riwayaId) => {
  if (riwayaId === 'qaloon') {
    return require('../data/qaloonQuran.json');
  }
  const path = getLocalPath(riwayaId);
  const info = await FileSystem.getInfoAsync(path);
  if (!info.exists) throw new Error(`Riwaya ${riwayaId} non téléchargée`);
  try {
    return await readAndValidate(path);
  } catch (e) {
    // Fichier corrompu : on le supprime pour que la riwaya apparaisse
    // comme « à télécharger » au lieu de rester cassée.
    await safeDelete(path);
    throw e;
  }
};

// ── Taille d'un fichier téléchargé (en MB) ────────────────────────
export const getRiwayaFileSize = async (riwayaId) => {
  if (riwayaId === 'qaloon') return null;
  const path = getLocalPath(riwayaId);
  const info = await FileSystem.getInfoAsync(path, { size: true });
  if (!info.exists) return null;
  return (info.size / (1024 * 1024)).toFixed(1); // MB
};

// ── Persistance AsyncStorage ───────────────────────────────────────
export const getActiveTestRiwaya = async () => {
  try {
    const val = await AsyncStorage.getItem(STORAGE_KEY_TEST);
    return RIWAYAT[val] ? val : 'qaloon'; // défaut : qaloon
  } catch {
    return 'qaloon';
  }
};

export const setActiveTestRiwaya = async (riwayaId) => {
  await AsyncStorage.setItem(STORAGE_KEY_TEST, riwayaId);
};

export const getActiveMushafRiwaya = async () => {
  try {
    const val = await AsyncStorage.getItem(STORAGE_KEY_MUSHAF);
    return RIWAYAT[val] ? val : 'hafs'; // défaut : hafs
  } catch {
    return 'hafs';
  }
};

export const setActiveMushafRiwaya = async (riwayaId) => {
  await AsyncStorage.setItem(STORAGE_KEY_MUSHAF, riwayaId);
};