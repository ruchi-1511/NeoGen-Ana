import {
  Stethoscope,
  Activity,
  Syringe,
  Shield,
  Pill,
  TriangleAlert,
  Clock,
  ShieldAlert,
  Bandage,
  ClipboardCheck,
  MessageSquare,
  FileText,
} from 'lucide-react-native';

// Main tabs of a procedure case, in the same order as `STAGE_ORDER` (utils/caseProgress.js).
export const STAGES = [
  { route: 'PreOperative', label: 'Pre-Operative', icon: Stethoscope },
  { route: 'IntraOperative', label: 'Intra-Operative', icon: Activity },
  { route: 'RegionalAnesthesia', label: 'Regional', icon: Syringe },
  { route: 'GeneralAnesthesia', label: 'General', icon: Shield },
  { route: 'IntraOperativeDrugGiven', label: 'Drugs Given', icon: Pill },
  {
    route: 'IntraOperativeComplication',
    label: 'Complication',
    icon: TriangleAlert,
  },
  { route: 'DurationOfAnesthesia', label: 'Duration', icon: Clock },
  { route: 'PostOpCompManagement', label: 'Post-Op Comp', icon: ShieldAlert },
  { route: 'PostOpPainManagement', label: 'Post-Op Pain', icon: Bandage },
  { route: 'RecoveryCriteria', label: 'Recovery', icon: ClipboardCheck },
  { route: 'CommentAndClose', label: 'Comment', icon: MessageSquare },
  { route: 'Preview', label: 'Preview', icon: FileText },
];
