import React, { useRef, useEffect, useState } from 'react';
import {
  View,
  ScrollView,
  KeyboardAvoidingView,
  Keyboard,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useHardwareBack } from '../navigation/flow';
import {
  TrendingUp,
  ChevronLeft,
  ChevronRight,
  Check,
} from 'lucide-react-native';
import { useTheme } from '../context/ThemeContext';
import { useCase } from '../context/CaseContext';
import { toneColors } from '../utils/toneColors';
import { STAGES } from '../navigation/stages';
import AppHeader from './AppHeader';
import StageMenu from './StageMenu';
import StepTabs from './StepTabs';
import ActionBar from './ActionBar';
import AppStatusBar from './AppStatusBar';

/**
 * Frame for multi-step procedure forms: header (title + patient name, and a button on the right
 * that opens the list of all stages), numbered tabs (the stage's own steps), scrolling content and
 * a pinned Prev / Graph / Next bar. Every stage and tab can be opened at any time.
 * `children` is the active tab's content.
 * `onPrevFromFirst` makes Prev on the first tab leave the wizard instead of being disabled.
 * `hidePrev` drops the Prev column (Pre-Operative's first step; the header arrow and Android back still leave).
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
  const [keyboardOpen, setKeyboardOpen] = useState(false);
  const caseState = useCase();
  const { doneStages, markStage, visit } = caseState;
  const graphTone = toneColors(colors, 'warning');
  const name = patientName || caseState.patientName;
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

  useEffect(() => {
    scrollRef.current?.scrollTo({ y: 0, animated: false });
  }, [activeIndex]);

  // The Procedure drawer row reopens the stage the doctor was last on.
  useEffect(() => {
    visit(route.name);
  }, [visit, route.name]);

  const openStage = index => {
    const stage = STAGES[index];
    if (stage.route === route.name) return;
    navigation.navigate(stage.route, {
      tab: 0,
      from: undefined,
      prev:
        stage.route === 'GeneralAnesthesia' ? 'RegionalAnesthesia' : undefined,
    });
  };
  const hasTabs = tabs.length > 0;
  const isFirst = !hasTabs || activeIndex === 0;
  const isLast = !hasTabs || activeIndex === tabs.length - 1;
  const lastLabel = finishLabel || (hasTabs ? 'Finish' : 'Next');

  // Android back: step to the previous tab first, then return to where the screen was opened from.
  useHardwareBack(() => {
    if (hasTabs && activeIndex > 0) {
      onTabChange(activeIndex - 1);
      return true;
    }
    if (from) {
      navigation.navigate(from);
      return true;
    }
    // Inside the flow the screen shows the drawer button, so Android back works like Prev.
    if (route.name !== 'PreOperative' && onPrevFromFirst) {
      onPrevFromFirst();
      return true;
    }
    return false;
  });

  const handlePrev = () =>
    isFirst ? onPrevFromFirst?.() : onTabChange(activeIndex - 1);
  const handleNext = () => {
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
          onBack={from ? () => navigation.navigate(from) : undefined}
          right={
            <StageMenu
              stages={STAGES}
              activeIndex={stageIndex}
              isDone={index => Boolean(doneStages[STAGES[index].route])}
              onSelect={openStage}
            />
          }
        />
        {hasTabs ? (
          <StepTabs
            tabs={tabs}
            activeIndex={activeIndex}
            onChange={onTabChange}
          />
        ) : null}

        <KeyboardAvoidingView className="flex-1" behavior="padding">
          <ScrollView
            ref={scrollRef}
            className="flex-1"
            contentContainerStyle={{
              paddingHorizontal: 16,
              paddingTop: 12,
              paddingBottom: 24,
            }}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
          >
            {children}
          </ScrollView>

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
                  label: isLast ? lastLabel : 'Next',
                  icon: isLast && lastLabel !== 'Next' ? Check : ChevronRight,
                  color: colors.primary,
                  weight: isLast && lastLabel.length > 6 ? 1.7 : 1,
                  onPress: handleNext,
                },
              ]}
            />
          )}
        </KeyboardAvoidingView>
      </SafeAreaView>

      {overlay}
    </View>
  );
}
