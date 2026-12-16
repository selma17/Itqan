import { useEffect, useState } from 'react';
import { getActiveTestRiwaya } from '../../utils/riwayaManager';
import { RIWAYAT } from '../../data/riwayat';
import { TEST_CARDS } from './testCards';
import useScope from '../../hooks/useScope';
import { showMessage } from '../../utils/notify';

const DEFAULT_RIWAYA_NAME = 'قالون عن نافع المدني';

const useTests = (navigation) => {
  const [riwayaName, setRiwayaName] = useState(DEFAULT_RIWAYA_NAME);
  const [selectedRoute, setSelectedRoute] = useState(TEST_CARDS[0].route);
  const scope = useScope();

  useEffect(() => {
    getActiveTestRiwaya().then(id => {
      const riwaya = RIWAYAT[id];
      if (riwaya) setRiwayaName(riwaya.fullNameAr);
    });
  }, []);

  return {
    riwayaName,
    selectedRoute,
    selectRoute: setSelectedRoute,
    continueToTest: () => {
      if (selectedRoute !== 'SimilarQuiz') { navigation.navigate(selectedRoute); return; }
      // Sans نطاق حفظي, on l'ouvre d'abord.
      if (!scope.loading && scope.hizbs.length === 0) {
        showMessage('حدّد الأحزاب التي تحفظها أولاً');
        navigation.navigate('MemorizationScope');
        return;
      }
      navigation.navigate('SimilarQuiz', { mode: 'scope', auto: true });
    },
    backToMain: () => navigation.popTo('Main'),
  };
};

export default useTests;
