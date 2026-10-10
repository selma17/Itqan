import { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { Linking, Share, Clipboard } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import duaaData from '../../data/duaa.json';
import { showMessage } from '../../utils/notify';

export const APP_VERSION = '1.0.1';

const VERSION_URL = 'https://raw.githubusercontent.com/selma17/quran-data/main/version.json';
const BUG_URL = 'https://forms.gle/SFbAtd3WfLc2gCJDA';
const UPDATE_URL = 'https://forms.gle/R7pZgFxbzTXsUaSY8';
const STORE_URL = 'https://play.google.com/store/apps/details?id=com.selma.itqan';
const SNOOZE_KEY = 'update_snooze_until';
const ONE_DAY = 24 * 60 * 60 * 1000;

const openURL = async (url) => {
  try {
    if (await Linking.canOpenURL(url)) await Linking.openURL(url);
  } catch {}
};

const useMainScreen = (navigation) => {
  const [menuVisible, setMenuVisible] = useState(false);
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
    Clipboard.setString(duaaMessage);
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
        const data = await res.json();
        if (data.version !== APP_VERSION) {
          setUpdateInfo(data);
          setUpdateVisible(true);
        }
      } catch (e) {
        console.error('checkForUpdate error:', e);
      }
    };
    checkForUpdate();
  }, []);

  const snoozeUpdate = async () => {
    await AsyncStorage.setItem(SNOOZE_KEY, String(Date.now() + ONE_DAY));
    setUpdateVisible(false);
  };

  const confirmUpdate = async () => {
    setUpdateVisible(false);
    if (updateInfo?.url) await Linking.openURL(updateInfo.url);
  };

  const closeMenuThen = (action) => () => {
    setMenuVisible(false);
    action();
  };

  const menuActions = {
    instructions: closeMenuThen(() => navigation.navigate('Instructions')),
    about: closeMenuThen(() => setTimeout(() => setAboutVisible(true), 300)),
    reportBug: closeMenuThen(() => openURL(BUG_URL)),
    suggest: closeMenuThen(() => openURL(UPDATE_URL)),
    rate: closeMenuThen(() => openURL(STORE_URL)),
    share: closeMenuThen(async () => {
      try {
        await Share.share({ message: `شارك التطبيق\n${STORE_URL}`, title: 'إتقان - Itqan' });
      } catch {}
    }),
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
    menuVisible,
    openMenu: () => setMenuVisible(true),
    closeMenu: () => setMenuVisible(false),
    menuActions,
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
