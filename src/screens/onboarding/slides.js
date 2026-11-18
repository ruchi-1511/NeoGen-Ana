import React from 'react';
import { Activity, HeartPulse, ShieldCheck } from 'lucide-react-native';
import {
  PreOpIllustration,
  IntraOpIllustration,
  RecoveryIllustration,
} from '../../components/illustrations/TutorialIllustrations';

export const SLIDES = [
  {
    id: '1',
    badge: 'PRE-OPERATIVE CARE',
    icon: Activity,
    tone: 'primary',
    title: 'Smart Digital\nPre-Op Records',
    description:
      'Digitally assess patient demographics, airway Mallampati grades, systemic exams, and ASA classifications in seconds.',
    renderIllustration: w => (
      <PreOpIllustration width={w * 0.92} height={255} />
    ),
  },
  {
    id: '2',
    badge: 'INTRA-OPERATIVE SURGERY',
    icon: HeartPulse,
    tone: 'success',
    title: 'Live Vitals &\nDrug Infusion Log',
    description:
      'Seamlessly track induction agents, regional blocks, surgical vital curves (ECG, BP, SpO2), and anesthesia elapsed time.',
    renderIllustration: w => (
      <IntraOpIllustration width={w * 0.92} height={255} />
    ),
  },
  {
    id: '3',
    badge: 'POST-OP & AUDIT COMPLIANCE',
    icon: ShieldCheck,
    tone: 'accent',
    title: 'Automated Recovery &\nAldrete Sign-Off',
    description:
      'Calculate 10-point Aldrete recovery scores automatically, assess discharge criteria, and sign off certified surgical cases.',
    renderIllustration: w => (
      <RecoveryIllustration width={w * 0.92} height={255} />
    ),
  },
];
