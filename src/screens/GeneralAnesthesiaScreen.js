import React, { useState } from 'react';
import WizardShell from '../components/WizardShell';
import { bindText, bindOption } from './preop/shared';
import { goPrev } from '../navigation/flow';
import InductionPanels from './general/InductionPanels';
import AirwayPanels from './general/AirwayPanels';

// Fields follow the old admin panel's General Anesthesia page (see general/*).
export default function GeneralAnesthesiaScreen({ navigation, route }) {
  const [data, setData] = useState({});
  const set = (key, value) => setData(prev => ({ ...prev, [key]: value }));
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
