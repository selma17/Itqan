import { useEffect, useState } from 'react';
import { getActiveTestRiwaya } from '../../utils/riwayaManager';
import { RIWAYAT } from '../../data/riwayat';
import { TEST_CARDS } from './testCards';

const DEFAULT_RIWAYA_NAME = 'قالون عن نافع المدني';

const useTests = (navigation) => {
  const [riwayaName, setRiwayaName] = useState(DEFAULT_RIWAYA_NAME);
  const [selectedRoute, setSelectedRoute] = useState(TEST_CARDS[0].route);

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
    continueToTest: () => navigation.navigate(selectedRoute),
    backToMain: () => navigation.navigate('Main'),
  };
};

export default useTests;
