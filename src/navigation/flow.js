import { useCallback } from 'react';
import { BackHandler } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { useDrawerStatus } from '@react-navigation/drawer';

// Procedure screens in the order the Next button walks them.
export const FLOW = [
  'PreOperative',
  'IntraOperative',
  'RegionalAnesthesia',
  'IntraOperativeDrugGiven',
  'IntraOperativeComplication',
  'DurationOfAnesthesia',
  'PostOpCompManagement',
  'PostOpPainManagement',
  'RecoveryCriteria',
  'CommentAndClose',
  'Preview',
];

// Screens with tabs: going Prev lands on their last tab.
const LAST_TAB = {
  PreOperative: 7,
  IntraOperative: 4,
  IntraOperativeDrugGiven: 3,
};

/**
 * Next: open the following screen. Screens inside the procedure flow keep the drawer button
 * (their Prev button leads back), so `from` and `prev` are cleared. Only the entry screen
 * (Pre-Operative opened from Dashboard or Search Procedure) gets `from` and a back arrow.
 */
export function goNext(navigation, current) {
  navigation.navigate(FLOW[FLOW.indexOf(current) + 1], {
    tab: 0,
    from: undefined,
    prev: undefined,
  });
}

/**
 * Prev: return to `prev` (set when a screen was reached out of order, e.g. Regional -> General)
 * or the previous step. Params are merged so the target keeps its own `from`.
 */
export function goPrev(navigation, current, prev) {
  const target = prev || FLOW[FLOW.indexOf(current) - 1];
  const params =
    LAST_TAB[target] !== undefined ? { tab: LAST_TAB[target] } : {};
  navigation.navigate(target, params, { merge: true });
}

/**
 * Android back button for a focused screen. `handler` returns true when it handled the press;
 * it is skipped while the drawer is open so the drawer closes first.
 */
export function useHardwareBack(handler) {
  const drawerStatus = useDrawerStatus();

  useFocusEffect(
    useCallback(() => {
      const subscription = BackHandler.addEventListener(
        'hardwareBackPress',
        () => (drawerStatus === 'open' ? false : handler()),
      );
      return () => subscription.remove();
    }, [handler, drawerStatus]),
  );
}
