import React from 'react';
import { View, Text } from 'react-native';
import { Clock, Droplets, Gauge, Wind } from 'lucide-react-native';
import { useTheme } from '../../../context/ThemeContext';
import { font } from '../../../utils/typography';
import { radius } from '../../../utils/theme';
import { toneColors } from '../../../utils/toneColors';
import WizardShell from '../../../components/layout/WizardShell';
import OptionGroup from '../../../components/form/OptionGroup';
import TimeField from '../../../components/form/TimeField';
import {
  Row,
  Field,
  Panel,
  YES_NO,
  bindText,
  bindOption,
} from '../common/formKit';
import { goPrev, goNext } from '../../../navigation/flow';
import { useCase } from '../../../context/CaseContext';
import useStageForm from '../common/useStageForm';
import {
  fromRecord,
  toPayload,
  startTimes,
  duration,
  timeWarning,
  fluidWarning,
} from './apiMap';
import InlineWarning from '../../../components/feedback/InlineWarning';
import { fluidTotals } from '../drugs/apiMap';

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
  // Loads from and saves to the shared case record (`/patient/open`, `/patient/save`).
  const { data, set, save } = useStageForm({ fromRecord, toPayload });
  const { record, readOnly } = useCase();
  const t = bindText(data, set);
  const o = bindOption(data, set);

  // Inputs come from the saved Drugs Given quantities; the start times from Intra-Operative.
  const { ivFluidsTotal: ivTotal, bloodTotal } = fluidTotals(record);
  const starts = startTimes(record);
  const inputTotal = ivTotal + bloodTotal;
  // A closed case shows the durations it was saved with (as Preview does), and no "check this" notes:
  // nothing can be changed any more.
  const saved = (readOnly && record.DurationOfAnesathesia) || {};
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
      beforeNext={save}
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
        <InlineWarning
          message={fluidWarning(
            inputTotal,
            data.DOA_UrineOP,
            data.DOA_RtAspiration,
            data.DOA_Bloodloss,
          )}
        />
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
        <InlineWarning
          message={
            readOnly
              ? ''
              : timeWarning(
                  data.Anaesthesia_End_Time,
                  starts.anesthesia,
                  'Anesthesia End Time',
                  'Anesthesia In Time',
                )
          }
        />
        <InlineWarning
          message={
            readOnly
              ? ''
              : timeWarning(data.OT_End_Time, starts.ot, 'OT End Time', 'OT In Time')
          }
        />
        <View>
          <Row marginBottom={0}>
            <Computed
              label="OT Duration (HH:MM)"
              value={saved.OT_Duration || duration(data.OT_End_Time, starts.ot)}
            />
            <Computed
              label="Anesthesia (HH:MM)"
              value={saved.AT_Duration || duration(data.Anaesthesia_End_Time, starts.anesthesia)}
            />
          </Row>
        </View>
      </Panel>
    </WizardShell>
  );
}
