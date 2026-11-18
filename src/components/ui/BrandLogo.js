import React from 'react';
import { Image } from 'react-native';
import { useTheme } from '../../context/ThemeContext';

/** NeoGenAna logo. Dark mode uses a variant with light lettering (same shape, transparent). */
export default function BrandLogo({ width = 170, height = 44 }) {
  const { isDark } = useTheme();
  return (
    <Image
      source={
        isDark
          ? require('../../assets/images/neogenana-logo-dark.png')
          : require('../../assets/images/neogenana-logo.png')
      }
      style={{ width, height }}
      resizeMode="contain"
      accessibilityLabel="NeoGenAna logo"
    />
  );
}
