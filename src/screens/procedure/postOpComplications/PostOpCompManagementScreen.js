import React from 'react';
import { View } from 'react-native';
import { Wind, HeartPulse, Brain, Thermometer } from 'lucide-react-native';
import WizardShell from '../../../components/layout/WizardShell';
import FormHeading from '../../../components/ui/FormHeading';
import OptionGroup from '../../../components/form/OptionGroup';
import { YES_BAD, YES_GOOD } from '../../../utils/severity';
import {
  Row,
  Field,
  Panel,
  YES_NO,
  bindText,
  bindOption,
} from '../common/formKit';
import { goPrev, goNext } from '../../../navigation/flow';
import useStageForm from '../common/useStageForm';
import { fromRecord, toPayload } from './apiMap';

// Groups and fields follow the old admin panel's Post Operative Complication Monitoring page.
const GROUPS = [
  {
    key: 'RespiratoryComplication',
    title: 'Respiratory Complication',
    icon: Wind,
    tone: 'warning',
    fields: [
      ['Spasm', 'Spasm'],
      ['PulmonaryEdema', 'Pulmonary Edema'],
      ['RespiratoryOther', 'Other'],
    ],
  },
  {
    key: 'Cardiovascular',
    title: 'Cardiovascular',
    icon: HeartPulse,
    tone: 'info',
    fields: [
      ['Arrythymus', 'Arrythymus'],
      ['Hypertension', 'Hypertension'],
      ['Hypotension', 'Hypotension'],
    ],
  },
  {
    key: 'CentralNS',
    title: 'Central NS',
    icon: Brain,
    tone: 'secondary',
    fields: [
      ['DelayedRecovery', 'Delayed Recovery'],
      ['Seizures', 'Seizures'],
      ['NeurologicalDeficit', 'Neurological Deficit'],
    ],
  },
  {
    key: 'Motabolic',
    title: 'Metabolic',
    icon: Thermometer,
    tone: 'closed',
    fields: [
      ['Hypothermia', 'Hypothermia'],
      ['Hyperthermia', 'Hyperthermia'],
    ],
  },
];

export default function PostOpCompManagementScreen({ navigation, route }) {
  // Loads from and saves to the shared case record (`/patient/open`, `/patient/save`).
  const { data, set, save } = useStageForm({ fromRecord, toPayload });
  const t = bindText(data, set);
  const o = bindOption(data, set);

  return (
    <WizardShell
      title="Post-Op Complications"
      onPrevFromFirst={() =>
        goPrev(navigation, 'PostOpCompManagement', route.params?.prev)
      }
      beforeNext={save}
      onFinish={() => goNext(navigation, 'PostOpCompManagement')}
      finishLabel="Next"
    >
      <FormHeading title="By system" />
      {GROUPS.map(({ key, title, icon, tone, fields }) => (
        <Panel key={key} title={title} icon={icon} tone={tone}>
          <OptionGroup
            severity={YES_BAD}
            options={YES_NO}
            marginBottom={data[key] === 'Yes' ? 12 : 0}
            {...o(key)}
          />
          {data[key] === 'Yes' ? (
            <View>
              {fields.map(([fieldKey, label], index) => (
                <Row
                  key={fieldKey}
                  marginBottom={index === fields.length - 1 ? 0 : 8}
                >
                  <Field label={label} placeholder={label} {...t(fieldKey)} />
                </Row>
              ))}
            </View>
          ) : null}
        </Panel>
      ))}

      <FormHeading title="Other" />
      <OptionGroup
        label="Other complication"
        severity={YES_BAD}
        options={YES_NO}
        {...o('Other')}
      />
      <Row>
        <Field
          label="Treatment Of Complication"
          placeholder="Treatment"
          {...t('TreatmentOfComplication')}
        />
      </Row>

      <FormHeading title="Outcome" />
      <OptionGroup label="Good Recovery?" severity={YES_GOOD} options={YES_NO} {...o('Score')} />
      {data.Score === 'No' ? (
        <Row marginBottom={0}>
          <Field label="Reason" placeholder="Reason" {...t('Reason')} />
        </Row>
      ) : null}
    </WizardShell>
  );
}
