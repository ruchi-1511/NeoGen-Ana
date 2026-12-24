import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Modal,
  Animated,
  ScrollView,
  useWindowDimensions,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LayoutGrid, Check } from 'lucide-react-native';
import { useTheme } from '../../context/ThemeContext';
import { font } from '../../utils/typography';
import { radius, shadow } from '../../utils/theme';
import { HeaderIconButton } from './AppHeader';
import { SheetBackdrop } from './SheetHeader';
import Reanimated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withTiming,
  cancelAnimation,
  Easing,
} from 'react-native-reanimated';

const HEADER_HEIGHT = 58;
const MARGIN = 12;
const CARD_WIDTH = 248;
const ROW_HEIGHT = 46;
const DOT = 26;

/** Soft halo behind the current stage's ring that slowly grows and shrinks while the menu is open. */
function BreathingHalo({ color }) {
  const breath = useSharedValue(0);
  useEffect(() => {
    breath.value = withRepeat(
      withTiming(1, { duration: 1100, easing: Easing.inOut(Easing.quad) }),
      -1,
      true,
    );
    return () => cancelAnimation(breath);
  }, [breath]);
  const halo = useAnimatedStyle(() => ({
    opacity: 0.9 - 0.4 * breath.value,
    transform: [{ scale: 1 + 0.4 * breath.value }],
  }));
  return (
    <Reanimated.View
      pointerEvents="none"
      style={[
        {
          position: 'absolute',
          width: DOT,
          height: DOT,
          borderRadius: DOT / 2,
          backgroundColor: color,
        },
        halo,
      ]}
    />
  );
}

/**
 * Header button for a procedure case. It opens a narrow card under the button (right aligned,
 * not full width) that shows the case as a vertical timeline: one dot per stage joined by a line,
 * green with a check when done, an outlined (unfilled) primary ring on the current stage, hollow numbered dots
 * for the rest. Rows are not boxed. Tapping a stage calls `onSelect(index)`.
 * `stages` is `[{ label, icon }]`.
 */
export default function StageMenu({
  stages,
  activeIndex,
  isDone,
  isDisabled,
  onSelect,
}) {
  const { colors } = useTheme();
  const { width, height } = useWindowDimensions();
  const { top, bottom } = useSafeAreaInsets();
  const [open, setOpen] = useState(false);
  const fade = useRef(new Animated.Value(0)).current;
  const cardWidth = Math.min(CARD_WIDTH, width - MARGIN * 2);
  const listMax = height - top - bottom - HEADER_HEIGHT - 120;
  const doneCount = stages.filter((_, index) => isDone(index)).length;

  useEffect(() => {
    if (open) {
      fade.setValue(0);
      Animated.timing(fade, {
        toValue: 1,
        duration: 160,
        useNativeDriver: true,
      }).start();
    }
  }, [open, fade]);

  const close = after => {
    Animated.timing(fade, {
      toValue: 0,
      duration: 120,
      useNativeDriver: true,
    }).start(() => {
      setOpen(false);
      if (typeof after === 'function') after();
    });
  };

  return (
    <>
      <HeaderIconButton
        onPress={() => setOpen(true)}
        accessibilityLabel="Open procedure stages"
      >
        <LayoutGrid size={19} color={colors.primaryDark} strokeWidth={2.4} />
      </HeaderIconButton>

      <Modal
        visible={open}
        transparent
        statusBarTranslucent
        animationType="none"
        onRequestClose={() => close()}
      >
        <View style={{ flex: 1 }}>
          <SheetBackdrop onPress={() => close()} />
          <Animated.View
            style={[
              {
                position: 'absolute',
                top: top + HEADER_HEIGHT - 4,
                right: MARGIN,
                width: cardWidth,
                paddingTop: 14,
                paddingBottom: 10,
                paddingHorizontal: 14,
                borderRadius: radius.lg,
                borderWidth: 1,
                borderColor: colors.border,
                backgroundColor: colors.surface,
                opacity: fade,
                transform: [
                  {
                    translateY: fade.interpolate({
                      inputRange: [0, 1],
                      outputRange: [-8, 0],
                    }),
                  },
                ],
              },
              shadow(colors.shadow, 'lg'),
            ]}
          >
            <View
              className="flex-row items-baseline justify-between"
              style={{ marginBottom: 10 }}
            >
              <Text style={{ ...font(14, '700'), color: colors.textPrimary }}>
                Case progress
              </Text>
              <Text style={{ ...font(12, '700'), color: colors.primaryDark }}>
                {doneCount}/{stages.length}
              </Text>
            </View>

            {/* The scroll area clips at its edges: it reaches 8 px into the card padding (and pads its
                content back) so the current stage's breathing halo is never cut on the left. */}
            <ScrollView
              style={{ maxHeight: listMax, marginHorizontal: -8 }}
              contentContainerStyle={{ paddingHorizontal: 8 }}
              showsVerticalScrollIndicator={false}
            >
              {stages.map((stage, index) => {
                const current = index === activeIndex;
                const done = isDone(index);
                const off = Boolean(isDisabled && isDisabled(index));
                const first = index === 0;
                const last = index === stages.length - 1;
                return (
                  <TouchableOpacity
                    key={stage.label}
                    onPress={() => (off ? null : close(() => onSelect(index)))}
                    disabled={off}
                    activeOpacity={0.7}
                    accessibilityRole="button"
                    accessibilityLabel={`Stage ${index + 1}, ${stage.label}${
                      off
                        ? ', not part of this plan'
                        : current
                        ? ', current'
                        : done
                        ? ', done'
                        : ''
                    }`}
                    accessibilityState={{ selected: current }}
                    className="flex-row items-center"
                    style={{ height: ROW_HEIGHT, opacity: off ? 0.75 : 1 }}
                  >
                    {/* Timeline: line above and below the dot, green once the stage before is done. */}
                    <View
                      className="items-center justify-center"
                      style={{ width: DOT + 4, height: ROW_HEIGHT }}
                    >
                      {first ? null : (
                        <View
                          style={{
                            position: 'absolute',
                            top: 0,
                            height: ROW_HEIGHT / 2 - DOT / 2,
                            width: 2,
                            backgroundColor: isDone(index - 1)
                              ? colors.closed
                              : colors.border,
                          }}
                        />
                      )}
                      {last ? null : (
                        <View
                          style={{
                            position: 'absolute',
                            bottom: 0,
                            height: ROW_HEIGHT / 2 - DOT / 2,
                            width: 2,
                            backgroundColor: done
                              ? colors.closed
                              : colors.border,
                          }}
                        />
                      )}
                      {current ? (
                        <BreathingHalo color={colors.tint(colors.primary, 0.22)} />
                      ) : null}
                      <View
                        className="items-center justify-center"
                        style={{
                          width: DOT,
                          height: DOT,
                          borderRadius: DOT / 2,
                          borderWidth: 1.5,
                          borderColor: current
                            ? colors.primary
                            : done
                            ? colors.closed
                            : colors.border,
                          backgroundColor: colors.surface,
                        }}
                      >
                        {done && !current ? (
                          <Check
                            size={14}
                            color={colors.closed}
                            strokeWidth={3.2}
                          />
                        ) : (
                          <Text
                            style={{
                              ...font(11.5, '700'),
                              color: current
                                ? colors.primary
                                : colors.textMuted,
                            }}
                          >
                            {index + 1}
                          </Text>
                        )}
                      </View>
                    </View>
                    <Text
                      numberOfLines={1}
                      style={{
                        ...font(13.5, current ? '700' : '600'),
                        flex: 1,
                        marginLeft: 10,
                        color: current
                          ? colors.primaryDark
                          : done
                          ? colors.textPrimary
                          : colors.textSecondary,
                      }}
                    >
                      {stage.label}
                    </Text>
                    {current ? (
                      <View
                        style={{
                          paddingHorizontal: 8,
                          paddingVertical: 2,
                          borderRadius: radius.pill,
                          borderWidth: 1,
                          borderColor: colors.primaryBorder,
                        }}
                      >
                        <Text
                          style={{
                            ...font(10.5, '700'),
                            color: colors.primaryDark,
                          }}
                        >
                          Now
                        </Text>
                      </View>
                    ) : null}
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          </Animated.View>
        </View>
      </Modal>
    </>
  );
}
