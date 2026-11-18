import React from 'react';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

/**
 * Pads its content by the system bars (status bar, notch, gesture bar) on the chosen `edges`.
 * Replaces the native `SafeAreaView`, which measured the bars after the first frame, so a freshly
 * opened screen showed its header under the status bar for a moment; the insets here come from
 * the provider (`initialWindowMetrics`) and are right from the first frame.
 */
export default function SafeArea({
  edges = ['top', 'right', 'bottom', 'left'],
  style,
  children,
  ...rest
}) {
  const insets = useSafeAreaInsets();
  return (
    <View
      {...rest}
      style={[
        style,
        {
          paddingTop: edges.includes('top') ? insets.top : 0,
          paddingRight: edges.includes('right') ? insets.right : 0,
          paddingBottom: edges.includes('bottom') ? insets.bottom : 0,
          paddingLeft: edges.includes('left') ? insets.left : 0,
        },
      ]}
    >
      {children}
    </View>
  );
}
