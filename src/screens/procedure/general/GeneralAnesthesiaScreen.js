import React from 'react';
import WizardShell from '../../../components/layout/WizardShell';
import { bindText, bindOption } from '../common/formKit';
import { goPrev } from '../../../navigation/flow';
import InductionPanels from './InductionPanels';
import AirwayPanels from './AirwayPanels';
import useStageForm from '../common/useStageForm';
import { fromRecord, toPayload } from './apiMap';

// Fields follow the old admin panel's General Anesthesia page (see general/*).
export default function GeneralAnesthesiaScreen({ navigation, route }) {
  // Loads from and saves to the shared case record (`/patient/open`, `/patient/save`).
  const { data, set, save } = useStageForm({ fromRecord, toPayload });
  const t = bindText(data, set);
  const o = bindOption(data, set);

  const toggle = (key, option) => {
    const current = data[key] || [];
    set(
      key,
      current.includes(option)
        ? current.filter(item => item !== option)
        : [...current, option],
    );
  };
  const chips = key => ({
    selected: data[key] || [],
    onToggle: option => toggle(key, option),
  });

  return (
    <WizardShell
      title="General Anesthesia"
      onPrevFromFirst={() =>
        goPrev(
          navigation,
          'GeneralAnesthesia',
          route.params?.prev || 'IntraOperative',
        )
      }
      beforeNext={save}
      onFinish={() =>
        navigation.navigate('IntraOperativeDrugGiven', {
          tab: 0,
          from: undefined,
          prev: 'GeneralAnesthesia',
        })
      }
    >
      <InductionPanels t={t} o={o} />
      <AirwayPanels data={data} t={t} o={o} chips={chips} toggle={toggle} />
    </WizardShell>
  );
}
