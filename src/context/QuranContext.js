// src/context/QuranContext.js
import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { getActiveTestRiwaya, setActiveTestRiwaya, loadRiwayaData } from '../utils/riwayaManager';
import { buildQuranData } from '../data/quranData';
import { RIWAYAT } from '../data/riwayat';
import { showMessage } from '../utils/notify';
import { recordError } from '../utils/errorReporting';
import { stripHarakat } from '../utils/arabicText';

export const QuranContext = createContext(null);

// Normalise les champs des différentes sources JSON.
// Hizb : dans les fichiers, le dernier verset de certains hizbs n'a pas de numéro
// (ex. Qaloon : Maryam 99, At-Tariq 17). Avant, ces versets tombaient dans le hizb 1.
// Les versets étant dans l'ordre du mushaf, un verset sans hizb appartient
// au même hizb que le verset qui le précède.
export const normalizeRawData = (data) => {
  let previousHizb = 1;
  return data.map(item => {
    const hizb = item.hizb ?? previousHizb;
    previousHizb = hizb;
    return {
      ...item,
      sura_no:      item.sura_no      ?? item.sora      ?? 1,
      // Sans harakat : la police d'interface les affiche mal (voir arabicText.js).
      sura_name_ar: stripHarakat(item.sura_name_ar ?? item.sora_name_ar ?? ''),
      sura_name_en: item.sura_name_en ?? item.sora_name_en ?? '',
      aya_no:       item.aya_no       ?? 1,
      aya_text:     item.aya_text     ?? '',
      page:         item.page         ?? 1,
      jozz:         item.jozz         ?? 1,
      hizb,
      line_start:   item.line_start   ?? 1,
      line_end:     item.line_end     ?? 1,
    };
  });
};

const loadQaloon = () => normalizeRawData(require('../data/qaloonQuran.json'));

export const QuranProvider = ({ children }) => {
  const [rawData, setRawData]           = useState(null);
  const [quranData, setQuranData]       = useState(null);
  const [activeRiwaya, setActiveRiwaya] = useState('qaloon');
  const [loading, setLoading]           = useState(true);

  const loadRiwaya = useCallback(async () => {
    setLoading(true);
    let riwayaId = 'qaloon';
    let normalized;
    try {
      riwayaId = await getActiveTestRiwaya();
      normalized = normalizeRawData(await loadRiwayaData(riwayaId));
    } catch (e) {
      // La riwaya choisie est absente ou corrompue (le fichier corrompu est
      // supprimé par loadRiwayaData). On revient à Qaloon, on l'enregistre
      // pour que l'écran des tests affiche la bonne riwaya, et on prévient.
      recordError(e, { source: 'loadRiwaya', riwayaId });
      if (riwayaId !== 'qaloon') {
        const name = RIWAYAT[riwayaId]?.nameAr ?? riwayaId;
        showMessage(`تعذّر تحميل رواية ${name}، تم الرجوع إلى رواية قالون. يرجى إعادة تحميلها من الإعدادات.`, { long: true });
        try {
          await setActiveTestRiwaya('qaloon');
        } catch {}
      }
      riwayaId = 'qaloon';
      normalized = loadQaloon();
    }

    try {
      setActiveRiwaya(riwayaId);
      setRawData(normalized);
      setQuranData(buildQuranData(normalized));
    } catch (e) {
      recordError(e, { source: 'buildQuranData', riwayaId });
      const fallback = loadQaloon();
      setActiveRiwaya('qaloon');
      setRawData(fallback);
      setQuranData(buildQuranData(fallback));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadRiwaya();
  }, [loadRiwaya]);

  return (
    <QuranContext.Provider value={{ rawData, quranData, activeRiwaya, loading, reloadRiwaya: loadRiwaya }}>
      {children}
    </QuranContext.Provider>
  );
};

export const useQuran = () => useContext(QuranContext);
