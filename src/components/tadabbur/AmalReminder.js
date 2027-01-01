// Sans affichage : garde les notifications « عمل اليوم » à jour et ouvre l'écran quand on en touche une.
import { useEffect, useMemo } from 'react';
import * as Notifications from 'expo-notifications';
import { useTadabburData } from '../../hooks/useTadabbur';
import useTadabburDay from '../../hooks/useTadabburDay';
import { setReminder } from '../../services/tadabburStore';
import { hasPermission, syncAmalNotifications } from '../../services/amalNotifications';
import { navigationRef } from '../../navigation/navigationRef';
import { addDays } from '../../utils/dates';
import { NOTIFIED_DAYS } from '../../utils/tadabbur';

// navReady : la navigation est prête (elle ne l'est pas encore quand la notification ouvre l'app).
const AmalReminder = ({ navReady }) => {
  const stored = useTadabburData();
  const reminder = stored?.reminder;
  const day = useTadabburDay(!!reminder?.on);
  const { today, data, texts, refOf, ready } = day;

  const items = useMemo(() => {
    if (!reminder) return null;
    if (!reminder.on) return [];
    if (!ready) return null;
    const out = [];
    for (let i = 0; i < NOTIFIED_DAYS; i++) {
      const date = addDays(today, i);
      const id = data.plan[date];
      const action = id ? texts.actionById(id) : null;
      const rk = action && texts.toRiwaya(action.hk);
      // Déjà fait aujourd'hui : pas de notification.
      if (!rk || (i === 0 && data.acts[id]?.[today])) continue;
      out.push({ day: date, id, h: reminder.h, m: reminder.m, title: `عمل اليوم · ${refOf(rk)}`, body: action.text });
    }
    return out;
  }, [reminder, ready, data, texts, today]);

  const signature = items ? JSON.stringify(items) : null;
  useEffect(() => {
    if (!items) return;
    syncAmalNotifications(items);
  }, [signature]);

  // Notifications bloquées dans les réglages du téléphone : l'interrupteur de l'app suit.
  useEffect(() => {
    if (!reminder?.on) return;
    hasPermission().then(ok => { if (!ok) setReminder({ on: false }); }).catch(() => {});
  }, [reminder?.on, today]);

  const response = Notifications.useLastNotificationResponse();
  useEffect(() => {
    const id = response?.notification.request.content.data?.amal;
    if (!navReady || !id) return;
    Notifications.clearLastNotificationResponse();
    navigationRef.navigate('Amal', { id });
  }, [navReady, response]);

  return null;
};

export default AmalReminder;
