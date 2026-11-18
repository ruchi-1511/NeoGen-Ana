import React, { useRef, useEffect, useMemo, useState } from 'react';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import {
  View,
  Text,
  Animated,
  PanResponder,
  TouchableOpacity,
  useWindowDimensions,
} from 'react-native';
import { useTheme } from '../../context/ThemeContext';
import { font } from '../../utils/typography';
import { radius } from '../../utils/theme';
import { withAlpha } from '../../utils/colors';

// Tab widths come from the label length (chip + text + padding), so positions are
// known without measuring anything and each tab fits its content.
const TAB_GAP = 8;
const SIDE_PADDING = 16;
const CHIP_AND_PADDING = 6 + 26 + 8 + 12 + 2;
const CHAR_WIDTH = 7.3;
const tabWidth = label =>
  Math.ceil(CHIP_AND_PADDING + label.length * CHAR_WIDTH);

const clamp = (value, min, max) => Math.min(Math.max(value, min), max);

// Soft fade at an edge of the strip that has more tabs beyond it (`side` is 'left' or 'right').
function EdgeFade({ side, color }) {
  const id = `fade-${side}`;
  return (
    <View
      pointerEvents="none"
      style={{ position: 'absolute', top: 0, bottom: 0, [side]: 0, width: 28 }}
    >
      <Svg width="100%" height="100%" preserveAspectRatio="none">
        <Defs>
          <LinearGradient id={id} x1="0" y1="0" x2="1" y2="0">
            <Stop offset="0" stopColor={color} stopOpacity={side === 'right' ? 0 : 1} />
            <Stop offset="1" stopColor={color} stopOpacity={side === 'right' ? 1 : 0} />
          </LinearGradient>
        </Defs>
        <Rect x="0" y="0" width="100%" height="100%" fill={`url(#${id})`} />
      </Svg>
    </View>
  );
}

/**
 * Numbered tabs for multi-step forms. The row slides with an Animated transform
 * (no native scroll commands): the active tab is centered when it changes, and the
 * strip can also be dragged by hand. `tabs` is `[{ label, icon }]`. `isDisabled(index)` dims a step that
 * cannot be opened yet and ignores taps on it.
 */
export default function StepTabs({ tabs, activeIndex, onChange, isDisabled }) {
  const { colors } = useTheme();
  const { width } = useWindowDimensions();

  const layout = useMemo(() => {
    let x = SIDE_PADDING;
    const items = tabs.map(tab => {
      const item = { x, width: tabWidth(tab.label) };
      x += item.width + TAB_GAP;
      return item;
    });
    return { items, contentWidth: x - TAB_GAP + SIDE_PADDING };
  }, [tabs]);
  const { contentWidth } = layout;
  const maxScroll = Math.max(0, contentWidth - width);

  const offset = useRef(new Animated.Value(0)).current; // negative translateX
  const position = useRef(0); // current scroll distance, 0..maxScroll
  const limit = useRef(maxScroll);
  limit.current = maxScroll;
  // Which edges have more tabs beyond them (drives the fades).
  const [edges, setEdges] = useState({ left: false, right: maxScroll > 1 });
  const syncEdges = value =>
    setEdges(prev => {
      const next = { left: value > 1, right: value < limit.current - 1 };
      return prev.left === next.left && prev.right === next.right ? prev : next;
    });

  useEffect(() => {
    const active = layout.items[activeIndex];
    const center = active.x + active.width / 2 - width / 2;
    position.current = clamp(center, 0, maxScroll);
    syncEdges(position.current);
    Animated.timing(offset, {
      toValue: -position.current,
      duration: 260,
      useNativeDriver: true,
    }).start();
  }, [activeIndex, width, maxScroll, offset, layout]);

  const pan = useMemo(
    () =>
      PanResponder.create({
        onMoveShouldSetPanResponder: (_, g) =>
          Math.abs(g.dx) > 8 && Math.abs(g.dx) > Math.abs(g.dy),
        onPanResponderGrant: () => {
          offset.stopAnimation(value => {
            position.current = clamp(-value, 0, limit.current);
          });
        },
        onPanResponderMove: (_, g) => {
          const value = clamp(position.current - g.dx, 0, limit.current);
          offset.setValue(-value);
          syncEdges(value);
        },
        onPanResponderRelease: (_, g) => {
          position.current = clamp(position.current - g.dx, 0, limit.current);
        },
        onPanResponderTerminate: (_, g) => {
          position.current = clamp(position.current - g.dx, 0, limit.current);
        },
      }),
    [offset],
  );

  return (
    <View
      style={{
        borderBottomWidth: 1,
        borderBottomColor: colors.divider,
        backgroundColor: colors.surface,
        overflow: 'hidden',
      }}
      {...pan.panHandlers}
    >
      <Animated.View
        className="flex-row"
        style={{
          width: contentWidth,
          paddingLeft: SIDE_PADDING,
          paddingVertical: 10,
          transform: [{ translateX: offset }],
        }}
      >
        {tabs.map((tab, index) => {
          const isActive = index === activeIndex;
          const off = Boolean(isDisabled && isDisabled(index));
          const Icon = tab.icon;
          const iconColor = isActive ? colors.primary : colors.textSecondary;
          return (
            <TouchableOpacity
              key={tab.label}
              onPress={() => onChange(index)}
              disabled={off}
              activeOpacity={0.7}
              accessibilityRole="tab"
              accessibilityLabel={`Step ${index + 1}, ${tab.label}${off ? ', not open yet' : ''}`}
              accessibilityState={{ selected: isActive, disabled: off }}
              hitSlop={{ top: 4, bottom: 4, left: 2, right: 2 }}
              className="flex-row items-center justify-center"
              style={{
                width: layout.items[index].width,
                height: 40,
                paddingLeft: 6,
                paddingRight: 12,
                marginRight: TAB_GAP,
                opacity: off ? 0.75 : 1,
                borderRadius: radius.pill,
                borderWidth: 1,
                borderColor: isActive ? colors.primaryBorder : colors.border,
                backgroundColor: isActive ? colors.primarySoft : colors.surface,
              }}
            >
              <View
                className="items-center justify-center"
                style={{
                  width: 26,
                  height: 26,
                  borderRadius: 13,
                  marginRight: 8,
                  backgroundColor: isActive
                    ? withAlpha(colors.primary, 0.14)
                    : colors.surfaceAlt,
                }}
              >
                {Icon ? (
                  <Icon size={15} color={iconColor} strokeWidth={2.4} />
                ) : (
                  <Text
                    style={{
                      ...font(12, '700'),
                      color: iconColor,
                    }}
                  >
                    {index + 1}
                  </Text>
                )}
              </View>
              <Text
                numberOfLines={1}
                style={{
                  ...font(12.5, isActive ? '700' : '600'),
                  color: isActive ? colors.primaryDark : colors.textSecondary,
                }}
              >
                {tab.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </Animated.View>
      {edges.left ? <EdgeFade side="left" color={colors.surface} /> : null}
      {edges.right ? <EdgeFade side="right" color={colors.surface} /> : null}
    </View>
  );
}
