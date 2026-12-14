import { useState } from 'react';

// État d'une fenêtre d'information / de confirmation affichée avec ChoiceModal.
// Utilisation : const { notice, confirm, modalProps } = useNoticeModal(); <ChoiceModal {...modalProps} />
const useNoticeModal = () => {
  const [config, setConfig] = useState(null);
  const close = () => setConfig(null);

  // Simple information avec un bouton « حسناً ».
  const notice = (title, message, { icon = 'alert-circle' } = {}) =>
    setConfig({ title, message, icon, actions: [{ label: 'حسناً', variant: 'primary', onPress: close }] });

  // Confirmation : annuler / valider. destructive : le bouton de validation passe en rouge.
  const confirm = (title, message, { onConfirm, confirmLabel = 'نعم', cancelLabel = 'إلغاء', destructive = false, icon = 'help' }) =>
    setConfig({
      title,
      message,
      icon,
      actions: [
        { label: cancelLabel, variant: 'secondary', onPress: close },
        {
          label: confirmLabel,
          variant: destructive ? 'error' : 'primary',
          onPress: () => {
            close();
            onConfirm();
          },
        },
      ],
    });

  return {
    notice,
    confirm,
    modalProps: { visible: !!config, onRequestClose: close, title: '', actions: [], ...config },
  };
};

export default useNoticeModal;
