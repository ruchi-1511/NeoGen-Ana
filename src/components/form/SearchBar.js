import React, { useState } from 'react';
import { View, TextInput, TouchableOpacity } from 'react-native';
import { Search, X } from 'lucide-react-native';
import { useTheme } from '../../context/ThemeContext';
import { font } from '../../utils/typography';
import { radius } from '../../utils/theme';
import { placeholderColor } from '../../utils/colors';

export default function SearchBar({
  value,
  onChangeText,
  placeholder,
  accessibilityLabel,
  style,
  icon: Icon = Search,
  ...inputProps
}) {
  const { colors } = useTheme();
  const [focused, setFocused] = useState(false);

  return (
    <View
      className="flex-row items-center px-3"
      style={[
        {
          height: 40,
          backgroundColor: colors.surface,
          borderWidth: 1,
          borderColor: focused ? colors.primary : colors.border,
          borderRadius: radius.sm,
        },
        style,
      ]}
    >
      <Icon
        size={16}
        color={placeholderColor(colors)}
        style={{ marginRight: 8 }}
      />
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={placeholderColor(colors)}
        accessibilityLabel={accessibilityLabel || placeholder}
        {...inputProps}
        onFocus={event => {
          setFocused(true);
          inputProps.onFocus?.(event);
        }}
        onBlur={event => {
          setFocused(false);
          inputProps.onBlur?.(event);
        }}
        className="flex-1"
        style={{
          ...font(12.5, '500'),
          color: colors.textPrimary,
          paddingVertical: 0,
        }}
      />
      {value ? (
        <TouchableOpacity
          onPress={() => onChangeText('')}
          accessibilityRole="button"
          accessibilityLabel="Clear search"
          hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
        >
          <X size={16} color={placeholderColor(colors)} />
        </TouchableOpacity>
      ) : null}
    </View>
  );
}
