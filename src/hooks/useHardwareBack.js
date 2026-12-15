// Bouton / geste retour d'Android : exécute `handler` à la place du retour par défaut,
// seulement quand l'écran est au premier plan. Sans handler, le retour normal s'applique.
// Une fenêtre (Modal) ouverte reçoit le retour avant ce hook : elle se ferme d'abord.
import { useCallback, useRef } from 'react';
import { BackHandler } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';

const useHardwareBack = (handler) => {
  const handlerRef = useRef(handler);
  handlerRef.current = handler;

  useFocusEffect(
    useCallback(() => {
      const sub = BackHandler.addEventListener('hardwareBackPress', () => {
        if (!handlerRef.current) return false;
        handlerRef.current();
        return true;
      });
      return () => sub.remove();
    }, [])
  );
};

export default useHardwareBack;
