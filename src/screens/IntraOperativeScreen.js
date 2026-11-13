import React, { useState } from 'react';
import {
  ClipboardCheck,
  Timer,
  Pill,
  Syringe,
  Activity,
} from 'lucide-react-native';
import WizardShell from '../components/WizardShell';
import AssessmentTab from './intraop/AssessmentTab';
import PlanTab from './intraop/PlanTab';
import PremedicationTab from './intraop/PremedicationTab';
import ProcedureTab from './intraop/ProcedureTab';
import MonitoringTab from './intraop/MonitoringTab';
import { goPrev, goNext } from '../navigation/flow';

// Tabs and field names follow the old admin panel's Intra Operative Management page.
const TABS = [
  {
    label: 'Pre-Op Assessment',
    icon: ClipboardCheck,
    Component: AssessmentTab,
  },
  { label: 'Plan Of Anesthesia', icon: Timer, Component: PlanTab },
  { label: 'Premedication', icon: Pill, Component: PremedicationTab },
  { label: 'Pre Operative Procedure', icon: Syringe, Component: ProcedureTab },
  { label: 'Monitoring Selection', icon: Activity, Component: MonitoringTab },
];

export default function IntraOperativeScreen({ navigation, route }) {
  // The drawer reads the same `tab` param to highlight the active item.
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
      title="Intra Operative"
      tabs={TABS}
      activeIndex={tab}
      onTabChange={index => navigation.setParams({ tab: index })}
      patientName={data.PP_Name}
      onPrevFromFirst={() =>
        goPrev(navigation, 'IntraOperative', route.params?.prev)
      }
      onFinish={() => goNext(navigation, 'IntraOperative')}
      finishLabel="Next"
    >
      <Component data={data} set={set} />
    </WizardShell>
  );
}
