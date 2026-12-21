import { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { Linking, Share, AppState } from 'react-native';
import * as Clipboard from 'expo-clipboard';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Application from 'expo-application';
import duaaData from '../../data/duaa.json';
import { showMessage } from '../../utils/notify';
import { checkPlayUpdate, startPlayUpdate, openStorePage, STORE_URL } from '../../utils/appUpdate';

// Version lue depuis l'app installée (versionName Android) : plus besoin de la changer à la main.
export const APP_VERSION = Application.nativeApplicationVersion || '';

const VERSION_URL = 'https://raw.githubusercontent.com/selma17/quran-data/main/version.json';
const BUG_URL = 'https://forms.gle/SFbAtd3WfLc2gCJDA';
const UPDATE_URL = 'https://forms.gle/R7pZgFxbzTXsUaSY8';
// Adresse de contact du bouton « راسلنا » : à renseigner.
const CONTACT_EMAIL = '';
// { until, version } : « لاحقاً » ne vaut que pour la version proposée, une nouvelle version s'affiche tout de suite.
const SNOOZE_KEY = 'update_snooze';
const ONE_DAY = 24 * 60 * 60 * 1000;
// Nouvelle vérification au retour dans l'app, au plus toutes les 6 h.
const CHECK_INTERVAL = 6 * 60 * 60 * 1000;
const GENERIC_UPDATE_TEXT = 'نسخة جديدة من إتقان متوفرة على Google Play. حدّث التطبيق للاستفادة من آخر الميزات والتحسينات.';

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

  const lastCheck = useRef(0);

  useEffect(() => {
    const checkForUpdate = async () => {
      if (Date.now() - lastCheck.current < CHECK_INTERVAL) return;
      lastCheck.current = Date.now();
      try {
        const [play, remote] = await Promise.all([
          checkPlayUpdate(),
          fetch(`${VERSION_URL}?t=${Date.now()}`)
            .then(res => (res.ok ? res.json() : null))
            .catch(() => null),
        ]);
        // Hors ligne : on réessaiera au prochain retour dans l'app.
        if (!play && !remote) {
          lastCheck.current = 0;
          return;
        }
        const remoteNewer = !!APP_VERSION && typeof remote?.version === 'string'
          && compareVersions(remote.version, APP_VERSION) > 0;

        // Google Play fait foi quand il répond ; sinon (app hors Play Store…) on se rabat sur version.json.
        const available = play ? play.available : remoteNewer;
        if (!available) return;

        const version = play ? `play-${play.versionCode}` : remote.version;
        const snooze = JSON.parse((await AsyncStorage.getItem(SNOOZE_KEY)) || 'null');
        if (snooze?.version === version && Date.now() < snooze.until) return;

        setUpdateInfo({
          version: remoteNewer ? remote.version : null,
          description: remoteNewer && remote.description ? remote.description : GENERIC_UPDATE_TEXT,
          url: remote?.url,
          viaPlay: !!play,
          snoozeVersion: version,
        });
        setUpdateVisible(true);
      } catch (e) {
        console.warn('checkForUpdate error:', e);
      }
    };
    checkForUpdate();
    // Vérifie aussi au retour dans l'app (elle peut rester ouverte en arrière-plan pendant des jours).
    const sub = AppState.addEventListener('change', (state) => {
      if (state === 'active') checkForUpdate();
    });
    return () => sub.remove();
  }, []);

  const snoozeUpdate = async () => {
    setUpdateVisible(false);
    try {
      await AsyncStorage.setItem(SNOOZE_KEY, JSON.stringify({
        version: updateInfo?.snoozeVersion,
        until: Date.now() + ONE_DAY,
      }));
    } catch {}
  };

  // Écran de mise à jour Google Play dans l'app ; à défaut, la fiche Play Store.
  const confirmUpdate = async () => {
    setUpdateVisible(false);
    if (updateInfo?.viaPlay && (await startPlayUpdate())) return;
    await openStorePage(updateInfo?.url || STORE_URL);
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
