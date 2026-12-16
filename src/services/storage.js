import AsyncStorage from '@react-native-async-storage/async-storage';

// Toutes les clés AsyncStorage de l'app au même endroit.
export const STORAGE_KEYS = {
  VERSE_FONT_STEP: 'verse_font_step',
  LAST_TEST_PARAMS: 'lastTestParams',
  UPDATE_SNOOZE_UNTIL: 'update_snooze_until',
  BOOKMARKS: '@itqan_mushaf_bookmarks',
  // 'false' : ne pas ouvrir le panneau « ما نوع الخطأ؟ » pendant les tests.
  ASK_FAULT_TYPE: 'ask_fault_type',
  // وتيرة المراجعة : 'fast' | 'normal' | 'strong' (voir utils/spacedRepetition).
  REVIEW_PACE: 'review_pace',
  // نطاق حفظي : ahzab mémorisés, [1..60], communs à toutes les riwayat.
  MEMORIZED_HIZBS: '@itqan_memorized_hizbs',
};

export const getItem = (key) => AsyncStorage.getItem(key);
export const setItem = (key, value) => AsyncStorage.setItem(key, String(value));

export const getJSON = async (key) => {
  try {
    const raw = await AsyncStorage.getItem(key);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null; // valeur corrompue : on repart de zéro plutôt que de planter
  }
};

export const setJSON = (key, value) => AsyncStorage.setItem(key, JSON.stringify(value));
