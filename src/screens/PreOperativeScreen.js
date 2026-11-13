import React, { useState, useEffect } from 'react';
import {
  UserRound,
  FileClock,
  Scissors,
  ClipboardList,
  Stethoscope,
  HeartPulse,
  Microscope,
  FileCheck,
} from 'lucide-react-native';
import WizardShell from '../components/WizardShell';
import ProfileTab from './preop/ProfileTab';
import MedicalHistoryTab from './preop/MedicalHistoryTab';
import PastOperationTab, { EMPTY_PAST_OP } from './preop/PastOperationTab';
import PersonalHistoryTab from './preop/PersonalHistoryTab';
import GeneralExamTab from './preop/GeneralExamTab';
import SystemicExamTab from './preop/SystemicExamTab';
import InvestigationTab from './preop/InvestigationTab';
import AdviceTab from './preop/AdviceTab';
import MedicineSheet from './preop/MedicineSheet';
import { goNext } from '../navigation/flow';
import { useCase } from '../context/CaseContext';
import { useConfirm } from '../components/ConfirmDialog';

// Tabs and field names follow the old admin panel's Pre-Operative Procedure page.
const TABS = [
  { label: 'Patient Profile', icon: UserRound, Component: ProfileTab },
  { label: 'Medical History', icon: FileClock, Component: MedicalHistoryTab },
  { label: 'Past Operations', icon: Scissors, Component: PastOperationTab },
  {
    label: 'Personal History',
    icon: ClipboardList,
    Component: PersonalHistoryTab,
  },
  { label: 'General Exam', icon: Stethoscope, Component: GeneralExamTab },
  { label: 'Systemic Exam', icon: HeartPulse, Component: SystemicExamTab },
  { label: 'Investigation', icon: Microscope, Component: InvestigationTab },
  { label: 'Advice', icon: FileCheck, Component: AdviceTab },
];

const INITIAL_DATA = {
  PP_Anesthesiologist: 'Dr. Suriya',
  CVC_HeartSounds: 'S1;s2 present',
};

export default function PreOperativeScreen({ navigation, route }) {
  // The drawer reads the same `tab` param to highlight the active sub-item.
  const requested = Number(route?.params?.tab);
  const tab =
    Number.isInteger(requested) && requested >= 0 && requested < TABS.length
      ? requested
      : 0;

  const [data, setData] = useState(INITIAL_DATA);
  const [pastOps, setPastOps] = useState([EMPTY_PAST_OP]);
  const [medicines, setMedicines] = useState({});
  const [sheet, setSheet] = useState(null);
  const { confirm, dialog } = useConfirm();
  const { setPatientName } = useCase();

  // The patient name typed on Patient Profile is shown under every procedure title.
  useEffect(() => {
    if (data.PP_Name) setPatientName(data.PP_Name);
  }, [data.PP_Name, setPatientName]);

  const set = (key, value) => setData(prev => ({ ...prev, [key]: value }));
  const { Component } = TABS[tab];

  return (
    <WizardShell
      title="Pre-Operative"
      tabs={TABS}
      activeIndex={tab}
      hidePrev={tab === 0}
      onTabChange={index => navigation.setParams({ tab: index })}
      onPrevFromFirst={() => {
        const leave = () =>
          navigation.navigate(route.params?.from || 'Dashboard');
        // Nothing typed yet: leave straight away.
        if (Object.keys(data).length <= Object.keys(INITIAL_DATA).length) {
          leave();
          return;
        }
        confirm({
          title: 'Leave this case?',
          message: 'The details you entered stay on this screen as a draft.',
          confirmLabel: 'Leave',
          tone: 'primary',
          onConfirm: leave,
        });
      }}
      onFinish={() => goNext(navigation, 'PreOperative')}
      overlay={
        <>
          {sheet ? (
            <MedicineSheet
              title={`${sheet.title} medicines`}
              rows={medicines[sheet.key]}
              onClose={() => setSheet(null)}
              onSave={rows => {
                setMedicines(prev => ({ ...prev, [sheet.key]: rows }));
                setSheet(null);
              }}
            />
          ) : null}
          {dialog}
        </>
      }
    >
      <Component
        data={data}
        set={set}
        pastOps={pastOps}
        setPastOps={setPastOps}
        medicines={medicines}
        onAddMedicine={(title, key) => setSheet({ title, key })}
      />
    </WizardShell>
  );
}
