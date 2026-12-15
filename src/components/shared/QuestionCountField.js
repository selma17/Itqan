import React from 'react';
import CounterField from './CounterField';

const QuestionCountField = ({ value, onChange }) => (
  <CounterField title="عدد الأسئلة" unit="أسئلة" startValue={3} value={value} onChange={onChange} />
);

export default QuestionCountField;
