import React, { useState } from 'react';
import { View, Text } from 'react-native';
import Svg, { Line, Polyline, Circle, Text as SvgText } from 'react-native-svg';
import { useTheme } from '../../context/ThemeContext';
import { font } from '../../utils/typography';

const DEFAULT_HEIGHT = 190;
const PAD = { top: 12, right: 14, bottom: 26, left: 38 };
const GRID_LINES = 4;

/**
 * Small line chart. `series` is `[{ label, values, tone }]` (tone: 'primary' | 'error'),
 * `labels` are the x-axis captions (one per point). `height` makes the chart shorter (All view).
 */
export default function LineChart({ series, labels, height = DEFAULT_HEIGHT }) {
  const HEIGHT = height;
  const { colors } = useTheme();
  const [width, setWidth] = useState(0);

  const all = series.flatMap(item => item.values);
  const rawMin = Math.min(...all);
  const rawMax = Math.max(...all);
  const spread = rawMax - rawMin || Math.max(Math.abs(rawMax), 1);
  const min = rawMin - spread * 0.15;
  const max = rawMax + spread * 0.15;

  const plotW = Math.max(width - PAD.left - PAD.right, 1);
  const plotH = HEIGHT - PAD.top - PAD.bottom;
  const count = labels.length;
  const x = i => PAD.left + (count > 1 ? (plotW * i) / (count - 1) : plotW / 2);
  const y = value => PAD.top + plotH - ((value - min) / (max - min)) * plotH;
  const colorFor = tone => (tone === 'error' ? colors.error : colors.primary);

  return (
    <View onLayout={event => setWidth(event.nativeEvent.layout.width)}>
      {width > 0 ? (
        <Svg width={width} height={HEIGHT}>
          {Array.from({ length: GRID_LINES + 1 }).map((_, i) => {
            const value = min + ((max - min) * i) / GRID_LINES;
            const gy = y(value);
            return (
              <React.Fragment key={i}>
                <Line
                  x1={PAD.left}
                  x2={width - PAD.right}
                  y1={gy}
                  y2={gy}
                  stroke={colors.divider}
                  strokeWidth={1}
                />
                <SvgText
                  x={PAD.left - 6}
                  y={gy + 4}
                  fontSize={10}
                  fill={colors.textMuted}
                  textAnchor="end"
                >
                  {Math.round(value)}
                </SvgText>
              </React.Fragment>
            );
          })}

          {series.map(item => {
            const stroke = colorFor(item.tone);
            return (
              <React.Fragment key={item.label}>
                <Polyline
                  points={item.values
                    .map((value, i) => `${x(i)},${y(value)}`)
                    .join(' ')}
                  fill="none"
                  stroke={stroke}
                  strokeWidth={2.2}
                />
                {item.values.map((value, i) => (
                  <Circle
                    key={i}
                    cx={x(i)}
                    cy={y(value)}
                    r={3.5}
                    fill={colors.surface}
                    stroke={stroke}
                    strokeWidth={2}
                  />
                ))}
              </React.Fragment>
            );
          })}

          {labels.map((label, i) => (
            <SvgText
              key={i}
              x={x(i)}
              y={HEIGHT - 8}
              fontSize={10}
              fill={colors.textMuted}
              textAnchor="middle"
            >
              {label}
            </SvgText>
          ))}
        </Svg>
      ) : (
        <View style={{ height: HEIGHT }} />
      )}

      <View className="flex-row flex-wrap" style={{ gap: 14, marginTop: 4 }}>
        {series.map(item => (
          <View key={item.label} className="flex-row items-center">
            <View
              style={{
                width: 10,
                height: 10,
                borderRadius: 5,
                marginRight: 6,
                backgroundColor: colorFor(item.tone),
              }}
            />
            <Text style={{ ...font(12, '600'), color: colors.textSecondary }}>
              {item.label}
            </Text>
          </View>
        ))}
      </View>
    </View>
  );
}
