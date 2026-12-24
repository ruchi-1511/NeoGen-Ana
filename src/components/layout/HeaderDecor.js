import React from 'react';
import { Plus, Pill, Syringe, Stethoscope } from 'lucide-react-native';
import { useTheme } from '../../context/ThemeContext';
import useScreenFocused from '../../hooks/useScreenFocused';
import { DecorLayer, FloatingSet, RisingSet } from '../ui/MedicalDecor';

/** Main screens: plus signs, a pill, a syringe and a stethoscope drawn very lightly, each slowly floating. */
const PATTERN = [
  { icon: Plus, size: 14, place: { left: '17%', top: 8 }, delay: 0 },
  { icon: Pill, size: 16, place: { left: '26%', bottom: 6 }, delay: 2000 },
  { icon: Stethoscope, size: 14, place: { left: '49%', bottom: 2 }, delay: 3000 },
  { icon: Plus, size: 11, place: { right: '27%', bottom: 9 }, delay: 1000 },
  { icon: Syringe, size: 16, place: { right: '17%', top: 7 }, delay: 4000 },
];

/** Case screens: small plus signs rise like bubbles and fade out, a few at a time. */
const BUBBLES = [
  { size: 12, place: { left: '19%' }, delay: 0 },
  { size: 9, place: { left: '30%' }, delay: 1500 },
  { size: 9, place: { left: '48%' }, delay: 3400 },
  { size: 9, place: { right: '30%' }, delay: 2600 },
  { size: 12, place: { right: '19%' }, delay: 800 },
];

/** Faint artwork behind the header title. `kind` = 'pattern' (main screens) or 'plus' (case screens); anything else draws nothing. */
export default function HeaderDecor({ kind }) {
  const { colors } = useTheme();
  const focused = useScreenFocused();
  if (kind !== 'pattern' && kind !== 'plus') return null;
  return (
    <DecorLayer>
      {kind === 'pattern' ? (
        <FloatingSet items={PATTERN} color={colors.primary} active={focused} />
      ) : (
        <RisingSet items={BUBBLES} color={colors.primary} active={focused} />
      )}
    </DecorLayer>
  );
}
