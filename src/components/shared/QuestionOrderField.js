import React from 'react';
import { QUESTION_ORDER_OPTIONS } from '../../constants/testModes';
import FormCard from './FormCard';
import SegmentedControl from './SegmentedControl';

const QuestionOrderField = ({ mode, onChange, options = QUESTION_ORDER_OPTIONS }) => (
  <FormCard title="ترتيب الأسئلة">
    <SegmentedControl options={options} value={mode} onChange={onChange} />
  </FormCard>
);

export default QuestionOrderField;
