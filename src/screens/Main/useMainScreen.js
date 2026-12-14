import { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { Linking, Share } from 'react-native';
import * as Clipboard from 'expo-clipboard';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Application from 'expo-application';
import duaaData from '../../data/duaa.json';
import { showMessage } from '../../utils/notify';

// Version lue depuis l'app installée (versionName Android) : plus besoin de la changer à la main.
export const APP_VERSION = Application.nativeApplicationVersion || '';

const VERSION_URL = 'https://raw.githubusercontent.com/selma17/quran-data/main/version.json';
const BUG_URL = 'https://forms.gle/SFbAtd3WfLc2gCJDA';
const UPDATE_URL = 'https://forms.gle/R7pZgFxbzTXsUaSY8';
const STORE_URL = 'https://play.google.com/store/apps/details?id=com.selma.itqan';
// Adresse de contact du bouton « راسلنا » : à renseigner.
const CONTACT_EMAIL = '';
const SNOOZE_KEY = 'update_snooze_until';
const ONE_DAY = 24 * 60 * 60 * 1000;

// Compare deux versions « x.y.z » : > 0 si a est plus récente que b.
const compareVersions = (a, b) => {
  const pa = String(a).split('.').map(n => parseInt(n, 10) || 0);
  const pb = String(b).split('.').map(n => parseInt(n, 10) || 0);
  for (let i = 0; i < Math.max(pa.length, pb.length); i++) {
    const diff = (pa[i] || 0) - (pb[i] || 0);
    if (diff !== 0) return diff;
  }
  return 0;
};

const openURL = async (url) => {
  try {
    if (await Linking.canOpenURL(url)) await Linking.openURL(url);
  } catch {}
};

const useMainScreen = (navigation) => {
  const [aboutVisible, setAboutVisible] = useState(false);
  const [updateVisible, setUpdateVisible] = useState(false);
  const [updateInfo, setUpdateInfo] = useState(null);

  // Dua du jour, puis tirage aléatoire (différent du courant) via « دعاء آخر ».
  const [duaaIndex, setDuaaIndex] = useState(
    () => Math.floor(Date.now() / ONE_DAY) % duaaData.length
  );
  const duaa = useMemo(() => duaaData[duaaIndex], [duaaIndex]);

  const nextDuaa = useCallback(() => {
    setDuaaIndex((current) => {
      if (duaaData.length < 2) return current;
      let next = current;
      while (next === current) next = Math.floor(Math.random() * duaaData.length);
      return next;
    });
  }, []);

  const duaaMessage = `${duaa.text}
— ${duaa.source}`;

  const [duaaCopied, setDuaaCopied] = useState(false);
  const copiedTimer = useRef(null);
  useEffect(() => () => clearTimeout(copiedTimer.current), []);

  const copyDuaa = () => {
    Clipboard.setStringAsync(duaaMessage).catch(() => {});
    setDuaaCopied(true);
    clearTimeout(copiedTimer.current);
    copiedTimer.current = setTimeout(() => setDuaaCopied(false), 1500);
  };

  const shareDuaa = async () => {
    try {
      await Share.share({ message: duaaMessage, title: 'دعاء اليوم' });
    } catch {}
  };

  useEffect(() => {
    const checkForUpdate = async () => {
      try {
        const snoozeUntil = await AsyncStorage.getItem(SNOOZE_KEY);
        if (snoozeUntil && Date.now() < parseInt(snoozeUntil, 10)) return;

        const res = await fetch(VERSION_URL);
        if (!res.ok) return;
        const data = await res.json();
        // Fenêtre seulement si version.json annonce une version valide et plus récente
        // (avant : un champ absent ou une version plus ancienne affichait une alerte vide).
        if (APP_VERSION && typeof data?.version === 'string' && compareVersions(data.version, APP_VERSION) > 0) {
          setUpdateInfo(data);
          setUpdateVisible(true);
        }
      } catch (e) {
        console.warn('checkForUpdate error:', e);
      }
    };
    checkForUpdate();
  }, []);

  const snoozeUpdate = async () => {
    setUpdateVisible(false);
    try {
      await AsyncStorage.setItem(SNOOZE_KEY, String(Date.now() + ONE_DAY));
    } catch {}
  };

  const confirmUpdate = async () => {
    setUpdateVisible(false);
    await openURL(updateInfo?.url || STORE_URL);
  };

  // Actions des boutons de la fenêtre « عن إتقان » : elles ouvrent une app externe, la fenêtre reste ouverte.
  const aboutActions = {
    share: async () => {
      try {
        await Share.share({ message: `شارك التطبيق
${STORE_URL}`, title: 'إتقان - Itqan' });
      } catch {}
    },
    rate: () => openURL(STORE_URL),
    mail: () => (CONTACT_EMAIL ? openURL(`mailto:${CONTACT_EMAIL}`) : showMessage('قريباً')),
    bug: () => openURL(BUG_URL),
    idea: () => openURL(UPDATE_URL),
  };

  const onTabPress = (tab) => {
    if (tab === 'quran') navigation.navigate('QuranReading');
    else if (tab === 'settings') navigation.navigate('Settings');
  };

  const openTests = () => navigation.navigate('Tests');
  const notifySoon = () => showMessage('قريباً');

  return {
    duaa,
    nextDuaa,
    duaaCopied,
    copyDuaa,
    shareDuaa,
    openAbout: () => setAboutVisible(true),
    aboutActions,
    aboutVisible,
    closeAbout: () => setAboutVisible(false),
    updateVisible,
    updateInfo,
    snoozeUpdate,
    confirmUpdate,
    onTabPress,
    openTests,
    notifySoon,
  };
};

export default useMainScreen;
