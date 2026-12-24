import { createContext, useContext, useEffect, useState } from 'react';
import * as Native from '@react-navigation/native';

// Tests often mock '@react-navigation/native' without NavigationContext; fall back to an empty context.
const NoNavigation = createContext(undefined);
const NavigationContext = Native.NavigationContext || NoNavigation;

/**
 * True while the screen this component sits in is in front. Drawer screens stay mounted when you
 * leave them, so looping decorations use this to stop out of sight. Outside a navigator it is true.
 */
export default function useScreenFocused() {
  const navigation = useContext(NavigationContext);
  const [focused, setFocused] = useState(() =>
    navigation && navigation.isFocused ? navigation.isFocused() : true,
  );
  useEffect(() => {
    if (!navigation || !navigation.addListener) return undefined;
    const offFocus = navigation.addListener('focus', () => setFocused(true));
    const offBlur = navigation.addListener('blur', () => setFocused(false));
    setFocused(navigation.isFocused());
    return () => {
      offFocus();
      offBlur();
    };
  }, [navigation]);
  return focused;
}
