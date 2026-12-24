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
import WizardShell from '../../../components/layout/WizardShell';
import ProfileTab, { AGE_MAX } from './ProfileTab';
import MedicalHistoryTab from './MedicalHistoryTab';
import PastOperationTab, { EMPTY_PAST_OP } from './PastOperationTab';
import PersonalHistoryTab from './PersonalHistoryTab';
import GeneralExamTab from './GeneralExamTab';
import SystemicExamTab from './SystemicExamTab';
import InvestigationTab from './InvestigationTab';
import AdviceTab from './AdviceTab';
import MedicineSheet from './MedicineSheet';
import { goNext } from '../../../navigation/flow';
import { useCase } from '../../../context/CaseContext';
import useDraft from '../common/useDraft';
import useLeaveGuard from '../../../hooks/useLeaveGuard';
import LoadingOverlay from '../../../components/feedback/LoadingOverlay';
import { useToast } from '../../../context/ToastContext';
import { required, compactErrors } from '../../../utils/validators';
import { checkRange, resolveKind } from '../../../utils/inputFormat';
import { useAuth } from '../../../context/AuthContext';
import { toApiDate, fromApiDate, todayDate } from '../../../utils/apiFormat';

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

const INITIAL_DATA = {};

// Pre-Operative owns these API fields (the other stages use other prefixes).
const OWNED =
  /^(PP|PMH|PHO|PH|GE|CVC|RS|AS|CNS)_|^POA_(NBM|ASA_|Procedure_Consent|Blood_Transfusion_Consent|Transfusion_|Anaesthesia_Risk_Consent|PreOperativeAdvice)/;
const isMedicineKey = key => /^PMH_.+_Medicine$/.test(key);
// Patient Profile fields the old panel required before it saved.
const REQUIRED = [
  ['PP_Name', 'Name'],
  ['PP_Age', 'Age'],
  ['PP_Age_Unit', 'Age unit'],
  ['PP_Sex', 'Gender'],
  ['PP_Weight', 'Weight'],
  ['PP_Height', 'Height'],
  ['PP_Id_No', 'Patient ID No'],
  ['PP_DateOfProcedure', 'Pre-op assessment date'],
];
// Values that cannot be right (age 999, weight 0) block Next on Patient Profile like a missing field.
const rangeOf = (kind, max) => resolveKind(kind, max != null ? { max } : undefined);
const outOfRange = data => ({
  PP_Age: checkRange(data.PP_Age, rangeOf('age', AGE_MAX[data.PP_Age_Unit] || 120)),
  PP_Weight: checkRange(data.PP_Weight, rangeOf('weight')),
  PP_Height: checkRange(data.PP_Height, rangeOf('height')),
});
const hasText = row => Object.values(row || {}).some(v => String(v || '').trim());

/** Splits a saved record into the screen's three pieces of state. */
function fromRecord(record, doctorName, hospitalName) {
  // A new case starts with today's date, the signed-in doctor and their hospital.
  const isNew = !record || !record.ID;
  const data = {
    ...INITIAL_DATA,
    PP_Anesthesiologist: doctorName || '',
    ...(isNew ? { PP_DateOfProcedure: todayDate(), PP_NameOfHospital: hospitalName || '' } : null),
  };
  const medicines = {};
  Object.keys(record || {}).forEach(key => {
    if (isMedicineKey(key)) {
      if (Array.isArray(record[key])) medicines[key] = record[key];
    } else if (OWNED.test(key) && record[key] !== null) {
      // Records written by other tools may hold numbers (age 32); inputs show text only.
      data[key] = typeof record[key] === 'number' ? String(record[key]) : record[key];
    }
  });
  if (data.PP_DateOfProcedure) data.PP_DateOfProcedure = fromApiDate(data.PP_DateOfProcedure);
  const ops = (Array.isArray(record?.passHostoryData) ? record.passHostoryData : []).map(op => ({
    ...op,
    DiagnosisDate: fromApiDate(op.DiagnosisDate),
  }));
  return { data, medicines, pastOps: ops.length ? ops : [EMPTY_PAST_OP] };
}

/** Builds the save fields from the screen's state. */
function toPayload(data, medicines, pastOps) {
  const out = {};
  Object.keys(data).forEach(key => {
    if (OWNED.test(key)) out[key] = data[key];
  });
  Object.keys(medicines).forEach(key => {
    out[key] = (medicines[key] || []).filter(hasText);
  });
  if (out.PP_DateOfProcedure) out.PP_DateOfProcedure = toApiDate(out.PP_DateOfProcedure);
  out.passHostoryData = pastOps
    .filter(hasText)
    .map(op => ({ ...op, DiagnosisDate: toApiDate(op.DiagnosisDate) }));
  return out;
}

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
  const { guard, dialog } = useLeaveGuard();
  const {
    setPatientName,
    caseKey,
    patientId,
    loadPatient,
    savePatient,
    setSaveFailedStage,
    record: savedRecord,
    readOnly,
  } = useCase();
  const toast = useToast();
  const { doctorName, user } = useAuth();
  const hospitalName = (user && user.hospital && user.hospital.name) || '';
  // The case whose record is in the form. Until it matches `caseKey` the case is loading, so the form
  // of the previous case (or an empty one) is never drawn behind the loader.
  const [loadedKey, setLoadedKey] = useState(patientId ? null : caseKey);
  const loading = Boolean(patientId) && loadedKey !== caseKey;
  const [errors, setErrors] = useState({});
  // Entries not saved yet stay on the phone (restored with a toast after a restart) until a save succeeds.
  const savedForm = fromRecord(savedRecord, doctorName, hospitalName);
  const { clear: clearDraft } = useDraft({
    stage: 'PreOperative',
    value: { data, pastOps, medicines },
    base: savedForm,
    reset: () => {
      setData(savedForm.data);
      setPastOps(savedForm.pastOps);
      setMedicines(savedForm.medicines);
    },
    apply: saved => {
      if (saved.data) setData(saved.data);
      if (saved.pastOps) setPastOps(saved.pastOps);
      if (saved.medicines) setMedicines(saved.medicines);
    },
  });

  // A new case clears the form; an existing one (opened from the Dashboard) loads its saved record.
  useEffect(() => {
    let alive = true;
    const apply = record => {
      const next = fromRecord(record, doctorName, hospitalName);
      setData(next.data);
      setMedicines(next.medicines);
      setPastOps(next.pastOps);
    };
    apply({});
    setErrors({});
    if (!patientId) {
      setLoadedKey(caseKey);
      return undefined;
    }
    loadPatient()
      .then(record => alive && apply(record))
      .catch(e => alive && toast.error(e.message || 'Could not load the patient.'))
      .finally(() => alive && setLoadedKey(caseKey));
    return () => {
      alive = false;
    };
    // Only a new case (caseKey) reloads; the saved patientId must not retrigger it.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [caseKey]);

  // The doctor's name can arrive after the form opened: fill it in while the field is still empty.
  useEffect(() => {
    if (doctorName && !patientId) {
      setData(prev => (prev.PP_Anesthesiologist ? prev : { ...prev, PP_Anesthesiologist: doctorName }));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [doctorName]);

  // Like the old panel: Patient Profile must be complete before anything is saved or left.
  // Shows the missing fields (on the Profile tab) and returns false when something is missing.
  const profileComplete = () => {
    const missing = Object.fromEntries(
      REQUIRED.map(([key, label]) => [key, required(data[key], label)]),
    );
    const wrong = outOfRange(data);
    const found = compactErrors(
      Object.fromEntries(Object.keys(missing).map(key => [key, missing[key] || wrong[key] || ''])),
    );
    setErrors(found);
    if (!Object.keys(found).length) return true;
    toast.error(
      Object.values(missing).some(Boolean)
        ? 'Please complete the Patient Profile.'
        : 'Please check the highlighted Patient Profile values.',
    );
    if (tab !== 0) navigation.setParams({ tab: 0 });
    return false;
  };

  const save = async isLast => {
    if (tab === 0 && !profileComplete()) return false;
    try {
      await savePatient(toPayload(data, medicines, pastOps));
      clearDraft();
      setSaveFailedStage('');
      if (isLast) toast.success('Pre-operative details saved.');
      return true;
    } catch (e) {
      setSaveFailedStage('PreOperative');
      toast.error(e.message || 'Could not save. Please try again.');
      return false;
    }
  };

  // The patient name typed on Patient Profile is shown under every procedure title.
  useEffect(() => {
    if (data.PP_Name) setPatientName(data.PP_Name);
  }, [data.PP_Name, setPatientName]);

  const set = (key, value) => {
    setData(prev => ({ ...prev, [key]: value }));
    setErrors(prev => (prev[key] ? { ...prev, [key]: undefined } : prev));
  };
  const { Component } = TABS[tab];

  return (
    <WizardShell
      title="Pre-Operative"
      tabs={TABS}
      activeIndex={tab}
      hidePrev={tab === 0}
      onTabChange={index => navigation.setParams({ tab: index })}
      // Leaving the case asks first when entries are not saved (a saved patient's stay as a draft).
      onPrevFromFirst={() =>
        guard(() => navigation.navigate(route.params?.from || 'Dashboard'))
      }
      onFinish={() => goNext(navigation, 'PreOperative')}
      beforeNext={save}
      readOnly={readOnly}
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
          <LoadingOverlay visible={loading} message="Loading patient" />
        </>
      }
    >
      {/* While the record loads, the loader covers the page: drawing the form then only costs time. */}
      {loading ? null : (
        <Component
          data={data}
          set={set}
          errors={errors}
          pastOps={pastOps}
          setPastOps={setPastOps}
          medicines={medicines}
          onAddMedicine={(title, key) => setSheet({ title, key })}
        />
      )}
    </WizardShell>
  );
}
