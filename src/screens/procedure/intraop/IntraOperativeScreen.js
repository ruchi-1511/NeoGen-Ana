import React, { useState } from 'react';
import {
  ClipboardCheck,
  Timer,
  Pill,
  Syringe,
  Activity,
} from 'lucide-react-native';
import WizardShell from '../../../components/layout/WizardShell';
import AssessmentTab from './AssessmentTab';
import PlanTab from './PlanTab';
import PremedicationTab from './PremedicationTab';
import ProcedureTab from './ProcedureTab';
import MonitoringTab from './MonitoringTab';
import { goPrev, afterIntraOp } from '../../../navigation/flow';
import { useToast } from '../../../context/ToastContext';
import useStageForm from '../common/useStageForm';
import { fromRecord, toPayload } from './apiMap';
import { todayDate } from '../../../utils/apiFormat';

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

  // Loads from and saves to the shared case record (`/patient/open`, `/patient/save`).
  const { data, set: setField, save } = useStageForm({
    fromRecord,
    toPayload,
    initial: { POA_DOO: todayDate() },
  });
  const toast = useToast();
  const [errors, setErrors] = useState({});
  const { Component } = TABS[tab];

  const set = (key, value) => {
    setField(key, value);
    setErrors(prev => (prev[key] ? { ...prev, [key]: undefined } : prev));
  };

  // The plan of anesthesia decides where the case goes next, so it is required.
  const planChosen = () => {
    if (data.POA_TypeofAnesthesia) return true;
    setErrors({ POA_TypeofAnesthesia: 'Choose the type of anesthesia' });
    toast.error('Please choose the type of anesthesia.');
    navigation.setParams({ tab: 1 });
    return false;
  };
  const beforeNext = async isLast => {
    if ((tab === 1 || isLast) && !planChosen()) return false;
    return save(isLast);
  };

  return (
    <WizardShell
      title="Intra Operative"
      tabs={TABS}
      activeIndex={tab}
      onTabChange={index => navigation.setParams({ tab: index })}
      onPrevFromFirst={() =>
        goPrev(navigation, 'IntraOperative', route.params?.prev)
      }
      onFinish={() => afterIntraOp(navigation, data.POA_TypeofAnesthesia)}
      beforeNext={beforeNext}
      finishLabel="Next"
    >
      <Component data={data} set={set} errors={errors} />
    </WizardShell>
  );
}
