import React from 'react';
import BpField from '../../../components/form/BpField';
import { View } from 'react-native';
import { ClipboardList, Gauge, HeartPulse } from 'lucide-react-native';
import { Row, Field, NoteField, bindText, Panel } from '../common/formKit';

export default function AssessmentTab({ data, set }) {
  const t = bindText(data, set);

  return (
    <View>
      <Panel
        title="Immediate assessment"
        icon={ClipboardList}
        tone="warning"
        large
      >
        <Row>
          <NoteField
            label="Medication Notes"
            placeholder="Medication notes"
            {...t('POA_Medication')}
          />
        </Row>
        <Row>
          <NoteField
            label="Special Investigation"
            placeholder="Special investigation"
            {...t('POA_Special_Investigation')}
          />
        </Row>
        <Row>
          <Field
            kind="decimal"
            max={72}
            label="NRM Hrs"
            placeholder="Hours"
            {...t('POA_NRM_Hrs')}
          />
          <Field
            label="Surgery Name"
            placeholder="Surgery"
            {...t('POA_Surgery_Name')}
          />
        </Row>
      </Panel>

      <Panel title="Vitals" icon={Gauge} tone="info" large>
        <Row>
          <Field
            label="Pulse (per min)"
            placeholder="72"
            kind="pulse"
            {...t('POA_Pulse')}
          />
          <BpField {...t('POA_BP')} />
        </Row>
        <Row>
          <Field
            label="SPO2 (%)"
            placeholder="98"
            kind="spo2"
            {...t('POA_SPO2')}
          />
        </Row>
      </Panel>

      <Panel title="Systems" icon={HeartPulse} tone="secondary" large>
        <Row>
          <Field label="R/S" placeholder="Respiratory" {...t('POA_RS')} />
          <Field label="CVS" placeholder="Cardiovascular" {...t('POA_CVS')} />
        </Row>
        <Row>
          <Field
            label="Other"
            placeholder="Other findings"
            {...t('POA_Other')}
          />
        </Row>
      </Panel>
    </View>
  );
}
