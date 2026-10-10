import React from 'react';
import { SHOW_SURAH_NAME_OPTIONS } from '../../constants/testModes';
import FormCard from './FormCard';
import SegmentedControl from './SegmentedControl';

const ShowSurahNameField = ({ value, onChange }) => (
  <FormCard title="عرض اسم السورة التي ورد فيها الموضع">
    <SegmentedControl options={SHOW_SURAH_NAME_OPTIONS} value={value} onChange={onChange} />
  </FormCard>
);

export default ShowSurahNameField;
