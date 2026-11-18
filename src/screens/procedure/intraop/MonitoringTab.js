import React from 'react';
import { View, Text } from 'react-native';
import {
  Check,
  Cpu,
  ShieldCheck,
  Layers,
  Thermometer,
  LifeBuoy,
} from 'lucide-react-native';
import { useTheme } from '../../../context/ThemeContext';
import { font } from '../../../utils/typography';
import { radius } from '../../../utils/theme';
import { toneColors } from '../../../utils/toneColors';
import OptionGroup from '../../../components/form/OptionGroup';
import ChipGroup from '../../../components/form/ChipGroup';
import {
  Row,
  Field,
  Panel,
  PANEL_TONES,
  YES_NO,
  bindText,
  bindOption,
} from '../common/formKit';

const GROUP_ICONS = [Layers, Thermometer, LifeBuoy];

// Always-on monitors, shown locked like the old panel's disabled checkboxes.
const ROUTINE_MONITORS = [
  'ECG',
  'SPO₂',
  'NIBP',
  'Temperature',
  'ETCO₂',
  'Urine Output',
  'Blood Loss',
];

const SPECIAL_GROUPS = [
  {
    title: 'Special monitors',
    key: 'MS_special_monitors',
    options: ['IBP', 'PAP', 'Evoke P', 'CVP', 'RIS', 'CO', 'N. Stimulator'],
  },
  {
    title: 'Equipment',
    key: 'MS_equipment',
    options: [
      'Warmer',
      'Doppler',
      'TEE',
      'Hotline',
      'BIS Monitoring',
      'Humidifier',
      'Level1',
    ],
  },
  {
    title: 'Support',
    key: 'MS_support',
    options: ['Blood Warmer', 'Blanketrol', 'RT Aspiration', 'Other'],
  },
];

export default function MonitoringTab({ data, set }) {
  const { colors } = useTheme();
  const t = bindText(data, set);
  const o = bindOption(data, set);
  const locked = toneColors(colors, 'closed');

  const toggle = (key, option) => {
    const current = data[key] || [];
    set(
      key,
      current.includes(option)
        ? current.filter(item => item !== option)
        : [...current, option],
    );
  };

  return (
    <View>
      <Panel title="Monitoring selection" icon={Cpu} tone="warning" large>
        <OptionGroup
          label="Routine"
          options={YES_NO}
          marginBottom={0}
          {...o('MS_Routine')}
        />
      </Panel>

      <Panel
        title="Routine monitors"
        note="Always on"
        icon={ShieldCheck}
        tone="info"
        large
      >
        <View className="flex-row flex-wrap" style={{ gap: 8 }}>
          {ROUTINE_MONITORS.map(label => (
            <View
              key={label}
              className="flex-row items-center"
              accessibilityLabel={`${label}, always on`}
              style={{
                height: 36,
                paddingLeft: 10,
                paddingRight: 12,
                borderRadius: radius.pill,
                borderWidth: 1,
                borderColor: locked.border,
                backgroundColor: locked.bg,
              }}
            >
              <Check
                size={14}
                color={locked.color}
                strokeWidth={2.6}
                style={{ marginRight: 6 }}
              />
              <Text style={{ ...font(12.5, '700'), color: locked.color }}>
                {label}
              </Text>
            </View>
          ))}
        </View>
      </Panel>

      {data.MS_Routine === 'No' ? (
        <View>
          {SPECIAL_GROUPS.map((group, index) => (
            <Panel
              key={group.key}
              title={group.title}
              note={
                (data[group.key] || []).length
                  ? `${data[group.key].length} selected`
                  : 'Optional'
              }
              icon={GROUP_ICONS[index % GROUP_ICONS.length]}
              tone={PANEL_TONES[(index + 2) % PANEL_TONES.length]}
              large
            >
              <ChipGroup
                options={group.options}
                selected={data[group.key] || []}
                onToggle={option => toggle(group.key, option)}
              />
            </Panel>
          ))}
          {(data.MS_support || []).includes('Other') ? (
            <Row marginBottom={0}>
              <Field
                label="Other Notes"
                placeholder="Notes"
                {...t('MS_OtherRoutine')}
              />
            </Row>
          ) : null}
        </View>
      ) : null}
    </View>
  );
}
