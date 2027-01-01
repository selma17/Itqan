// Notification locale « عمل اليوم » : une par jour, à l'heure choisie par l'utilisateur.
// Les 7 prochains jours sont reprogrammés à chaque ouverture de l'app : sans ouverture
// pendant une semaine, les notifications s'arrêtent d'elles-mêmes. Aucun serveur.
import * as Notifications from 'expo-notifications';
import { fromDayKey } from '../utils/dates';
import { recordError } from '../utils/errorReporting';

const CHANNEL = 'amal';
const PREFIX = 'amal-';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true, shouldShowList: true, shouldPlaySound: false, shouldSetBadge: false,
  }),
});

export const hasPermission = async () => (await Notifications.getPermissionsAsync()).granted;

// Demande l'autorisation (Android 13+). Le canal doit exister avant la demande.
export const askPermission = async () => {
  try {
    await ensureChannel();
    if (await hasPermission()) return true;
    return (await Notifications.requestPermissionsAsync()).granted;
  } catch (e) {
    recordError(e, { source: 'amalPermission' });
    return false;
  }
};

const ensureChannel = () =>
  Notifications.setNotificationChannelAsync(CHANNEL, {
    name: 'عمل اليوم',
    importance: Notifications.AndroidImportance.DEFAULT,
  });

const replaceAll = async (items) => {
  const scheduled = await Notifications.getAllScheduledNotificationsAsync();
  await Promise.all(
    scheduled
      .filter(n => n.identifier.startsWith(PREFIX))
      .map(n => Notifications.cancelScheduledNotificationAsync(n.identifier))
  );
  if (!items.length) return;
  await ensureChannel();
  for (const { day, h, m, id, title, body } of items) {
    const date = fromDayKey(day);
    date.setHours(h, m, 0, 0);
    if (date.getTime() <= Date.now()) continue;
    await Notifications.scheduleNotificationAsync({
      identifier: `${PREFIX}${day}`,
      content: { title, body, data: { amal: id, day } },
      trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date, channelId: CHANNEL },
    });
  }
};

// Remplace les notifications prévues. En série : deux appels proches ne se mélangent pas.
let queue = Promise.resolve();
export const syncAmalNotifications = (items) => {
  queue = queue.then(() => replaceAll(items)).catch(e => recordError(e, { source: 'syncAmal' }));
  return queue;
};
