import { useCallback } from 'react';
import { BackHandler } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { useDrawerStatus } from '@react-navigation/drawer';
import { STAGE_ORDER } from '../utils/caseProgress';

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

/**
 * Whether a stage is part of the case for this plan of anesthesia ('GA', 'Regional', 'MAC', or ''
 * while none is chosen). GA skips Regional; MAC skips Regional and General; a failed regional
 * block still reaches General, so General stays for Regional.
 */
export function stageApplies(route, plan) {
  if (route === 'RegionalAnesthesia') return plan !== 'GA' && plan !== 'MAC';
  if (route === 'GeneralAnesthesia') return plan !== 'MAC';
  return true;
}

/** The stage after `route` that is part of the case for this plan (null after the last). */
export function nextStageRoute(route, plan) {
  const rest = STAGE_ORDER.slice(STAGE_ORDER.indexOf(route) + 1);
  return rest.find(stage => stageApplies(stage, plan)) || null;
}

/** Where Intra-Operative's Finish leads: General for GA, Regional for Regional, Drugs Given for MAC. */
export function afterIntraOp(navigation, plan) {
  if (plan === 'GA') {
    navigation.navigate('GeneralAnesthesia', { tab: 0, from: undefined, prev: 'IntraOperative' });
  } else if (plan === 'MAC') {
    navigation.navigate('IntraOperativeDrugGiven', { tab: 0, from: undefined, prev: 'IntraOperative' });
  } else {
    navigation.navigate('RegionalAnesthesia', { tab: 0, from: undefined, prev: undefined });
  }
}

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
