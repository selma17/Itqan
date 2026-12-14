import React from 'react';
import CounterField from './CounterField';

const QuestionCountField = ({ value, onChange }) => (
  <CounterField title="عدد الأسئلة" unit="أسئلة" value={value} onChange={onChange} />
);

export default QuestionCountField;
