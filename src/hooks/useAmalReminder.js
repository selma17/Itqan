import { useState } from 'react';
import { Alert, Linking } from 'react-native';
import { useTadabburData } from './useTadabbur';
import { setReminder } from '../services/tadabburStore';
import { askPermission } from '../services/amalNotifications';
import { timeText } from '../utils/tadabbur';

// « إشعار عمل اليوم » : état, heure, et feuille du choix de l'heure (props de TimeSheet).
// Jamais activé sans que l'utilisateur ait choisi l'heure.
const useAmalReminder = () => {
  const reminder = useTadabburData()?.reminder ?? null;
  const [sheetVisible, setSheetVisible] = useState(false);

  const confirm = async (h, m) => {
    setSheetVisible(false);
    if (await askPermission()) {
      setReminder({ on: true, h, m });
      return;
    }
    // L'heure est gardée pour la prochaine fois.
    setReminder({ h, m });
    Alert.alert('الإشعارات غير مسموح بها', 'اسمح لتطبيق إتقان بإرسال الإشعارات من إعدادات الهاتف، ثم فعّل «عمل اليوم».', [
      { text: 'لاحقاً', style: 'cancel' },
      { text: 'إعدادات الهاتف', onPress: () => Linking.openSettings().catch(() => {}) },
    ]);
  };

  return {
    on: !!reminder?.on,
    time: reminder?.h != null ? timeText(reminder.h, reminder.m) : null,
    toggle: (on) => (on ? setSheetVisible(true) : setReminder({ on: false })),
    openSheet: () => setSheetVisible(true),
    sheetProps: { visible: sheetVisible, reminder, onConfirm: confirm, onClose: () => setSheetVisible(false) },
  };
};

export default useAmalReminder;
