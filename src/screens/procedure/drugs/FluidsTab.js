import React from 'react';
import { View } from 'react-native';
import { Droplet } from 'lucide-react-native';
import FormHeading from '../../../components/ui/FormHeading';
import { Panel, PANEL_TONES } from '../common/formKit';
import QuantityGrid from './QuantityGrid';
import { SIZES } from './BloodTab';

// "IV Fluids & Drug" in the old page: 500 / 1000 ml only.
const SIMPLE_FLUIDS = [
  { key: 'RL', label: 'RL' },
  { key: 'Plasmalite', label: 'Plasmalite' },
  { key: 'NS', label: 'NS' },
  { key: 'Isomaliatic', label: 'Iso-M/G/P' },
  { key: 'DNS', label: 'DNS' },
  { key: 'Colloids', label: 'Colloids' },
];

// "IV Fluids (Full Range)": every bag size.
const FULL_FLUIDS = [
  { key: 'RL', label: 'RL' },
  { key: 'ISOMGP', label: 'Iso-M/G/P' },
  { key: 'NS', label: 'NS' },
  { key: 'DNS', label: 'DNS' },
  { key: 'Plasmalite', label: 'Plasmalite' },
  { key: 'Isomaliatic', label: 'Isomaliatic' },
  { key: 'Colloids', label: 'Colloids' },
];

export default function FluidsTab({ data, set }) {
  return (
    <View>
      <FormHeading title="IV fluids & drug" note="500 / 1000 ml" />
      {SIMPLE_FLUIDS.map(({ key, label }, index) => (
        <Panel
          key={key}
          title={label}
          icon={Droplet}
          tone={PANEL_TONES[index % PANEL_TONES.length]}
        >
          <QuantityGrid
            sizes={['500', '1000']}
            columns={2}
            keyFor={size => `IvFlaids_${key}${size}`}
            data={data}
            set={set}
          />
        </Panel>
      ))}

      <FormHeading title="IV fluids" note="Full range" />
      {FULL_FLUIDS.map(({ key, label }, index) => (
        <Panel
          key={key}
          title={label}
          icon={Droplet}
          tone={PANEL_TONES[index % PANEL_TONES.length]}
        >
          <QuantityGrid
            sizes={SIZES}
            keyFor={size => `IV_${key}${size}`}
            data={data}
            set={set}
          />
        </Panel>
      ))}
    </View>
  );
}
