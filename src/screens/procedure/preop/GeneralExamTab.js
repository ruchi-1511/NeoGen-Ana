import React from 'react';
import BpField from '../../../components/form/BpField';
import { View } from 'react-native';
import { UserRound, HeartPulse, Eye, Gauge, Wind } from 'lucide-react-native';
import OptionGroup from '../../../components/form/OptionGroup';
import { YES_BAD } from '../../../utils/severity';
import { Row, Field, Panel, bindText, bindOption } from '../common/formKit';
import MarkNormalButton, { GENERAL_NORMAL } from './MarkNormalButton';

const PINK_PALE = [
  { value: 'pink', label: 'Pink' },
  { value: 'pale', label: 'Pale' },
];
const YES_NO_LOWER = [
  { value: 'yes', label: 'Yes' },
  { value: 'no', label: 'No' },
];
const PINK_RULE = { pink: 'good', pale: 'bad' };
const MPC_GRADES = ['I', 'II', 'III', 'IV'];

export default function GeneralExamTab({ data, set }) {
  const t = bindText(data, set);
  const o = bindOption(data, set);

  // Only short two-option groups (Pink/Pale, Yes/No) are paired, in compact pills that fit half a row.
  // Wider choices (Normal/Raised, Present/Absent...) keep a full row so their pills never wrap unevenly.
  const pair = (label, options, key, severity) => (
    <OptionGroup
      label={label}
      severity={severity}
      options={options}
      marginBottom={0}
      compact
      {...o(key)}
    />
  );

  return (
    <View>
      <View style={{ marginBottom: 12 }}>
        <MarkNormalButton data={data} set={set} answers={GENERAL_NORMAL} />
      </View>
      <Panel title="General appearance" icon={UserRound} tone="warning" large>
        <OptionGroup
          label="General Look"
          severity={{ consciousoriented: 'good', drowsy: 'warn', unconscious: 'bad' }}
          options={[
            { value: 'consciousoriented', label: 'Conscious Oriented' },
            { value: 'drowsy', label: 'Drowsy' },
            { value: 'unconscious', label: 'Unconscious' },
          ]}
          {...o('GE_GL')}
        />
        <Row marginBottom={12}>
          {pair('Tongue', PINK_PALE, 'GE_Tongue', PINK_RULE)}
          {pair('Nail', PINK_PALE, 'GE_Nail', PINK_RULE)}
        </Row>
        <Row marginBottom={12}>
          {pair('Conjunctiva', PINK_PALE, 'GE_Conjunctiva', PINK_RULE)}
          {pair('Neck Veins', YES_NO_LOWER, 'GE_NeckVeins', YES_BAD)}
        </Row>
        <Row marginBottom={12}>
          {pair('Edema Feet', YES_NO_LOWER, 'GE_EdemaFeet', YES_BAD)}
          {pair('Obesity', YES_NO_LOWER, 'GE_Obesity', YES_BAD)}
        </Row>
        <OptionGroup
          label="Temperature"
          severity={{ normal: 'good', raised: 'bad' }}
          options={[
            { value: 'normal', label: 'Normal' },
            { value: 'raised', label: 'Raised' },
          ]}
          {...o('GE_Temperature')}
        />
        <OptionGroup
          label="Spine"
          severity={{ normal: 'good', deformed: 'bad' }}
          options={[
            { value: 'normal', label: 'Normal' },
            { value: 'deformed', label: 'Deformed' },
          ]}
          {...o('GE_Spine')}
        />
        <OptionGroup
          label="Sclera"
          severity={{ white: 'good', discolor: 'bad' }}
          options={[
            { value: 'white', label: 'White' },
            { value: 'discolor', label: 'Discolor' },
          ]}
          marginBottom={0}
          {...o('GE_Sciesa')}
        />
      </Panel>

      <Panel title="Circulation" icon={HeartPulse} tone="info" large>
        <OptionGroup
          label="Peripheral Pulsation"
          severity={{ yes: 'good', no: 'bad' }}
          options={[
            { value: 'yes', label: 'Present' },
            { value: 'no', label: 'Absent' },
          ]}
          {...o('GE_Peripheral_Pulsation')}
        />
        <OptionGroup
          label="Pulse Volume"
          severity={{ good: 'good', feeble: 'bad' }}
          options={[
            { value: 'good', label: 'Good' },
            { value: 'feeble', label: 'Feeble' },
          ]}
          {...o('GE_Peripheral_Pulse')}
        />
        <OptionGroup
          label="Allen's Test"
          options={[
            { value: 'positive', label: 'Positive' },
            { value: 'negative', label: 'Negative' },
          ]}
          marginBottom={0}
          {...o('GE_Allens_Test')}
        />
      </Panel>

      <Panel title="Eyes" icon={Eye} tone="secondary" large>
        <Row marginBottom={12}>
          <OptionGroup
            label="Pupils"
            severity={{ BERL: 'good' }}
            options={[{ value: 'BERL', label: 'BERL' }]}
            value={data.GE_Berl ? 'BERL' : ''}
            onChange={v => set('GE_Berl', v === 'BERL')}
            marginBottom={0}
            compact
          />
          {pair('Lens', YES_NO_LOWER, 'GE_Lens')}
        </Row>
        <Row marginBottom={0}>
          <Field
            label="If Abnormal"
            placeholder="Describe"
            {...t('GE_Abnormal')}
          />
        </Row>
      </Panel>

      <Panel title="Vitals" icon={Gauge} tone="closed" large>
        <Row>
          <Field
            kind="gcs"
            label="GCS (/15)"
            placeholder="15"
            {...t('GE_GCS')}
          />
          <Field
            kind="pulse"
            label="Pulse (per min)"
            placeholder="72"
            {...t('GE_Pulse')}
          />
        </Row>
        <Row>
          <BpField {...t('GE_BP')} />
          <Field
            kind="spo2"
            label="SPO2 (%)"
            placeholder="98"
            {...t('GE_SPO2')}
          />
        </Row>
        <Row marginBottom={0}>
          <Field
            kind="int"
            max={300}
            label="Breath Holding Time (sec)"
            placeholder="Seconds"
            {...t('GE_Breath_Holding_Time')}
          />
        </Row>
      </Panel>

      <Panel title="Airway" icon={Wind} tone="warning" large>
        <OptionGroup
          label="Difficult Intubation"
          severity={YES_BAD}
          options={YES_NO_LOWER}
          marginBottom={data.GE_Intubation === 'yes' ? 10 : 12}
          {...o('GE_Intubation')}
        />
        {data.GE_Intubation === 'yes' ? (
          <Row>
            <Field
              label="Cause"
              placeholder="Cause"
              {...t('GE_Intubation_Cause')}
            />
          </Row>
        ) : null}
        <OptionGroup
          label="Neck Movement"
          severity={{ Normal: 'good', Restricted: 'bad' }}
          options={['Normal', 'Restricted']}
          {...o('GE_NeckMovement')}
        />
        <OptionGroup
          label="MPC Grade"
          severity={{ I: 'good', II: 'good', III: 'warn', IV: 'bad' }}
          options={MPC_GRADES}
          marginBottom={0}
          {...o('GE_MPCGrade')}
        />
      </Panel>
    </View>
  );
}
