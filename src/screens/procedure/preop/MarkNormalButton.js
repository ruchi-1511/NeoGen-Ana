import React from 'react';
import { CheckCheck } from 'lucide-react-native';
import ToneButton from '../../../components/ui/ToneButton';
import { useToast } from '../../../context/ToastContext';
import { useCase } from '../../../context/CaseContext';

// Normal findings of the General Examination (values as the old panel stored them).
export const GENERAL_NORMAL = {
  GE_GL: 'consciousoriented',
  GE_Tongue: 'pink',
  GE_Nail: 'pink',
  GE_Conjunctiva: 'pink',
  GE_Temperature: 'normal',
  GE_NeckVeins: 'no',
  GE_EdemaFeet: 'no',
  GE_Spine: 'normal',
  GE_Sciesa: 'white',
  GE_Obesity: 'no',
  GE_Peripheral_Pulsation: 'yes',
  GE_Peripheral_Pulse: 'good',
  GE_Allens_Test: 'negative',
  GE_Intubation: 'no',
  GE_NeckMovement: 'Normal',
};

// Normal findings of the Systemic Examination.
export const SYSTEMIC_NORMAL = {
  CVC_Cvs: 'Normal',
  RS_RespiratorySystem: 'Normal',
  AS_Abdomen: 'Soft',
  AS_GI_System: 'Normal',
  AS_Normal_Liver_Spleen: 'Non-Palpable',
  AS_Normal_Ascites: 'No',
  CNS_Cns: 'Conscious Oriented',
};

/**
 * "Mark all normal": fills the normal answer for every question not answered yet.
 * Answers already given are kept, so the doctor then only edits the exceptions.
 */
export default function MarkNormalButton({ data, set, answers }) {
  const toast = useToast();
  const { readOnly } = useCase();
  if (readOnly) return null;
  return (
    <ToneButton
      title="Mark all normal"
      tone="closed"
      icon={CheckCheck}
      onPress={() => {
        const empty = Object.keys(answers).filter(key => !data[key]);
        empty.forEach(key => set(key, answers[key]));
        toast.info(
          empty.length
            ? `Marked ${empty.length} answer${empty.length === 1 ? '' : 's'} as normal.`
            : 'Every question is already answered.',
        );
      }}
    />
  );
}
