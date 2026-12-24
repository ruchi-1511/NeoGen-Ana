import React, { useRef, useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  Keyboard,
  ScrollView,
} from 'react-native';
import SafeAreaView from './SafeArea';
import {
  useNavigation,
  useRoute,
  useFocusEffect,
} from '@react-navigation/native';
import { useHardwareBack, stageApplies } from '../../navigation/flow';
import { ScrollToErrorContext } from './ScrollToError';
import {
  TrendingUp,
  ChevronLeft,
  ChevronRight,
  Check,
} from 'lucide-react-native';
import { useTheme } from '../../context/ThemeContext';
import { useCase } from '../../context/CaseContext';
import { font } from '../../utils/typography';
import { toneColors } from '../../utils/toneColors';
import { STAGES } from '../../navigation/stages';
import AppHeader from './AppHeader';
import StageMenu from './StageMenu';
import StepTabs from './StepTabs';
import ActionBar from './ActionBar';
import AppStatusBar from './AppStatusBar';
import KeyboardAvoider from './KeyboardAvoider';
import LoadingOverlay from '../feedback/LoadingOverlay';
import SaveRetryBar from '../feedback/SaveRetryBar';
import DraftBar from '../feedback/DraftBar';
import { useConfirm } from '../feedback/ConfirmDialog';
import useLeaveGuard from '../../hooks/useLeaveGuard';
import useScreenFocused from '../../hooks/useScreenFocused';
import { useToast } from '../../context/ToastContext';
import { ReadOnlyContext } from '../form/ReadOnlyContext';

const SAVED_TICK_MS = 400;

/**
 * Frame for multi-step procedure forms: header (title + patient name, and a button on the right
 * that opens the list of all stages), numbered tabs (the stage's own steps), scrolling content and
 * a pinned Prev / Graph / Next bar. Every stage and tab can be opened at any time.
 * `children` is the active tab's content.
 * `onPrevFromFirst` makes Prev on the first tab leave the wizard instead of being disabled.
 * `hidePrev` drops the Prev column (Pre-Operative's first step; the header arrow and Android back still leave).
 * `beforeNext` (async, returns false to stay) runs before Next / Finish moves on: Pre-Operative saves the record there.
 * `readOnly` (closed case) disables the inputs and shows a notice.
 * A new patient's case opens its tabs and stages step by step (`CaseContext.canOpen`, advanced by Next); an
 * existing patient's opens from any step. Steps not open yet are dimmed and cannot be tapped.
 * Without `tabs` it frames a single page: no tab strip, Prev / Next lead to the neighbouring pages.
 */
export default function WizardShell({
  title,
  tabs = [],
  activeIndex = 0,
  onTabChange,
  patientName,
  onPrevFromFirst,
  hidePrev = false,
  onFinish,
  beforeNext,
  readOnly = false,
  finishLabel,
  overlay,
  children,
}) {
  const { colors } = useTheme();
  const navigation = useNavigation();
  const route = useRoute();
  // Set when the screen was opened from another screen (not from the drawer).
  const from = route.params?.from;
  const scrollRef = useRef(null);
  const contentRef = useRef(null);
  const errorTimer = useRef(null);
  const errorY = useRef(null);
  const [keyboardOpen, setKeyboardOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  // After a save on Next, the Next button shows a green "Saved" tick for a moment before moving on.
  const [justSaved, setJustSaved] = useState(false);
  const caseState = useCase();
  const toast = useToast();
  const { guard, dialog: leaveDialog } = useLeaveGuard();
  const { confirm, dialog: confirmDialog } = useConfirm();
  const { doneStages, markStage, plan, canOpen, advance, resumeCase } = caseState;
  // Back on a case screen: leaving it with unsaved entries asks again.
  const focused = useScreenFocused();
  useEffect(() => {
    if (focused) resumeCase?.();
  }, [focused, resumeCase]);
  const graphTone = toneColors(colors, 'warning');
  const name = patientName || caseState.patientName;
  // A closed case (from the API) is read only on every stage.
  const closed = readOnly || caseState.readOnly;
  const cancelled = Boolean(caseState.cancelled);
  const stageIndex = STAGES.findIndex(stage => stage.route === route.name);

  // The Prev / Next bar is hidden while the keyboard is open, so the field being typed in gets the room.
  useEffect(() => {
    const show = Keyboard.addListener('keyboardDidShow', () =>
      setKeyboardOpen(true),
    );
    const hide = Keyboard.addListener('keyboardDidHide', () =>
      setKeyboardOpen(false),
    );
    return () => {
      show.remove();
      hide.remove();
    };
  }, []);

  // Every tab and every screen opens at the top: the ScrollView is keyed by the tab and by how many
  // times the screen was opened, so each new view starts as a fresh scroll view at offset 0
  // (scrolling the old one by code was not reliable).
  const [opened, setOpened] = useState(0);
  const firstFocus = useRef(true);
  useFocusEffect(
    useCallback(() => {
      if (firstFocus.current) firstFocus.current = false;
      else setOpened(n => n + 1);
    }, []),
  );

  // A field with a new submit-level error asks to be scrolled into view; the topmost one wins.
  const reportError = useCallback(node => {
    if (!contentRef.current || !node.measureLayout) return;
    node.measureLayout(
      contentRef.current,
      (_x, y) => {
        errorY.current = errorY.current == null ? y : Math.min(errorY.current, y);
        clearTimeout(errorTimer.current);
        errorTimer.current = setTimeout(() => {
          scrollRef.current?.scrollTo({
            y: Math.max(0, errorY.current - 8),
            animated: true,
          });
          errorY.current = null;
        }, 80);
      },
      () => {},
    );
  }, []);

  // The stage Prev returns to when a stage is opened from the menu, by plan of anesthesia.
  const openedFrom = target => {
    if (target === 'GeneralAnesthesia') {
      return plan === 'Regional' || !plan ? 'RegionalAnesthesia' : 'IntraOperative';
    }
    if (target === 'IntraOperativeDrugGiven') {
      if (plan === 'GA') return 'GeneralAnesthesia';
      if (plan === 'MAC') return 'IntraOperative';
    }
    return undefined;
  };
  const openStage = index => {
    const stage = STAGES[index];
    if (stage.route === route.name) return;
    navigation.navigate(stage.route, {
      tab: 0,
      from: undefined,
      prev: openedFrom(stage.route),
    });
  };
  const hasTabs = tabs.length > 0;
  const isFirst = !hasTabs || activeIndex === 0;
  const isLast = !hasTabs || activeIndex === tabs.length - 1;
  const lastLabel = finishLabel || (hasTabs ? 'Finish' : 'Next');

  // Android back: step to the previous tab first, then return to where the screen was opened from.
  // Leaving the case asks first when entries are not saved, like the header arrow.
  useHardwareBack(() => {
    if (hasTabs && activeIndex > 0) {
      onTabChange(activeIndex - 1);
      return true;
    }
    if (from) {
      guard(() => navigation.navigate(from));
      return true;
    }
    // Inside the flow the screen shows the drawer button, so Android back works like Prev.
    if (route.name !== 'PreOperative' && onPrevFromFirst) {
      onPrevFromFirst();
      return true;
    }
    // Pre-Operative opened from the menu: back leaves the case for the screen before it.
    if (route.name === 'PreOperative' && navigation.canGoBack()) {
      guard(() => navigation.goBack());
      return true;
    }
    return false;
  });

  const handlePrev = () =>
    isFirst ? onPrevFromFirst?.() : onTabChange(activeIndex - 1);
  // A save that failed leaves the Retry bar up: it saves the step again and stays on it.
  const handleRetry = async () => {
    if (saving || !beforeNext) return;
    setSaving(true);
    let ok = false;
    try {
      ok = await beforeNext(false);
    } finally {
      setSaving(false);
    }
    if (ok) toast.success('Saved.');
  };
  const handleNext = async () => {
    if (saving || justSaved) return;
    if (beforeNext && !closed) {
      setSaving(true);
      let ok = false;
      try {
        ok = await beforeNext(isLast);
      } finally {
        setSaving(false);
      }
      if (!ok) return;
      setJustSaved(true);
      await new Promise(resolve => setTimeout(resolve, SAVED_TICK_MS));
      setJustSaved(false);
    }
    // The step after this one opens for a new patient's case.
    advance(route.name, activeIndex, hasTabs ? tabs.length : 1);
    if (isLast) {
      markStage(route.name);
      onFinish?.();
    } else {
      onTabChange(activeIndex + 1);
    }
  };

  return (
    <View className="flex-1" style={{ backgroundColor: colors.surface }}>
      <AppStatusBar />

      <SafeAreaView
        edges={['top']}
        className="flex-1"
        style={{ backgroundColor: colors.surface }}
      >
        <AppHeader
          title={title}
          subtitle={name || 'New patient'}
          decor="plus"
          badge={{
            label: cancelled ? 'Cancelled' : closed ? 'Closed' : 'Open',
            tone: cancelled ? 'error' : closed ? 'success' : 'info',
          }}
          onBack={from ? () => guard(() => navigation.navigate(from)) : undefined}
          right={
            <StageMenu
              stages={STAGES}
              activeIndex={stageIndex}
              isDone={index =>
                caseState.readOnly || Boolean(doneStages[STAGES[index].route])
              }
              isDisabled={index =>
                !stageApplies(STAGES[index].route, plan) ||
                (STAGES[index].route !== route.name && !canOpen(STAGES[index].route, 0))
              }
              onSelect={openStage}
            />
          }
        />
        {hasTabs ? (
          <StepTabs
            tabs={tabs}
            activeIndex={activeIndex}
            onChange={onTabChange}
            isDisabled={index => index !== activeIndex && !canOpen(route.name, index)}
          />
        ) : null}

        {caseState.saveFailedStage === route.name && !closed ? (
          <SaveRetryBar onRetry={handleRetry} />
        ) : null}

        {caseState.restoredStages[route.name] && !closed ? (
          <DraftBar
            onDiscard={() =>
              confirm({
                title: 'Discard these entries?',
                message:
                  'The restored entries on this step are removed and the step goes back to what is saved.',
                confirmLabel: 'Discard',
                onConfirm: caseState.restoredStages[route.name],
              })
            }
          />
        ) : null}

        <KeyboardAvoider>
          {React.createElement(
            ScrollView,
            {
              key: `${activeIndex}-${opened}`,
              ref: scrollRef,
              style: { flex: 1 },
              contentContainerStyle: {
                paddingHorizontal: 16,
                paddingTop: 12,
                paddingBottom: 24,
              },
              showsVerticalScrollIndicator: false,
              keyboardShouldPersistTaps: 'handled',
            },
            <ScrollToErrorContext.Provider value={reportError}>
            {closed ? (
              <Text
                style={{
                  ...font(12, '600'),
                  color: colors.textSecondary,
                  marginBottom: 12,
                }}
              >
                {`This case is ${cancelled ? 'cancelled' : 'closed'}, so it is read only.`}
              </Text>
            ) : null}
            <View
              ref={contentRef}
              collapsable={false}
              pointerEvents={closed ? 'none' : 'auto'}
            >
              <ReadOnlyContext.Provider value={closed}>{children}</ReadOnlyContext.Provider>
            </View>
            </ScrollToErrorContext.Provider>,
          )}

          {/* Prev / Graph / Next stay pinned in one floating card so the wizard is reachable from any scroll position. */}
          {keyboardOpen ? null : (
            <ActionBar
              actions={[
                ...(hidePrev
                  ? []
                  : [
                      {
                        label: 'Prev',
                        icon: ChevronLeft,
                        color: colors.primary,
                        disabled: isFirst && !onPrevFromFirst,
                        onPress: handlePrev,
                      },
                    ]),
                {
                  label: 'Chart',
                  icon: TrendingUp,
                  color: graphTone.color,
                  accessibilityLabel: 'Monitoring graph',
                  onPress: () =>
                    navigation.navigate('MonitoringGraph', {
                      from: route.name,
                    }),
                },
                {
                  label: justSaved ? 'Saved' : isLast ? lastLabel : 'Next',
                  icon: justSaved || (isLast && lastLabel !== 'Next') ? Check : ChevronRight,
                  color: justSaved ? colors.closed : colors.primary,
                  weight: isLast && lastLabel.length > 6 ? 1.7 : 1,
                  onPress: handleNext,
                },
              ]}
            />
          )}
        </KeyboardAvoider>
      </SafeAreaView>

      <LoadingOverlay visible={saving} message="Saving" />
      {leaveDialog}
      {confirmDialog}
      {overlay}
    </View>
  );
}
