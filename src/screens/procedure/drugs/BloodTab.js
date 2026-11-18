import React from 'react';
import { View } from 'react-native';
import { Droplets } from 'lucide-react-native';
import FormHeading from '../../../components/ui/FormHeading';
import { Panel, PANEL_TONES } from '../common/formKit';
import QuantityGrid from './QuantityGrid';

export const SIZES = [
  '50',
  '100',
  '150',
  '200',
  '250',
  '300',
  '350',
  '500',
  '1000',
];

const PRODUCTS = [
  { key: 'PCV', label: 'PCV' },
  { key: 'PRC', label: 'PRC' },
  { key: 'FFP', label: 'FFP' },
  { key: 'CRYO', label: 'Cryo-precipitate' },
];

export default function BloodTab({ data, set }) {
  return (
    <View>
      <FormHeading title="Blood products" note="Quantity per bag size" />
      {PRODUCTS.map(({ key, label }, index) => (
        <Panel
          key={key}
          title={label}
          icon={Droplets}
          tone={PANEL_TONES[index % PANEL_TONES.length]}
        >
          <QuantityGrid
            sizes={SIZES}
            keyFor={size => `${key}${size}`}
            data={data}
            set={set}
          />
        </Panel>
      ))}
    </View>
  );
}
