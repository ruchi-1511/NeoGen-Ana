import React from 'react';
import { Text, TouchableOpacity } from 'react-native';
import { Lock, TriangleAlert, ChevronRight, Wallet } from 'lucide-react-native';
import { useTheme } from '../../context/ThemeContext';
import { toneColors } from '../../utils/toneColors';
import { font } from '../../utils/typography';
import { radius } from '../../utils/theme';

const toneOf = level => (level === 'out' ? 'error' : 'warning');

/**
 * Full-width strip under the Start New Procedure header: red "paused" when no credits are left,
 * amber when only a few are. "Details" opens the credits on Profile.
 */
export function CreditStrip({ notice, onDetails }) {
  const { colors } = useTheme();
  if (!notice) return null;
  const tone = toneColors(colors, toneOf(notice.level));
  const Icon = notice.level === 'out' ? Lock : TriangleAlert;
  return (
    <TouchableOpacity
      onPress={onDetails}
      activeOpacity={0.75}
      accessibilityRole="button"
      accessibilityLabel={`${notice.text} Show credit details`}
      className="flex-row items-center"
      style={{
        minHeight: 44,
        paddingHorizontal: 16,
        paddingVertical: 8,
        backgroundColor: tone.bg,
        borderBottomWidth: 1,
        borderBottomColor: tone.border,
      }}
    >
      <Icon size={15} color={tone.color} strokeWidth={2.4} />
      <Text
        style={{ ...font(12.5, '600'), flex: 1, marginHorizontal: 8, color: tone.color }}
      >
        {notice.text}
      </Text>
      <Text style={{ ...font(12.5, '700'), color: tone.color }}>Details</Text>
      <ChevronRight size={15} color={tone.color} strokeWidth={2.4} />
    </TouchableOpacity>
  );
}

/** Red "0 credits" pill that takes the New Procedure button's place while no credits are left. */
export function NoCreditsPill({ remaining = 0, onPress }) {
  const { colors } = useTheme();
  const tone = toneColors(colors, 'error');
  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.75}
      hitSlop={{ top: 8, bottom: 8, left: 6, right: 6 }}
      accessibilityRole="button"
      accessibilityLabel={`${remaining} credits left. Show credit details`}
      className="flex-row items-center"
      style={{
        flexShrink: 0,
        paddingHorizontal: 10,
        paddingVertical: 6,
        borderRadius: radius.pill,
        borderWidth: 1,
        borderColor: tone.border,
        backgroundColor: tone.bg,
      }}
    >
      <Wallet size={14} color={tone.color} strokeWidth={2.4} />
      <Text style={{ ...font(12, '700'), marginLeft: 5, color: tone.color }}>
        {`${remaining} credits`}
      </Text>
    </TouchableOpacity>
  );
}
