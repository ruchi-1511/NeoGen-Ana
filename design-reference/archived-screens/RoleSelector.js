import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { ShieldCheck, Stethoscope, Check } from 'lucide-react-native';
import { useTheme } from '../context/ThemeContext';
import { font } from '../utils/typography';
import { radius } from '../utils/theme';

const ROLES = [
  { key: 'Admin', icon: ShieldCheck, note: 'Manages team and credits' },
  { key: 'Doctor', icon: Stethoscope, note: 'Creates and runs procedures' },
];

/** Two selectable role cards (Admin / Doctor). */
export default function RoleSelector({ value, onChange, error }) {
  const { colors } = useTheme();

  const t = {
    fg: colors.primaryDark,
    accent: colors.primary,
    bg: colors.primarySoft,
  };

  return (
    <View style={{ marginBottom: 10 }}>
      <Text
        style={{
          ...font(12, '700'),
          letterSpacing: 0.4,
          textTransform: 'uppercase',
          color: error ? colors.error : colors.primaryDark,
          marginBottom: 6,
        }}
      >
        Role *
      </Text>

      <View className="flex-row" style={{ gap: 10 }}>
        {ROLES.map(role => {
          const selected = value === role.key;
          const Icon = role.icon;
          return (
            <TouchableOpacity
              key={role.key}
              onPress={() => onChange(role.key)}
              activeOpacity={0.8}
              accessibilityRole="button"
              accessibilityLabel={`Role ${role.key}`}
              accessibilityState={{ selected }}
              className="flex-1"
              style={{
                padding: 12,
                borderRadius: radius.md,
                borderWidth: selected ? 1.5 : 1,
                borderColor: selected
                  ? t.accent
                  : error
                  ? colors.error
                  : colors.border,
                backgroundColor: selected ? t.bg : colors.surface,
              }}
            >
              <View
                className="flex-row items-center justify-between"
                style={{ marginBottom: 8 }}
              >
                <View
                  className="items-center justify-center"
                  style={{
                    width: 34,
                    height: 34,
                    borderRadius: 10,
                    backgroundColor: selected ? t.accent : colors.surfaceAlt,
                  }}
                >
                  <Icon
                    size={18}
                    color={selected ? colors.textOnPrimary : colors.textMuted}
                    strokeWidth={2.4}
                  />
                </View>
                {selected ? (
                  <View
                    className="items-center justify-center"
                    style={{
                      width: 20,
                      height: 20,
                      borderRadius: 10,
                      backgroundColor: t.accent,
                    }}
                  >
                    <Check
                      size={12}
                      color={colors.textOnPrimary}
                      strokeWidth={3}
                    />
                  </View>
                ) : null}
              </View>
              <Text
                style={{
                  ...font(14, '700'),
                  color: selected ? t.fg : colors.textPrimary,
                }}
              >
                {role.key}
              </Text>
              <Text
                style={{
                  ...font(11.5, '400'),
                  color: colors.textSecondary,
                  marginTop: 2,
                }}
              >
                {role.note}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {error ? (
        <Text
          style={{
            ...font(11, '500'),
            color: colors.error,
            marginTop: 4,
            marginLeft: 2,
          }}
        >
          {error}
        </Text>
      ) : null}
    </View>
  );
}
