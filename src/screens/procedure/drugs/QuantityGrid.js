import React from 'react';
import { View } from 'react-native';
import { Row, Field } from '../common/formKit';

/** Quantity inputs laid out in rows of `columns`, one per bag / unit size. */
export default function QuantityGrid({
  sizes,
  keyFor,
  data,
  set,
  columns = 3,
}) {
  const rows = [];
  for (let i = 0; i < sizes.length; i += columns) {
    rows.push(sizes.slice(i, i + columns));
  }

  return (
    <View>
      {rows.map((group, index) => (
        <Row key={group[0]} marginBottom={index === rows.length - 1 ? 0 : 8}>
          {group.map(size => (
            <Field
              kind="int"
              max={99}
              key={size}
              label={`${size} ml`}
              placeholder="Qty"
              value={data[keyFor(size)] || ''}
              onChangeText={v => set(keyFor(size), v)}
            />
          ))}
          {Array.from({ length: columns - group.length }).map((_, i) => (
            <View key={`pad-${i}`} />
          ))}
        </Row>
      ))}
    </View>
  );
}
