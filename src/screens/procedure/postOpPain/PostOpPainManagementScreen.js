import React from 'react';
import { View } from 'react-native';
import { Pill, Droplet, Syringe } from 'lucide-react-native';
import WizardShell from '../../../components/layout/WizardShell';
import FormHeading from '../../../components/ui/FormHeading';
import OptionGroup from '../../../components/form/OptionGroup';
import { Row, Field, NoteField, Panel, bindText } from '../common/formKit';
import { RowList } from '../common/rowList';
import { goPrev, goNext } from '../../../navigation/flow';
import useStageForm from '../common/useStageForm';
import { fromRecord, toPayload } from './apiMap';

// Sections follow the old admin panel's Post Operative Pain Management page.
const RATE_UNITS = ['Gm', 'mG', 'uG', 'mL'];
const EMPTY_EPIDURAL = {
  EpiduralDrug: '',
  EpiduralDilution: '',
  EpiduralRate: '',
  Unit: '',
};

export default function PostOpPainManagementScreen({ navigation, route }) {
  // Loads from and saves to the shared case record (`/patient/open`, `/patient/save`).
  const { data, set, save } = useStageForm({ fromRecord, toPayload });
  const epidurals = data.epidurals?.length ? data.epidurals : [EMPTY_EPIDURAL];
  const setEpidurals = rows => set('epidurals', rows);
  const t = bindText(data, set);

  return (
    <WizardShell
      title="Post-Op Pain"
      onPrevFromFirst={() =>
        goPrev(navigation, 'PostOpPainManagement', route.params?.prev)
      }
      beforeNext={save}
      onFinish={() => goNext(navigation, 'PostOpPainManagement')}
      finishLabel="Next"
    >
      <FormHeading title="Analgesics" />
      <Panel title="NSAID" icon={Pill} tone="warning">
        <Row marginBottom={0}>
          <Field label="Drug" placeholder="Drug" {...t('Drug')} />
          <Field label="Dose (IV/IM/PO)" placeholder="Dose" {...t('Dose')} />
        </Row>
      </Panel>
      <Panel title="Paracetamol" icon={Droplet} tone="info">
        <Row marginBottom={0}>
          <Field
            kind="decimal"
            label="(ml) IV/IM/PO"
            placeholder="ml"
            {...t('Parasetamol')}
          />
        </Row>
      </Panel>
      <Panel title="Opioids" icon={Syringe} tone="secondary">
        <Row marginBottom={0}>
          <Field label="Drug" placeholder="Drug" {...t('OpiodsDrug')} />
          <Field
            label="Dose (mg/IM/IV)"
            placeholder="Dose"
            {...t('OpiodsDose')}
          />
        </Row>
      </Panel>

      <FormHeading title="Epidural / infusion pump" />
      <RowList
        title="Infusion"
        icon={Syringe}
        tone="closed"
        items={epidurals}
        onChange={setEpidurals}
        emptyRow={EMPTY_EPIDURAL}
        renderRow={(row, update) => (
          <View>
            <Row>
              <Field
                label="Drug"
                placeholder="Drug"
                value={row.EpiduralDrug}
                onChangeText={v => update('EpiduralDrug', v)}
              />
              <Field
                label="Dilution (IV/IM/PO)"
                placeholder="Dilution"
                value={row.EpiduralDilution}
                onChangeText={v => update('EpiduralDilution', v)}
              />
            </Row>
            <Row>
              <Field
                kind="decimal"
                label="Rate (unit/hr)"
                placeholder="Rate"
                value={row.EpiduralRate}
                onChangeText={v => update('EpiduralRate', v)}
              />
            </Row>
            <OptionGroup
              label="Unit"
              options={RATE_UNITS}
              value={row.Unit}
              onChange={v => update('Unit', v)}
              marginBottom={0}
            />
          </View>
        )}
      />

      <FormHeading title="Other" />
      <Row marginBottom={0}>
        <NoteField
          label="Dose"
          placeholder="Other drug and dose"
          {...t('OtherDose')}
        />
      </Row>
    </WizardShell>
  );
}
