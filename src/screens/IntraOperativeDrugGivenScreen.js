import React, { useState } from 'react';
import { Pill, HeartPulse, Droplets, Droplet } from 'lucide-react-native';
import WizardShell from '../components/WizardShell';
import DrugsTab from './drugs/DrugsTab';
import EventsTab from './drugs/EventsTab';
import BloodTab from './drugs/BloodTab';
import FluidsTab from './drugs/FluidsTab';
import { goPrev, goNext } from '../navigation/flow';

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

  const [data, setData] = useState({});
  const set = (key, value) => setData(prev => ({ ...prev, [key]: value }));
  const { Component } = TABS[tab];

  return (
    <WizardShell
      title="Drugs Given"
      tabs={TABS}
      activeIndex={tab}
      onTabChange={index => navigation.setParams({ tab: index })}
      onPrevFromFirst={() =>
        goPrev(navigation, 'IntraOperativeDrugGiven', route.params?.prev)
      }
      onFinish={() => goNext(navigation, 'IntraOperativeDrugGiven')}
      finishLabel="Next"
    >
      <Component data={data} set={set} />
    </WizardShell>
  );
}
