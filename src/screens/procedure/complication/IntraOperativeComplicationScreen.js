import React from 'react';
import { View } from 'react-native';
import WizardShell from '../../../components/layout/WizardShell';
import { ShieldAlert, ClipboardList } from 'lucide-react-native';
import OptionGroup from '../../../components/form/OptionGroup';
import { YES_BAD } from '../../../utils/severity';
import ChipGroup from '../../../components/form/ChipGroup';
import {
  Row,
  Field,
  NoteField,
  Panel,
  YES_NO,
  bindText,
  bindOption,
} from '../common/formKit';
import { goPrev, goNext } from '../../../navigation/flow';
import useStageForm from '../common/useStageForm';
import { fromRecord, toPayload } from './apiMap';

// Fields follow the old admin panel's Intra Operative Complication page.
const COMPLICATIONS = [
  'Cyanosis',
  'Spasm',
  'Arrhythmias',
  'Hypertension',
  'Hypotension',
  'Other',
];

export default function IntraOperativeComplicationScreen({
  navigation,
  route,
}) {
  // Loads from and saves to the shared case record (`/patient/open`, `/patient/save`).
  const { data, set, save } = useStageForm({ fromRecord, toPayload });
  const t = bindText(data, set);
  const o = bindOption(data, set);

  const selected = data.IOC_Types || [];
  const toggle = option =>
    set(
      'IOC_Types',
      selected.includes(option)
        ? selected.filter(item => item !== option)
        : [...selected, option],
    );

  return (
    <WizardShell
      title="Intra-Operative Complication"
      onPrevFromFirst={() =>
        goPrev(navigation, 'IntraOperativeComplication', route.params?.prev)
      }
      beforeNext={save}
      onFinish={() => goNext(navigation, 'IntraOperativeComplication')}
      finishLabel="Next"
    >
      <Panel title="Complication" icon={ShieldAlert} tone="warning" large>
        <OptionGroup
          label="Intra Operative Complication"
          severity={YES_BAD}
          options={YES_NO}
          marginBottom={0}
          {...o('IntraOperativeComplications')}
        />
      </Panel>

      {data.IntraOperativeComplications === 'Yes' ? (
        <View>
          <Panel
            title="What happened"
            note={
              selected.length
                ? `${selected.length} selected`
                : 'Select all that apply'
            }
            icon={ClipboardList}
            tone="info"
            large
          >
            <View style={{ marginBottom: 12 }}>
              <ChipGroup
                severity="bad"
                options={COMPLICATIONS}
                selected={selected}
                onToggle={toggle}
              />
            </View>
            {selected.includes('Other') ? (
              <Row>
                <Field
                  label="Other (specify)"
                  placeholder="Other"
                  {...t('IOC_OtherText')}
                />
              </Row>
            ) : null}
            <Row>
              <NoteField
                label="Complication"
                placeholder="Complication notes"
                {...t('Complication_Notes')}
              />
            </Row>
            <Row marginBottom={0}>
              <NoteField
                label="Treatment"
                placeholder="Treatment notes"
                {...t('Treatment_Notes')}
              />
            </Row>
          </Panel>
        </View>
      ) : null}
    </WizardShell>
  );
}
