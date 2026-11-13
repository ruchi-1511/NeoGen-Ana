import React, { useState } from 'react';
import { View, Text } from 'react-native';
import { Clock, Droplets, Gauge, Wind } from 'lucide-react-native';
import { useTheme } from '../context/ThemeContext';
import { font } from '../utils/typography';
import { radius } from '../utils/theme';
import { toneColors } from '../utils/toneColors';
import WizardShell from '../components/WizardShell';
import OptionGroup from '../components/OptionGroup';
import TimeField from '../components/TimeField';
import {
  Row,
  Field,
  Panel,
  YES_NO,
  bindText,
  bindOption,
} from './preop/shared';
import { goPrev, goNext } from '../navigation/flow';

// Sample start times; the real ones come from the Plan of Anesthesia step.
const OT_START = '09:00 AM';
const ANESTHESIA_START = '09:15 AM';

const toMinutes = value => {
  const m = /(\d{1,2}):(\d{2})\s*(AM|PM)/i.exec(value || '');
  if (!m) return null;
  let hours = Number(m[1]) % 12;
  if (m[3].toUpperCase() === 'PM') hours += 12;
  return hours * 60 + Number(m[2]);
};

const duration = (end, start) => {
  const a = toMinutes(end);
  const b = toMinutes(start);
  if (a == null || b == null) return '';
  const diff = (a - b + 1440) % 1440;
  return `${String(Math.floor(diff / 60)).padStart(2, '0')}:${String(
    diff % 60,
  ).padStart(2, '0')}`;
};

const num = value => parseFloat(value) || 0;

/** Read-only value computed from other fields. */
function Computed({ label, value }) {
  return <Field label={label} value={String(value)} editable={false} />;
}

/** Large result tile for the I/U difference. */
function BalanceTile({ value }) {
  const { colors } = useTheme();
  const tone = toneColors(colors, value < 0 ? 'warning' : 'info');
  return (
    <View
      className="flex-row items-center justify-between"
      style={{
        marginBottom: 12,
        paddingHorizontal: 14,
        paddingVertical: 12,
        borderRadius: radius.md,
        borderWidth: 1,
        borderColor: tone.border,
        backgroundColor: tone.bg,
      }}
    >
      <Text style={{ ...font(13, '700'), color: colors.textPrimary }}>
        I/U Difference
      </Text>
      <Text style={{ ...font(20, '700'), color: tone.color }}>{value} ml</Text>
    </View>
  );
}

export default function DurationOfAnesthesiaScreen({ navigation, route }) {
  const [data, setData] = useState({});
  const set = (key, value) => setData(prev => ({ ...prev, [key]: value }));
  const t = bindText(data, set);
  const o = bindOption(data, set);

  // Inputs come from the Drugs Given step; sample totals until the screens share data.
  const ivTotal = 1500;
  const bloodTotal = 350;
  const inputTotal = ivTotal + bloodTotal;
  const difference =
    inputTotal -
    num(data.DOA_UrineOP) -
    num(data.DOA_RtAspiration) -
    num(data.DOA_Bloodloss);

  return (
    <WizardShell
      title="Duration Of Anesthesia"
      onPrevFromFirst={() =>
        goPrev(navigation, 'DurationOfAnesthesia', route.params?.prev)
      }
      onFinish={() => goNext(navigation, 'DurationOfAnesthesia')}
      finishLabel="Next"
    >
      <Panel
        title="Input"
        note="From Drugs Given"
        icon={Droplets}
        tone="warning"
        large
      >
        <Row>
          <Computed label="Total IV Fluids (ml)" value={ivTotal} />
          <Computed label="Blood Products (ml)" value={bloodTotal} />
        </Row>
        <Row>
          <Computed label="Total Input (ml)" value={inputTotal} />
        </Row>
      </Panel>

      <Panel title="Output" icon={Gauge} tone="info" large>
        <Row>
          <Field
            kind="int"
            max={20000}
            label="Urine Output (ml)"
            placeholder="ml"
            {...t('DOA_UrineOP')}
          />
          <Field
            kind="int"
            max={20000}
            label="RT Aspiration (ml)"
            placeholder="ml"
            {...t('DOA_RtAspiration')}
          />
        </Row>
        <Row>
          <Field
            kind="int"
            max={20000}
            label="Bloodloss (ml)"
            placeholder="ml"
            {...t('DOA_Bloodloss')}
          />
        </Row>
        <BalanceTile value={difference} />
      </Panel>

      <Panel title="Extubation" icon={Wind} tone="secondary" large>
        <OptionGroup
          label="Plan to Extubate"
          severity={{ Yes: 'good', No: 'warn' }}
          options={YES_NO}
          {...o('DOA_PlanToExtubate')}
        />
        {data.DOA_PlanToExtubate === 'No' ? (
          <OptionGroup
            label="Elective Ventilation"
            options={YES_NO}
            {...o('DOA_ElectiveVentilation')}
          />
        ) : null}
        {data.DOA_PlanToExtubate === 'Yes' ? (
          <View>
            <Row>
              <Field
                kind="decimal"
                label="Neostigmine (ml) + Glycopyrrolate (ml)"
                placeholder="ml"
                {...t('DOA_InNeostigmine')}
              />
            </Row>
            <Row marginBottom={0}>
              <Field label="Other" placeholder="Other" {...t('DOA_Other')} />
            </Row>
          </View>
        ) : null}
      </Panel>

      <Panel title="Duration" icon={Clock} tone="closed" large>
        <Row>
          <TimeField
            compact
            label="Anesthesia End Time"
            value={data.Anaesthesia_End_Time || ''}
            onChange={v => set('Anaesthesia_End_Time', v)}
          />
          <TimeField
            compact
            label="OT End Time"
            value={data.OT_End_Time || ''}
            onChange={v => set('OT_End_Time', v)}
          />
        </Row>
        <View>
          <Row marginBottom={0}>
            <Computed
              label="OT Duration (HH:MM)"
              value={duration(data.OT_End_Time, OT_START)}
            />
            <Computed
              label="Anesthesia (HH:MM)"
              value={duration(data.Anaesthesia_End_Time, ANESTHESIA_START)}
            />
          </Row>
        </View>
      </Panel>
    </WizardShell>
  );
}
