import React, { useRef, useState } from 'react';
import { View, Text, PanResponder, Image } from 'react-native';
import Svg, { Path, Circle } from 'react-native-svg';
import { useTheme } from '../../context/ThemeContext';
import { font } from '../../utils/typography';
import { radius } from '../../utils/theme';

const DOT = 1.2;

/**
 * Finger signature pad. `strokes` is an array of strokes, each an array of `{ x, y }` points
 * (so the signature can be shown again later, e.g. in Preview). Pass `readOnly` to only show it, and
 * `imageUri` (a PNG / JPEG data URL, e.g. drawn in the old panel) to show a picture instead of strokes.
 * The pad keeps the touch while drawing, so the page behind it does not scroll.
 */
export default function SignaturePad({
  strokes = [],
  onChange,
  readOnly = false,
  height = 160,
  imageUri,
  placeholder = 'Sign here',
}) {
  const { colors } = useTheme();
  const [live, setLive] = useState(null);
  // Latest values for the gesture callbacks, which are created once.
  const current = useRef([]);
  const saved = useRef(strokes);
  saved.current = strokes;

  // Where the pad sits on the screen, taken when a stroke starts. Later points are worked out from the
  // screen position: once the finger leaves the pad, `locationX/Y` belong to whatever is under it, which
  // drew a stray line to the pad's corner.
  const origin = useRef({ x: 0, y: 0 });
  const start = event => {
    const { pageX = 0, pageY = 0, locationX, locationY } = event.nativeEvent;
    origin.current = { x: pageX - locationX, y: pageY - locationY };
    return point(event);
  };

  const point = event => {
    const { pageX, pageY, locationX, locationY } = event.nativeEvent;
    const x = pageX === undefined ? locationX : pageX - origin.current.x;
    const y = pageY === undefined ? locationY : pageY - origin.current.y;
    return { x: Math.round(x * 10) / 10, y: Math.round(y * 10) / 10 };
  };

  const change = useRef(onChange);
  change.current = onChange;

  const finish = () => {
    if (current.current.length > 0 && change.current) {
      change.current([...saved.current, current.current]);
    }
    current.current = [];
    setLive(null);
  };

  const responder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderTerminationRequest: () => false,
      onPanResponderGrant: event => {
        current.current = [start(event)];
        setLive(current.current);
      },
      onPanResponderMove: event => {
        current.current = [...current.current, point(event)];
        setLive(current.current);
      },
      onPanResponderRelease: () => finish(),
      // The system can cancel a touch (notification shade, system gesture): end the stroke
      // like a release, so it never stays stuck on the pad where Clear cannot remove it.
      onPanResponderTerminate: () => finish(),
    }),
  ).current;

  const toPath = points =>
    points.map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x} ${p.y}`).join(' ');

  const drawn = live ? [...strokes, live] : strokes;
  const empty = drawn.length === 0;

  return (
    <View
      accessibilityLabel={readOnly ? 'Signature' : 'Signature pad'}
      style={{
        height,
        borderRadius: radius.md,
        borderWidth: 1,
        borderStyle: readOnly ? 'solid' : 'dashed',
        borderColor: colors.border,
        backgroundColor: colors.surface,
        overflow: 'hidden',
      }}
      {...(readOnly ? null : responder.panHandlers)}
    >
      {imageUri ? (
        <Image
          source={{ uri: imageUri }}
          resizeMode="contain"
          accessibilityIgnoresInvertColors
          style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }}
        />
      ) : null}
      <Svg width="100%" height="100%" pointerEvents="none">
        {drawn.map((stroke, index) =>
          stroke.length === 1 ? (
            <Circle
              key={index}
              cx={stroke[0].x}
              cy={stroke[0].y}
              r={DOT}
              fill={colors.textPrimary}
            />
          ) : (
            <Path
              key={index}
              d={toPath(stroke)}
              stroke={colors.textPrimary}
              strokeWidth={2}
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
            />
          ),
        )}
      </Svg>
      {empty && !readOnly ? (
        <View
          pointerEvents="none"
          className="absolute items-center justify-center"
          style={{ top: 0, bottom: 0, left: 0, right: 0 }}
        >
          <Text style={{ ...font(13.5, '400'), color: colors.textMuted }}>
            {placeholder}
          </Text>
        </View>
      ) : null}
    </View>
  );
}
