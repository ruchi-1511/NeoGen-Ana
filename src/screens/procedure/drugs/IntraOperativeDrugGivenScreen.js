import React, { useState } from 'react';
import { Pill, HeartPulse, Droplets, Droplet } from 'lucide-react-native';
import WizardShell from '../../../components/layout/WizardShell';
import DrugsTab from './DrugsTab';
import EventsTab from './EventsTab';
import BloodTab from './BloodTab';
import FluidsTab from './FluidsTab';
import { goPrev, goNext } from '../../../navigation/flow';
import useStageForm from '../common/useStageForm';
import { fromRecord, toPayload, hasUnnamedRow } from './apiMap';
import { useToast } from '../../../context/ToastContext';

// Sections follow the old admin panel's Intra Operative Drugs Given page.
const TABS = [
  { label: 'Drugs', icon: Pill, Component: DrugsTab },
  { label: 'Transplant & Cardiac', icon: HeartPulse, Component: EventsTab },
  { label: 'Blood Products', icon: Droplets, Component: BloodTab },
  { label: 'IV Fluids', icon: Droplet, Component: FluidsTab },
];

export default function IntraOperativeDrugGivenScreen({ navigation, route }) {
  const requested = Number(route?.params?.tab);
  const tab =
    Number.isInteger(requested) && requested >= 0 && requested < TABS.length
      ? requested
      : 0;

  // Loads from and saves to the shared case record (`/patient/open`, `/patient/save`).
  const { data, set, save } = useStageForm({ fromRecord, toPayload });
  const { Component } = TABS[tab];
  const toast = useToast();
  const [check, setCheck] = useState(false); // shows "Name is required" after a refused Next

  const beforeNext = async isLast => {
    if (hasUnnamedRow(data)) {
      setCheck(true);
      toast.error('Enter a name for each drug row you filled in.');
      if (tab !== 0) navigation.setParams({ tab: 0 });
      return false;
    }
    return save(isLast);
  };

  return (
    <WizardShell
      title="Drugs Given"
      tabs={TABS}
      activeIndex={tab}
      onTabChange={index => navigation.setParams({ tab: index })}
      onPrevFromFirst={() =>
        goPrev(navigation, 'IntraOperativeDrugGiven', route.params?.prev)
      }
      beforeNext={beforeNext}
      onFinish={() => goNext(navigation, 'IntraOperativeDrugGiven')}
      finishLabel="Next"
    >
      <Component data={data} set={set} check={check} />
    </WizardShell>
  );
}
