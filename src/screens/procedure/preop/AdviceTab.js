import React from 'react';
import { View } from 'react-native';
import {
  User,
  Users,
  ClipboardList,
  FileCheck,
  ShieldCheck,
} from 'lucide-react-native';
import ThemedInput from '../../../components/form/ThemedInput';
import OptionGroup from '../../../components/form/OptionGroup';
import { YES_GOOD } from '../../../utils/severity';
import { Row, NoteField, YES_NO, bindText, bindOption, Panel } from '../common/formKit';

const ASA_GRADES = ['I', 'II', 'III', 'IV', 'V', 'VI'];
const URGENCY = ['Elective', 'Emergency'];

export default function AdviceTab({ data, set }) {
  const t = bindText(data, set);
  const o = bindOption(data, set);

  return (
    <View>
      <Panel title="Fasting and risk" icon={ShieldCheck} tone="warning" large>
        <OptionGroup label="NBM" severity={YES_GOOD} options={YES_NO} {...o('POA_NBM')} />
        {data.POA_NBM === 'No' ? (
          <Row>
            <NoteField
              label="NBM Notes"
              placeholder="Notes"
              {...t('POA_NBMText')}
            />
          </Row>
        ) : null}
        <OptionGroup
          label="ASA Grade"
          options={ASA_GRADES}
          {...o('POA_ASA_Grade')}
        />
        <OptionGroup
          label="Case Type"
          options={URGENCY}
          {...o('POA_ASA_Ememrgency')}
        />
      </Panel>

      <Panel title="Consents" icon={FileCheck} tone="info" large>
        <OptionGroup
          label="Procedure explained and possible risks explained, consent taken"
          severity={YES_GOOD}
          options={YES_NO}
          {...o('POA_Procedure_Consent')}
        />
        <OptionGroup
          label="Blood transfusion consent taken"
          severity={YES_GOOD}
          options={YES_NO}
          {...o('POA_Blood_Transfusion_Consent')}
        />
        {data.POA_Blood_Transfusion_Consent === 'Yes' ? (
          <View>
            <ThemedInput
              label="Name"
              plainLabel
              strongIcon
              iconTone="warning"
              marginBottom={10}
              leftIcon={User}
              placeholder="Person giving consent"
              {...t('POA_Transfusion_Name')}
            />
            <ThemedInput
              label="Relation"
              plainLabel
              strongIcon
              iconTone="info"
              marginBottom={12}
              leftIcon={Users}
              placeholder="Relation to patient"
              {...t('POA_Transfusion_Relation')}
            />
          </View>
        ) : null}
        <OptionGroup
          label="Anaesthesia risk consent taken"
          severity={YES_GOOD}
          options={YES_NO}
          {...o('POA_Anaesthesia_Risk_Consent')}
        />
      </Panel>

      <Panel
        title="Pre-operative advice"
        icon={ClipboardList}
        tone="secondary"
        large
      >
        <NoteField
          placeholder="Pre-operative advice"
          {...t('POA_PreOperativeAdvice')}
        />
      </Panel>
    </View>
  );
}
