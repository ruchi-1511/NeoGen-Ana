import React from 'react';
import { Text } from 'react-native';

const STAR = /\s\*$/;

/**
 * Label text where a trailing " *" (required field) is drawn in the error red.
 * Use it as the child of the label's `<Text>`; the label keeps its own style.
 */
export function withRequiredStar(label, color) {
  if (typeof label !== 'string' || !STAR.test(label)) return label;
  return (
    <>
      {label.replace(STAR, '')}
      <Text style={{ color }}> *</Text>
    </>
  );
}

/** The label without its required star (for sheet titles and screen readers). */
export const stripStar = label =>
  typeof label === 'string' ? label.replace(STAR, '') : label;
