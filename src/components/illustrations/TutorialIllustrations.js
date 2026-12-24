import React from 'react';
import { View, Animated } from 'react-native';
import useBackdrop from './useBackdrop';
import {
  frame,
  useCycle,
  Layer,
  Wipe,
  pop,
  beats,
  bob,
  spin,
  trips,
  slide,
} from './TutorialMotion';
import Svg, {
  Path,
  Rect,
  Circle,
  Ellipse,
  G,
  Defs,
  LinearGradient,
  Stop,
  Text,
} from 'react-native-svg';

// Foreground drawings are flat shapes with a soft grey-blue edge (no heavy dark outlines), so they read the same on the
// light and the dark backdrops. Only the backdrop colours go through useBackdrop.
// Motion ("living pictures", TutorialMotion.js): the static scene is one SVG; each moving piece is drawn in its own
// layer on top, and runs only while its slide is shown (`active`). Reduce motion shows the finished scene.
const AnimatedCircle = Animated.createAnimatedComponent(Circle);
/**
 * Slide 1: Pre-Operative Clinical Assessment
 * Refinement: Expansive layered fluid waves in the background instead of a small blob,
 * with increased background size while keeping the illustration size perfect.
 */
export function PreOpIllustration({
  width = 320,
  height = 250,
  active = true,
}) {
  const bd = useBackdrop();
  const f = frame(width, height);
  const p = useCycle(active, 5200);
  return (
    <View style={{ width, height }}>
      <Svg width={width} height={height} viewBox="0 0 320 250" fill="none">
        <Defs>
          <LinearGradient id="wave1_primary" x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0%" stopColor={bd('#E0F4FC')} stopOpacity="0.85" />
            <Stop offset="100%" stopColor={bd('#F0F8FF')} stopOpacity="0.95" />
          </LinearGradient>
          <LinearGradient id="wave1_secondary" x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0%" stopColor={bd('#EDE9FE')} stopOpacity="0.7" />
            <Stop offset="100%" stopColor={bd('#E0F4FC')} stopOpacity="0.8" />
          </LinearGradient>
        </Defs>

        {/* ── Layer 1: Organic Amoeba Shape Backdrop (Shape 1 from User Reference) ── */}
        <Path
          d="M 125 45 C 95 36, 58 50, 40 82 C 18 116, 20 156, 45 190 C 72 226, 120 236, 170 232 C 220 228, 266 212, 286 176 C 304 142, 300 98, 274 64 C 252 34, 212 22, 172 30 C 152 34, 138 42, 125 45 Z"
          fill="url(#wave1_primary)"
        />

        {/* ── Layer 2: Secondary Organic Inner Amoeba Membrane ── */}
        <Path
          d="M 132 62 C 108 55, 78 66, 64 92 C 46 120, 48 152, 68 180 C 90 208, 128 217, 168 214 C 208 211, 244 198, 260 168 C 274 140, 272 105, 252 78 C 234 54, 202 44, 170 50 C 154 53, 142 60, 132 62 Z"
          fill="url(#wave1_secondary)"
        />

        {/* ── Layer 3: Amoeba Membrane Ripple Accents ── */}
        <Path
          d="M 38 68 C 80 40, 140 32, 195 40 C 245 48, 280 72, 298 98"
          stroke="#29ABE2"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeDasharray="6 8"
          opacity="0.35"
          fill="none"
        />
        <Path
          d="M 28 175 C 65 210, 125 225, 185 224 C 238 223, 278 198, 298 165"
          stroke="#8DCC20"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeDasharray="6 8"
          opacity="0.35"
          fill="none"
        />

        {/* Floating Amoeba Vesicles & Vacuoles */}
        <Path
          d="M 32 40 C 44 30, 52 38, 48 48 C 44 58, 22 52, 32 40 Z"
          fill={bd('#E0F4FC')}
          opacity="0.8"
        />
        <Path
          d="M 285 45 C 296 36, 305 44, 300 54 C 295 64, 275 56, 285 45 Z"
          fill={bd('#DCFCE7')}
          opacity="0.8"
        />
        <Ellipse
          cx="55"
          cy="45"
          rx="16"
          ry="8"
          fill={bd('#FFFFFF')}
          opacity="0.75"
        />
        <Ellipse
          cx="265"
          cy="65"
          rx="16"
          ry="7"
          fill={bd('#FFFFFF')}
          opacity="0.8"
        />

        {/* ── Foreground: digital pre-op record on a tablet ── */}
        <Ellipse
          cx="160"
          cy="222"
          rx="72"
          ry="7"
          fill="#0F172A"
          opacity="0.10"
        />

        {/* Stethoscope */}
        <Path
          d="M 50 128 C 50 140, 56 146, 58 152"
          stroke="#0D9488"
          strokeWidth="3"
          strokeLinecap="round"
          fill="none"
        />
        <Path
          d="M 66 128 C 66 140, 60 146, 58 152"
          stroke="#0D9488"
          strokeWidth="3"
          strokeLinecap="round"
          fill="none"
        />
        <Path
          d="M 58 152 C 50 176, 54 196, 68 200"
          stroke="#0D9488"
          strokeWidth="3.4"
          strokeLinecap="round"
          fill="none"
        />
        <Circle cx="50" cy="126" r="3.4" fill="#0D9488" />
        <Circle cx="66" cy="126" r="3.4" fill="#0D9488" />
        <Circle
          cx="74"
          cy="202"
          r="11"
          fill="#FFFFFF"
          stroke="#0D9488"
          strokeWidth="2.6"
        />
        <Circle cx="74" cy="202" r="5.4" fill="#29ABE2" />

        {/* Tablet */}
        <Rect
          x="92"
          y="44"
          width="136"
          height="172"
          rx="18"
          fill="#0F172A"
          opacity="0.10"
        />
        <Rect
          x="92"
          y="38"
          width="136"
          height="172"
          rx="18"
          fill="#FFFFFF"
          stroke="#D5E3EE"
          strokeWidth="1.5"
        />
        <Rect x="144" y="45" width="32" height="5" rx="2.5" fill="#E2EDF4" />

        {/* Patient header */}
        <Circle cx="116" cy="76" r="13" fill="#29ABE2" />
        <Circle cx="116" cy="72" r="4.2" fill="#FFFFFF" />
        <Path
          d="M 107.5 85 C 108.5 78.5, 123.5 78.5, 124.5 85 C 121 88.5, 111 88.5, 107.5 85 Z"
          fill="#FFFFFF"
        />
        <Rect x="136" y="68" width="56" height="6.5" rx="3.25" fill="#475569" />
        <Rect x="136" y="80" width="38" height="5" rx="2.5" fill="#CBD5E1" />
        <Rect x="196" y="67" width="22" height="15" rx="7.5" fill="#DCFCE7" />
        <Circle cx="204" cy="74.5" r="3.2" fill="#8DCC20" />
        <Rect x="104" y="98" width="112" height="1.6" rx="0.8" fill="#E2EDF4" />

        {/* Checklist */}
        <Circle
          cx="113"
          cy="116"
          r="7"
          fill="#FFFFFF"
          stroke="#CBD5E1"
          strokeWidth="1.8"
        />
        <Rect x="128" y="113" width="84" height="6" rx="3" fill="#CBD5E1" />
        <Circle
          cx="113"
          cy="138"
          r="7"
          fill="#FFFFFF"
          stroke="#CBD5E1"
          strokeWidth="1.8"
        />
        <Rect x="128" y="135" width="66" height="6" rx="3" fill="#CBD5E1" />
        <Circle
          cx="113"
          cy="160"
          r="7"
          fill="#FFFFFF"
          stroke="#CBD5E1"
          strokeWidth="1.8"
        />
        <Rect x="128" y="157" width="76" height="6" rx="3" fill="#E2EDF4" />

        {/* Vitals strip */}
        <Rect
          x="104"
          y="174"
          width="112"
          height="28"
          rx="10"
          fill="#F0F9FF"
          stroke="#CFE8F7"
          strokeWidth="1.2"
        />

        {/* Floating badges */}
        <Rect
          x="234"
          y="152"
          width="52"
          height="26"
          rx="13"
          fill="#FFFFFF"
          stroke="#D5E3EE"
          strokeWidth="1.3"
        />
        <Circle cx="247" cy="165" r="6" fill="#FDE68A" />
        <Rect x="257" y="162" width="22" height="6" rx="3" fill="#CBD5E1" />
        <Circle cx="44" cy="68" r="3" fill="#29ABE2" opacity="0.6" />
        <Circle cx="276" cy="120" r="3" fill="#FBBF24" opacity="0.8" />
        <Circle cx="268" cy="196" r="2.4" fill="#8DCC20" opacity="0.8" />
      </Svg>
      {/* Checklist ticks fill in one by one, then the done badge */}
      <Layer f={f} origin={[113, 116]} style={pop(p, 0.06)}>
        <Circle cx="113" cy="116" r="7.5" fill="#8DCC20" />
        <G transform="translate(113, 116)">
          <Path
            d="M -3.6 0.4 L -0.9 3 L 4 -3.2"
            stroke="#FFFFFF"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
          />
        </G>
      </Layer>
      <Layer f={f} origin={[113, 138]} style={pop(p, 0.14)}>
        <Circle cx="113" cy="138" r="7.5" fill="#8DCC20" />
        <G transform="translate(113, 138)">
          <Path
            d="M -3.6 0.4 L -0.9 3 L 4 -3.2"
            stroke="#FFFFFF"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
          />
        </G>
      </Layer>
      <Layer f={f} origin={[113, 160]} style={pop(p, 0.22)}>
        <Circle cx="113" cy="160" r="7.5" fill="#8DCC20" />
        <G transform="translate(113, 160)">
          <Path
            d="M -3.6 0.4 L -0.9 3 L 4 -3.2"
            stroke="#FFFFFF"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
          />
        </G>
      </Layer>
      <Layer f={f} origin={[254, 72]} style={pop(p, 0.32)}>
        <Circle
          cx="254"
          cy="74"
          r="16"
          fill="#0F172A"
          opacity="0.10"
          transform="translate(0, 3)"
        />
        <Circle cx="254" cy="72" r="15" fill="#8DCC20" />
        <G transform="translate(254, 72)">
          <Path
            d="M -5.5 0.5 L -1.5 4.5 L 6 -4.5"
            stroke="#FFFFFF"
            strokeWidth="2.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
          />
        </G>
      </Layer>
      {/* Vitals strip: the ECG draws itself, the heart beats */}
      <Wipe f={f} p={p} x0={128} x1={208} a={0.3} b={0.5}>
        <Path
          d="M 130 188 H 142 L 146 180 L 152 197 L 157 183 L 161 188 H 172 L 176 184 L 180 190 H 206"
          stroke="#29ABE2"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        />
      </Wipe>
      <Layer f={f} origin={[117, 188]} style={beats(p, 4)}>
        <G transform="translate(117, 188)">
          <Path
            d="M 0 4 C -7 -1, -4 -8, 0 -3.5 C 4 -8, 7 -1, 0 4 Z"
            fill="#E53935"
          />
        </G>
      </Layer>
      {/* Plus badge floats */}
      <Layer f={f} origin={[62, 98]} style={bob(p, 2)}>
        <Circle
          cx="62"
          cy="100"
          r="17"
          fill="#0F172A"
          opacity="0.10"
          transform="translate(0, 3)"
        />
        <Circle cx="62" cy="98" r="16" fill="#29ABE2" />
        <Path
          d="M 62 91 V 105 M 55 98 H 69"
          stroke="#FFFFFF"
          strokeWidth="3"
          strokeLinecap="round"
        />
      </Layer>
    </View>
  );
}

/**
 * Slide 2: Intra-Operative Anesthesia & Surgical Workstation
 * Refinement: Expansive layered fluid waves in the background instead of a small blob,
 * with increased background size while keeping the illustration size perfect.
 */
export function IntraOpIllustration({
  width = 320,
  height = 250,
  active = true,
}) {
  const bd = useBackdrop();
  const f = frame(width, height);
  const p = useCycle(active, 4400);
  return (
    <View style={{ width, height }}>
      <Svg width={width} height={height} viewBox="0 0 320 250" fill="none">
        <Defs>
          <LinearGradient id="wave2_primary" x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0%" stopColor={bd('#E0F4FC')} stopOpacity="0.85" />
            <Stop offset="100%" stopColor={bd('#EDE9FE')} stopOpacity="0.95" />
          </LinearGradient>
          <LinearGradient id="wave2_secondary" x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0%" stopColor={bd('#EDE9FE')} stopOpacity="0.7" />
            <Stop offset="100%" stopColor={bd('#E0F4FC')} stopOpacity="0.8" />
          </LinearGradient>
        </Defs>

        {/* ── Layer 1: Organic Amoeba Shape Backdrop (Exact Shape 5 from User Reference) ── */}
        <Path
          d="M 14.5 123.2 C 12.2 111.6, 13.7 94.0, 23.4 84.7 C 33.1 75.3, 58.5 76.5, 72.7 67.1 C 86.9 57.8, 94.3 37.9, 108.5 28.5 C 122.7 19.2, 142.1 11.0, 157.8 11.0 C 173.4 11.0, 188.4 19.8, 202.5 28.5 C 216.7 37.3, 227.9 55.4, 242.8 63.6 C 257.8 71.8, 280.9 68.9, 292.1 77.6 C 303.3 86.4, 313.0 104.5, 310.0 116.2 C 307.0 127.9, 284.6 136.7, 274.2 147.8 C 263.7 158.9, 257.8 172.4, 247.3 182.9 C 236.9 193.4, 225.7 205.7, 211.5 210.9 C 197.3 216.2, 178.7 209.8, 162.2 214.4 C 145.8 219.1, 129.4 236.1, 113.0 239.0 C 96.6 241.9, 75.7 239.6, 63.7 232.0 C 51.8 224.4, 45.8 206.3, 41.3 193.4 C 36.9 180.5, 41.3 166.5, 36.9 154.8 C 32.4 143.1, 16.7 134.9, 14.5 123.2 Z"
          fill="url(#wave2_primary)"
        />

        {/* ── Layer 2: Secondary Organic Inner Amoeba Membrane ── */}
        <Path
          d="M 39.3 123.5 C 37.4 113.2, 38.6 97.8, 46.2 89.6 C 53.8 81.4, 73.6 82.4, 84.7 74.2 C 95.8 66.0, 101.6 48.6, 112.7 40.4 C 123.8 32.2, 138.9 25.0, 151.1 25.0 C 163.3 25.0, 175.0 32.7, 186.1 40.4 C 197.2 48.1, 205.9 64.0, 217.5 71.2 C 229.1 78.3, 247.2 75.8, 255.9 83.5 C 264.6 91.2, 272.2 107.1, 269.9 117.3 C 267.5 127.6, 250.1 135.3, 241.9 145.0 C 233.8 154.7, 229.1 166.5, 221.0 175.8 C 212.8 185.0, 204.1 195.8, 193.0 200.4 C 181.9 205.0, 167.4 199.4, 154.6 203.5 C 141.8 207.6, 129.0 222.4, 116.2 225.0 C 103.4 227.6, 87.1 225.5, 77.8 218.8 C 68.5 212.2, 63.8 196.3, 60.4 185.0 C 56.9 173.7, 60.4 161.4, 56.9 151.2 C 53.4 140.9, 41.1 133.7, 39.3 123.5 Z"
          fill="url(#wave2_secondary)"
        />

        {/* Amoeba Membrane Ripple Accents */}
        <Path
          d="M 30 60 C 70 35, 120 55, 180 40 C 230 25, 280 50, 305 80"
          stroke="#29ABE2"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeDasharray="6 8"
          opacity="0.35"
          fill="none"
        />
        <Path
          d="M 25 198 C 65 218, 135 212, 195 232 C 245 248, 290 222, 310 188"
          stroke="#8DCC20"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeDasharray="6 8"
          opacity="0.35"
          fill="none"
        />

        {/* Floating Amoeba Vesicles & Vacuoles */}
        <Path
          d="M 28 42 C 40 32, 50 40, 45 50 C 40 60, 18 52, 28 42 Z"
          fill={bd('#EDE9FE')}
          opacity="0.8"
        />
        <Path
          d="M 290 60 C 302 50, 310 58, 305 68 C 300 78, 280 70, 290 60 Z"
          fill={bd('#E0F4FC')}
          opacity="0.8"
        />
        <Ellipse
          cx="70"
          cy="52"
          rx="16"
          ry="7"
          fill={bd('#FFFFFF')}
          opacity="0.75"
        />
        <Ellipse
          cx="260"
          cy="62"
          rx="14"
          ry="6"
          fill={bd('#FFFFFF')}
          opacity="0.8"
        />

        {/* ── Foreground: patient monitor, syringe and drug card ── */}
        <Ellipse
          cx="160"
          cy="216"
          rx="84"
          ry="6"
          fill="#0F172A"
          opacity="0.10"
        />

        {/* Stand */}
        <Path
          d="M 148 168 H 172 L 177 196 H 143 Z"
          fill="#D5E3EE"
          stroke="#BCCBDB"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
        <Rect x="120" y="194" width="80" height="10" rx="5" fill="#BCCBDB" />

        {/* Monitor body and screen */}
        <Rect
          x="64"
          y="60"
          width="192"
          height="116"
          rx="14"
          fill="#0F172A"
          opacity="0.10"
        />
        <Rect
          x="64"
          y="54"
          width="192"
          height="116"
          rx="14"
          fill="#FFFFFF"
          stroke="#D5E3EE"
          strokeWidth="1.5"
        />
        <Rect x="72" y="62" width="176" height="94" rx="8" fill="#0F1B33" />
        <Rect x="80" y="97" width="116" height="0.7" fill="#24324F" />
        <Rect x="80" y="125" width="116" height="0.7" fill="#24324F" />
        <Rect x="199" y="66" width="0.7" height="86" fill="#24324F" />

        <Text
          x="80"
          y="73"
          fontSize="6.5"
          fontFamily="Inter-Bold"
          fill="#94A3B8"
        >
          ECG
        </Text>
        <Text
          x="80"
          y="104"
          fontSize="6.5"
          fontFamily="Inter-Bold"
          fill="#94A3B8"
        >
          SpO2
        </Text>
        <Text
          x="80"
          y="133"
          fontSize="6.5"
          fontFamily="Inter-Bold"
          fill="#94A3B8"
        >
          EtCO2
        </Text>

        <Text
          x="243"
          y="88"
          fontSize="22"
          fontFamily="Inter-Bold"
          fill="#A3E635"
          textAnchor="end"
        >
          72
        </Text>
        <Text
          x="243"
          y="117"
          fontSize="22"
          fontFamily="Inter-Bold"
          fill="#38BDF8"
          textAnchor="end"
        >
          98
        </Text>
        <Text
          x="243"
          y="146"
          fontSize="22"
          fontFamily="Inter-Bold"
          fill="#FBBF24"
          textAnchor="end"
        >
          34
        </Text>
        <Text
          x="243"
          y="68"
          fontSize="6"
          fontFamily="Inter-Bold"
          fill="#94A3B8"
          textAnchor="end"
        >
          HR
        </Text>

        {/* Drug log card */}
        <G transform="rotate(-8 74 44)">
          <Rect
            x="44"
            y="30"
            width="60"
            height="38"
            rx="9"
            fill="#0F172A"
            opacity="0.10"
            transform="translate(0, 3)"
          />
          <Rect
            x="44"
            y="28"
            width="60"
            height="38"
            rx="9"
            fill="#FFFFFF"
            stroke="#D5E3EE"
            strokeWidth="1.3"
          />
          <Path
            d="M 56 36 C 60 41, 62 44, 62 46 A 6 6 0 0 1 50 46 C 50 44, 52 41, 56 36 Z"
            fill="#29ABE2"
          />
          <Rect x="68" y="38" width="28" height="5" rx="2.5" fill="#475569" />
          <Rect
            x="68"
            y="48"
            width="20"
            height="4.5"
            rx="2.25"
            fill="#CBD5E1"
          />
          <Rect x="52" y="57" width="44" height="3" rx="1.5" fill="#E2EDF4" />
        </G>

        {/* Heart badge and droplets */}
        <Circle
          cx="54"
          cy="172"
          r="15"
          fill="#0F172A"
          opacity="0.10"
          transform="translate(0, 3)"
        />
        <Circle cx="284" cy="184" r="3" fill="#FBBF24" opacity="0.8" />
        <Circle cx="38" cy="120" r="2.6" fill="#29ABE2" opacity="0.6" />
      </Svg>
      {/* Monitor: the three traces sweep across, like a live screen */}
      <Wipe f={f} p={p} x0={78} x1={198} a={0} b={0.42} out={0.9}>
        <Path
          d="M 80 86 H 92 L 96 83 L 99 91 L 103 70 L 107 95 L 110 86 H 128 L 132 83 L 135 91 L 139 70 L 143 95 L 146 86 H 164 L 168 83 L 171 91 L 175 70 L 179 95 L 182 86 H 196"
          stroke="#A3E635"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        />
      </Wipe>
      <Wipe f={f} p={p} x0={78} x1={198} a={0.06} b={0.48} out={0.9}>
        <Path
          d="M 80 118 C 90 118, 92 106, 100 106 C 110 106, 108 118, 122 118 C 132 118, 134 106, 142 106 C 152 106, 150 118, 164 118 C 174 118, 176 106, 184 106 C 190 106, 192 113, 196 118"
          stroke="#38BDF8"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        />
      </Wipe>
      <Wipe f={f} p={p} x0={78} x1={198} a={0.12} b={0.54} out={0.9}>
        <Path
          d="M 80 148 H 90 V 136 H 104 V 148 H 128 V 136 H 142 V 148 H 166 V 136 H 180 V 148 H 196"
          stroke="#FBBF24"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        />
      </Wipe>
      {/* Heart badge beats, syringe floats, a drop falls */}
      <Layer f={f} origin={[54, 170]} style={beats(p, 4, 1.12)}>
        <Circle cx="54" cy="170" r="14" fill="#8DCC20" />
        <G transform="translate(54, 171)">
          <Path
            d="M 0 6 C -9 -1, -5 -10, 0 -4.5 C 5 -10, 9 -1, 0 6 Z"
            fill="#FFFFFF"
          />
        </G>
      </Layer>
      <Layer f={f} origin={[238, 34]} style={bob(p, 2, 4)}>
        {/* Syringe */}
        <G transform="translate(238, 34) rotate(26)">
          <Rect x="-46" y="-7" width="4" height="14" rx="2" fill="#94A3B8" />
          <Rect x="-42" y="-1.8" width="16" height="3.6" fill="#CBD5E1" />
          <Rect
            x="-27"
            y="-8"
            width="42"
            height="16"
            rx="4"
            fill="#FFFFFF"
            stroke="#CBD5E1"
            strokeWidth="1.4"
          />
          <Rect x="-24" y="-5" width="30" height="10" rx="2.5" fill="#8DCC20" />
          <Rect x="-18" y="-8" width="1.4" height="5" fill="#94A3B8" />
          <Rect x="-10" y="-8" width="1.4" height="5" fill="#94A3B8" />
          <Rect x="-2" y="-8" width="1.4" height="5" fill="#94A3B8" />
          <Rect
            x="15"
            y="-9.5"
            width="3.4"
            height="19"
            rx="1.7"
            fill="#94A3B8"
          />
          <Rect x="18.4" y="-1" width="20" height="2" rx="1" fill="#94A3B8" />
        </G>
      </Layer>
      <Layer
        f={f}
        origin={[272, 150]}
        style={trips(p, f, 2, [272, 146], [272, 160])}
      >
        <G transform="translate(272, 150)">
          <Path
            d="M 0 -10 C 6 -2, 9 2, 9 6 A 9 9 0 0 1 -9 6 C -9 2, -6 -2, 0 -10 Z"
            fill="#29ABE2"
          />
          <Path
            d="M -4 5 C -4 7.5, -2.5 9, -0.5 9.5"
            stroke="#FFFFFF"
            strokeWidth="1.8"
            strokeLinecap="round"
            fill="none"
            opacity="0.8"
          />
        </G>
      </Layer>
    </View>
  );
}

/**
 * Slide 3: Post-Operative PACU Recovery & Sign-Off
 * Refinement: Expansive layered fluid waves in the background instead of a small blob,
 * with increased background size while keeping the illustration size perfect.
 */
export function RecoveryIllustration({
  width = 320,
  height = 250,
  active = true,
}) {
  const bd = useBackdrop();
  const f = frame(width, height);
  const p = useCycle(active, 5600);
  // The ring's arc length is an SVG prop, so it has its own JS-driven value on the same cycle.
  const ring = useCycle(active, 5600, false);
  return (
    <View style={{ width, height }}>
      <Svg width={width} height={height} viewBox="0 0 320 250" fill="none">
        <Defs>
          <LinearGradient id="wave3_primary" x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0%" stopColor={bd('#DCFCE7')} stopOpacity="0.85" />
            <Stop offset="100%" stopColor={bd('#E0F4FC')} stopOpacity="0.95" />
          </LinearGradient>
          <LinearGradient id="wave3_secondary" x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0%" stopColor={bd('#E0F4FC')} stopOpacity="0.7" />
            <Stop offset="100%" stopColor={bd('#DCFCE7')} stopOpacity="0.8" />
          </LinearGradient>
        </Defs>

        {/* ── Layer 1: Organic Amoeba Shape Backdrop (Exact Shape 4 from User Reference) ── */}
        <Path
          d="M 14.5 123.1 C 22.9 116.0, 50.2 101.8, 60.0 88.3 C 69.8 74.8, 63.0 53.5, 73.6 41.9 C 84.2 30.3, 106.2 20.0, 123.6 18.7 C 141.1 17.4, 160.0 34.8, 178.2 34.2 C 196.4 33.5, 214.5 17.4, 232.7 14.9 C 250.9 12.3, 274.4 11.6, 287.3 18.7 C 300.2 25.8, 306.2 43.2, 310.0 57.4 C 313.8 71.5, 318.3 91.5, 310.0 103.7 C 301.7 116.0, 274.4 119.2, 260.0 130.8 C 245.6 142.4, 231.2 158.5, 223.6 173.3 C 216.1 188.1, 225.2 208.7, 214.5 219.7 C 203.9 230.6, 178.2 236.4, 160.0 239.0 C 141.8 241.6, 123.6 239.0, 105.5 235.1 C 87.3 231.3, 66.8 225.5, 50.9 215.8 C 35.0 206.2, 16.8 191.3, 10.0 177.2 C 3.2 163.0, 9.2 139.8, 10.0 130.8 C 10.8 121.8, 6.2 130.2, 14.5 123.1 Z"
          fill="url(#wave3_primary)"
        />

        {/* ── Layer 2: Secondary Organic Inner Amoeba Membrane ── */}
        <Path
          d="M 39.3 123.4 C 45.9 117.8, 67.2 106.6, 74.9 95.9 C 82.6 85.2, 77.3 68.4, 85.6 59.2 C 93.9 50.0, 111.1 41.8, 124.8 40.8 C 138.4 39.8, 153.2 53.5, 167.4 53.1 C 181.6 52.6, 195.8 39.8, 209.9 37.8 C 224.1 35.8, 242.4 35.3, 252.4 40.8 C 262.5 46.4, 267.2 60.1, 270.2 71.3 C 273.1 82.5, 276.7 98.3, 270.2 108.0 C 263.7 117.7, 242.4 120.2, 231.2 129.5 C 219.9 138.6, 208.7 151.4, 202.8 163.1 C 196.9 174.8, 204.0 191.1, 195.8 199.8 C 187.5 208.5, 167.4 213.0, 153.2 215.1 C 139.0 217.1, 124.8 215.1, 110.6 212.0 C 96.4 209.0, 80.5 204.4, 68.2 196.7 C 55.9 189.1, 41.7 177.3, 36.4 166.1 C 31.1 154.9, 35.8 136.6, 36.4 129.5 C 37.0 122.4, 33.5 128.9, 39.3 123.4 Z"
          fill="url(#wave3_secondary)"
        />

        {/* Amoeba Membrane Ripple Accents */}
        <Path
          d="M 30 60 C 70 35, 120 55, 180 40 C 230 25, 280 50, 305 80"
          stroke="#8DCC20"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeDasharray="6 8"
          opacity="0.35"
          fill="none"
        />
        <Path
          d="M 25 198 C 65 218, 135 212, 195 232 C 245 248, 290 222, 310 188"
          stroke="#29ABE2"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeDasharray="6 8"
          opacity="0.35"
          fill="none"
        />

        {/* Floating Amoeba Vesicles & Vacuoles */}
        <Path
          d="M 25 45 C 38 35, 46 44, 42 54 C 36 64, 15 56, 25 45 Z"
          fill={bd('#DCFCE7')}
          opacity="0.8"
        />
        <Path
          d="M 292 48 C 304 38, 312 46, 308 56 C 302 66, 282 58, 292 48 Z"
          fill={bd('#E0F4FC')}
          opacity="0.8"
        />
        <Ellipse
          cx="75"
          cy="48"
          rx="16"
          ry="8"
          fill={bd('#FFFFFF')}
          opacity="0.8"
        />
        <Ellipse
          cx="255"
          cy="58"
          rx="14"
          ry="7"
          fill={bd('#FFFFFF')}
          opacity="0.8"
        />

        {/* ── Foreground: Aldrete score and sign-off card ── */}
        <Ellipse
          cx="160"
          cy="222"
          rx="76"
          ry="7"
          fill="#0F172A"
          opacity="0.10"
        />

        <Rect
          x="86"
          y="46"
          width="148"
          height="172"
          rx="18"
          fill="#0F172A"
          opacity="0.10"
        />
        <Rect
          x="86"
          y="40"
          width="148"
          height="172"
          rx="18"
          fill="#FFFFFF"
          stroke="#D5E3EE"
          strokeWidth="1.5"
        />

        {/* Score ring */}
        <G transform="translate(160, 98)">
          <Circle r="32" stroke="#E2EEF6" strokeWidth="8" fill="none" />
        </G>
        <Rect x="132" y="138" width="56" height="5" rx="2.5" fill="#CBD5E1" />

        {/* Criteria rows */}
        <Circle cx="108" cy="158" r="4" fill="#E2EDF4" />
        <Rect x="118" y="155.5" width="62" height="5" rx="2.5" fill="#E2EDF4" />
        <Circle cx="108" cy="172" r="4" fill="#E2EDF4" />
        <Rect x="118" y="169.5" width="48" height="5" rx="2.5" fill="#E2EDF4" />

        {/* Signature */}
        <Rect
          x="104"
          y="196"
          width="112"
          height="1.6"
          rx="0.8"
          fill="#CBD5E1"
        />

        {/* Sign-off seal */}

        {/* Medical cross and sparkles */}
        <Circle
          cx="70"
          cy="170"
          r="16"
          fill="#0F172A"
          opacity="0.10"
          transform="translate(0, 3)"
        />
        <Circle
          cx="70"
          cy="168"
          r="15"
          fill="#FFFFFF"
          stroke="#D5E3EE"
          strokeWidth="1.3"
        />
        <Path
          d="M 70 161 V 175 M 63 168 H 77"
          stroke="#E53935"
          strokeWidth="3.2"
          strokeLinecap="round"
        />
        <Circle cx="52" cy="104" r="3" fill="#29ABE2" opacity="0.6" />
        <Circle cx="270" cy="128" r="3" fill="#FBBF24" opacity="0.8" />
        <Circle cx="262" cy="190" r="2.4" fill="#8DCC20" opacity="0.8" />
        <Path
          d="M 262 96 L 264 101 L 269 103 L 264 105 L 262 110 L 260 105 L 255 103 L 260 101 Z"
          fill="#FBBF24"
          opacity="0.85"
        />
      </Svg>
      {/* Score ring fills to 14 of 14, then the number lands */}
      <Layer f={f}>
        <AnimatedCircle
          cx="160"
          cy="98"
          r="32"
          stroke="#8DCC20"
          strokeWidth="8"
          strokeLinecap="round"
          strokeDasharray="201 201"
          strokeDashoffset={ring.interpolate({
            inputRange: [0, 0.04, 0.32, 0.92, 0.96, 1],
            outputRange: [201, 201, 19, 19, 201, 201],
          })}
          fill="none"
          transform="rotate(-90 160 98)"
        />
      </Layer>
      <Layer f={f} origin={[160, 98]} style={pop(p, 0.3)}>
        <Text
          x="160"
          y="107"
          fontSize="26"
          fontFamily="Inter-Bold"
          fill="#1E293B"
          textAnchor="middle"
        >
          14
        </Text>
      </Layer>
      {/* Criteria rows tick green */}
      <Layer f={f} origin={[108, 158]} style={pop(p, 0.38)}>
        <Circle cx="108" cy="158" r="4" fill="#8DCC20" />
        <Rect x="188" y="155.5" width="26" height="5" rx="2.5" fill="#DCFCE7" />
      </Layer>
      <Layer f={f} origin={[108, 172]} style={pop(p, 0.44)}>
        <Circle cx="108" cy="172" r="4" fill="#8DCC20" />
        <Rect x="188" y="169.5" width="26" height="5" rx="2.5" fill="#DCFCE7" />
      </Layer>
      {/* The doctor signs: the line writes itself as the pen moves along */}
      <Wipe f={f} p={p} x0={106} x1={168} a={0.48} b={0.66}>
        <Path
          d="M 110 192 C 116 180, 122 198, 128 186 C 132 179, 136 195, 144 187 C 150 181, 156 191, 164 185"
          stroke="#1A9FD8"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        />
      </Wipe>
      <Layer
        f={f}
        style={slide(
          p,
          f,
          [0, 0.48, 0.66, 0.74, 0.92, 1],
          [-86, -86, -32, 0, 0, -86],
          [0, 0, 0, 0, 0, 0],
        )}
      >
        <G transform="translate(204, 186) rotate(40)">
          <Rect
            x="-3.2"
            y="-20"
            width="6.4"
            height="26"
            rx="2"
            fill="#29ABE2"
          />
          <Rect x="-3.2" y="-20" width="6.4" height="5" rx="2" fill="#FBBF24" />
          <Path d="M -3.2 6 L 0 13 L 3.2 6 Z" fill="#475569" />
        </G>
      </Layer>
      {/* Sign-off seal stamps in */}
      <Layer f={f} origin={[234, 54]} style={pop(p, 0.74)}>
        <Circle
          cx="234"
          cy="56"
          r="19"
          fill="#0F172A"
          opacity="0.10"
          transform="translate(0, 3)"
        />
        <Circle
          cx="234"
          cy="54"
          r="18"
          fill="#FDE68A"
          stroke="#FBBF24"
          strokeWidth="2"
        />
        <Circle cx="234" cy="54" r="12" fill="#8DCC20" />
        <G transform="translate(234, 54)">
          <Path
            d="M -5.5 0.5 L -1.5 4.5 L 6 -4.5"
            stroke="#FFFFFF"
            strokeWidth="2.6"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
          />
        </G>
      </Layer>
    </View>
  );
}

/**
 * Slide 4: Working offline
 * A phone holding the case, a "no signal" badge, and a cloud with sync arrows
 * for the upload once the connection is back. Same backdrop recipe as the others.
 */
export function OfflineIllustration({
  width = 320,
  height = 250,
  active = true,
}) {
  const bd = useBackdrop();
  const f = frame(width, height);
  const p = useCycle(active, 4800);
  return (
    <View style={{ width, height }}>
      <Svg width={width} height={height} viewBox="0 0 320 250" fill="none">
        <Defs>
          <LinearGradient id="wave4_primary" x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0%" stopColor={bd('#E0F4FC')} stopOpacity="0.95" />
            <Stop offset="100%" stopColor={bd('#EDE9FE')} stopOpacity="0.85" />
          </LinearGradient>
          <LinearGradient id="wave4_secondary" x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0%" stopColor={bd('#EDE9FE')} stopOpacity="0.7" />
            <Stop offset="100%" stopColor={bd('#E0F4FC')} stopOpacity="0.8" />
          </LinearGradient>
        </Defs>

        {/* Backdrop */}
        <Path
          d="M 14.5 123.1 C 22.9 116.0, 50.2 101.8, 60.0 88.3 C 69.8 74.8, 63.0 53.5, 73.6 41.9 C 84.2 30.3, 106.2 20.0, 123.6 18.7 C 141.1 17.4, 160.0 34.8, 178.2 34.2 C 196.4 33.5, 214.5 17.4, 232.7 14.9 C 250.9 12.3, 274.4 11.6, 287.3 18.7 C 300.2 25.8, 306.2 43.2, 310.0 57.4 C 313.8 71.5, 318.3 91.5, 310.0 103.7 C 301.7 116.0, 274.4 119.2, 260.0 130.8 C 245.6 142.4, 231.2 158.5, 223.6 173.3 C 216.1 188.1, 225.2 208.7, 214.5 219.7 C 203.9 230.6, 178.2 236.4, 160.0 239.0 C 141.8 241.6, 123.6 239.0, 105.5 235.1 C 87.3 231.3, 66.8 225.5, 50.9 215.8 C 35.0 206.2, 16.8 191.3, 10.0 177.2 C 3.2 163.0, 9.2 139.8, 10.0 130.8 C 10.8 121.8, 6.2 130.2, 14.5 123.1 Z"
          fill="url(#wave4_primary)"
        />
        <Path
          d="M 39.3 123.4 C 45.9 117.8, 67.2 106.6, 74.9 95.9 C 82.6 85.2, 77.3 68.4, 85.6 59.2 C 93.9 50.0, 111.1 41.8, 124.8 40.8 C 138.4 39.8, 153.2 53.5, 167.4 53.1 C 181.6 52.6, 195.8 39.8, 209.9 37.8 C 224.1 35.8, 242.4 35.3, 252.4 40.8 C 262.5 46.4, 267.2 60.1, 270.2 71.3 C 273.1 82.5, 276.7 98.3, 270.2 108.0 C 263.7 117.7, 242.4 120.2, 231.2 129.5 C 219.9 138.6, 208.7 151.4, 202.8 163.1 C 196.9 174.8, 204.0 191.1, 195.8 199.8 C 187.5 208.5, 167.4 213.0, 153.2 215.1 C 139.0 217.1, 124.8 215.1, 110.6 212.0 C 96.4 209.0, 80.5 204.4, 68.2 196.7 C 55.9 189.1, 41.7 177.3, 36.4 166.1 C 31.1 154.9, 35.8 136.6, 36.4 129.5 C 37.0 122.4, 33.5 128.9, 39.3 123.4 Z"
          fill="url(#wave4_secondary)"
        />
        <Path
          d="M 30 60 C 70 35, 120 55, 180 40 C 230 25, 280 50, 305 80"
          stroke="#F59E0B"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeDasharray="6 8"
          opacity="0.35"
          fill="none"
        />
        <Path
          d="M 25 198 C 65 218, 135 212, 195 232 C 245 248, 290 222, 310 188"
          stroke="#29ABE2"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeDasharray="6 8"
          opacity="0.35"
          fill="none"
        />
        <Ellipse
          cx="75"
          cy="48"
          rx="16"
          ry="8"
          fill={bd('#FFFFFF')}
          opacity="0.8"
        />
        <Ellipse
          cx="262"
          cy="170"
          rx="14"
          ry="7"
          fill={bd('#FFFFFF')}
          opacity="0.8"
        />

        {/* ── Foreground: phone with the saved case ── */}
        <Ellipse
          cx="150"
          cy="224"
          rx="62"
          ry="7"
          fill="#0F172A"
          opacity="0.10"
        />
        <Rect
          x="104"
          y="40"
          width="96"
          height="180"
          rx="16"
          fill="#0F172A"
          opacity="0.10"
          transform="translate(0, 5)"
        />
        <Rect
          x="104"
          y="40"
          width="96"
          height="180"
          rx="16"
          fill="#FFFFFF"
          stroke="#D5E3EE"
          strokeWidth="1.5"
        />
        <Rect x="136" y="48" width="32" height="5" rx="2.5" fill="#E2EDF4" />

        {/* Case rows on the phone */}
        <Rect x="114" y="64" width="76" height="34" rx="8" fill="#FEF3C7" />
        <Circle cx="127" cy="81" r="7" fill="#F59E0B" />
        <Rect
          x="139"
          y="75"
          width="40"
          height="4.5"
          rx="2.25"
          fill="#D97706"
          opacity="0.55"
        />
        <Rect
          x="139"
          y="84"
          width="28"
          height="4"
          rx="2"
          fill="#D97706"
          opacity="0.35"
        />
        <Rect x="114" y="106" width="76" height="26" rx="8" fill="#F1F7FB" />
        <Rect
          x="122"
          y="113"
          width="44"
          height="4.5"
          rx="2.25"
          fill="#CBD5E1"
        />
        <Rect x="122" y="122" width="30" height="4" rx="2" fill="#E2EDF4" />
        <Rect x="114" y="138" width="76" height="26" rx="8" fill="#F1F7FB" />
        <Rect
          x="122"
          y="145"
          width="50"
          height="4.5"
          rx="2.25"
          fill="#CBD5E1"
        />
        <Rect x="122" y="154" width="24" height="4" rx="2" fill="#E2EDF4" />

        {/* "Saved on phone" check */}

        {/* No-signal badge */}
        <Circle
          cx="82"
          cy="98"
          r="21"
          fill="#0F172A"
          opacity="0.10"
          transform="translate(0, 3)"
        />
        <Circle
          cx="82"
          cy="96"
          r="20"
          fill="#FFFFFF"
          stroke="#D5E3EE"
          strokeWidth="1.3"
        />

        {/* Cloud with sync arrows */}
        <Path
          d="M 216 98 C 204 98, 200 84, 210 79 C 210 67, 226 62, 233 71 C 240 61, 258 65, 257 79 C 268 80, 268 98, 256 98 Z"
          fill="#0F172A"
          opacity="0.10"
          transform="translate(0, 4)"
        />
        <Path
          d="M 216 98 C 204 98, 200 84, 210 79 C 210 67, 226 62, 233 71 C 240 61, 258 65, 257 79 C 268 80, 268 98, 256 98 Z"
          fill="#FFFFFF"
          stroke="#D5E3EE"
          strokeWidth="1.5"
        />
        <Path
          d="M 210 116 C 218 124, 216 136, 204 142"
          stroke="#29ABE2"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeDasharray="4 5"
          opacity="0.7"
          fill="none"
        />

        {/* Sparkles */}
        <Circle cx="52" cy="150" r="3" fill="#29ABE2" opacity="0.6" />
        <Circle cx="270" cy="128" r="3" fill="#FBBF24" opacity="0.8" />
        <Circle cx="236" cy="196" r="2.4" fill="#8DCC20" opacity="0.8" />
        <Path
          d="M 62 184 L 64 189 L 69 191 L 64 193 L 62 198 L 60 193 L 55 191 L 60 189 Z"
          fill="#FBBF24"
          opacity="0.85"
        />
      </Svg>
      {/* No signal: the wifi badge pulses */}
      <Layer f={f} origin={[82, 96]} style={beats(p, 2, 1.08)}>
        <G transform="translate(82, 99)">
          <Path
            d="M -11 -5 C -5 -11, 5 -11, 11 -5"
            stroke="#F59E0B"
            strokeWidth="2.6"
            strokeLinecap="round"
            fill="none"
          />
          <Path
            d="M -6.5 0 C -3 -4, 3 -4, 6.5 0"
            stroke="#F59E0B"
            strokeWidth="2.6"
            strokeLinecap="round"
            fill="none"
          />
          <Circle cx="0" cy="5" r="2.2" fill="#F59E0B" />
          <Path
            d="M -12 -12 L 12 10"
            stroke="#E53935"
            strokeWidth="2.6"
            strokeLinecap="round"
          />
        </G>
      </Layer>
      {/* The case is saved on the phone */}
      <Layer f={f} origin={[152, 189]} style={pop(p, 0.12)}>
        <Rect x="122" y="178" width="60" height="22" rx="11" fill="#DCFCE7" />
        <Path
          d="M 131 189 L 135 193 L 142 185"
          stroke="#65A30D"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        />
        <Rect
          x="147"
          y="186.5"
          width="27"
          height="5"
          rx="2.5"
          fill="#65A30D"
          opacity="0.5"
        />
      </Layer>
      {/* Changes travel up to the cloud while the sync arrows turn */}
      <Layer
        f={f}
        origin={[204, 142]}
        style={trips(p, f, 3, [204, 142], [214, 112])}
      >
        <Circle cx="204" cy="142" r="3.4" fill="#29ABE2" />
      </Layer>
      <Layer f={f} origin={[234, 84]} style={spin(p, 2)}>
        <G transform="translate(234, 84)">
          <Path
            d="M -8 -1 A 8 8 0 0 1 6 -5"
            stroke="#29ABE2"
            strokeWidth="2.4"
            strokeLinecap="round"
            fill="none"
          />
          <Path
            d="M 6 -10 L 6 -5 L 1 -5"
            stroke="#29ABE2"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
          />
          <Path
            d="M 8 1 A 8 8 0 0 1 -6 5"
            stroke="#29ABE2"
            strokeWidth="2.4"
            strokeLinecap="round"
            fill="none"
          />
          <Path
            d="M -6 10 L -6 5 L -1 5"
            stroke="#29ABE2"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
          />
        </G>
      </Layer>
    </View>
  );
}
