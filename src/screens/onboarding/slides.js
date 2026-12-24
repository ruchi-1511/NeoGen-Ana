import React from 'react';
import {
  Activity,
  HeartPulse,
  ShieldCheck,
  WifiOff,
} from 'lucide-react-native';
import {
  PreOpIllustration,
  IntraOpIllustration,
  RecoveryIllustration,
  OfflineIllustration,
} from '../../components/illustrations/TutorialIllustrations';

export const SLIDES = [
  {
    id: '1',
    badge: 'PRE-OPERATIVE ASSESSMENT',
    icon: Activity,
    tone: 'primary',
    title: 'Complete Pre-Op\nAssessment',
    description:
      'Record patient details, medical history, airway and Mallampati grade, systemic exams, investigations and ASA grade in one guided form.',
    renderIllustration: (w, active) => (
      <PreOpIllustration width={w * 0.92} height={255} active={active} />
    ),
  },
  {
    id: '2',
    badge: 'INTRA-OPERATIVE RECORD',
    icon: HeartPulse,
    tone: 'success',
    title: 'Anesthesia, Drugs\n& Vitals Chart',
    description:
      'Log the anesthesia plan, induction agents, regional blocks, drugs, fluids and blood, and chart ECG, BP and SpO2 readings as you record them.',
    renderIllustration: (w, active) => (
      <IntraOpIllustration width={w * 0.92} height={255} active={active} />
    ),
  },
  {
    id: '3',
    badge: 'RECOVERY & CASE CLOSE',
    icon: ShieldCheck,
    tone: 'accent',
    title: 'Recovery Score &\nSigned Case Report',
    description:
      'Score 7 recovery criteria out of 14, note post-op pain and complications, sign the case, then print or save the full report as PDF.',
    renderIllustration: (w, active) => (
      <RecoveryIllustration width={w * 0.92} height={255} active={active} />
    ),
  },
  {
    id: '4',
    badge: 'WORKS ANYWHERE',
    icon: WifiOff,
    tone: 'warning',
    title: 'Keep Working\nWithout Signal',
    description:
      'Open and fill cases offline in the OT. Your changes are kept on the phone and sync automatically when you are back online.',
    renderIllustration: (w, active) => (
      <OfflineIllustration width={w * 0.92} height={255} active={active} />
    ),
  },
];
