import React from 'react';
import Svg, {
  Path,
  Rect,
  Circle,
  Ellipse,
  G,
  Defs,
  LinearGradient,
  Stop,
  Text as SvgText,
} from 'react-native-svg';

/**
 * LoginHeroIllustration:
 * Exact vector recreation of user's reference image in NeoGenAna's official color palette:
 * - Brand Cerulean Blue (#29ABE2)
 * - Brand Deep Navy (#142249)
 * - Brand Accent Lime (#8DCC20)
 * - Soft Medical Tint (#E0F4FC, #DCFCE7, #FFFFFF)
 *
 * Scene:
 * 1. 3/4 Back-profile Anesthesiologist in Cerulean scrubs and cap (#29ABE2) with white surgical mask.
 * 2. Gloved hands adjusting/squeezing the Lime Green Anesthesia Reservoir Breathing Bag (#8DCC20).
 * 3. Flexible corrugated breathing hose connecting to the anesthesia machine.
 * 4. Multiparameter Patient Monitor in Deep Navy (#142249):
 *    - Green ECG trace (#8DCC20) with '72'
 *    - Cyan SpO2 trace (#29ABE2) with '98'
 *    - Amber ETCO2 trace (#FBBF24) with '14'
 * 5. Overhead articulated Surgical Operating Theater Lamp with multi-lens illumination.
 * 6. Organic flowing base curves that smoothly transition into pure white (#FFFFFF).
 */
export default function LoginHeroIllustration({
  width = '100%',
  height = 230,
}) {
  return (
    <Svg width={width} height={height} viewBox="0 0 380 230" fill="none">
      <Defs>
        <LinearGradient id="bgGrad1" x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0%" stopColor="#E0F4FC" stopOpacity="0.85" />
          <Stop offset="60%" stopColor="#F0F8FF" stopOpacity="0.75" />
          <Stop offset="100%" stopColor="#FFFFFF" stopOpacity="1" />
        </LinearGradient>
        <LinearGradient id="bgGrad2" x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0%" stopColor="#DCFCE7" stopOpacity="0.7" />
          <Stop offset="100%" stopColor="#E0F4FC" stopOpacity="0.8" />
        </LinearGradient>
        <LinearGradient id="scrubGrad" x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0%" stopColor="#29ABE2" />
          <Stop offset="100%" stopColor="#1A9FD8" />
        </LinearGradient>
        <LinearGradient id="bagGrad" x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0%" stopColor="#8DCC20" />
          <Stop offset="100%" stopColor="#65A30D" />
        </LinearGradient>
      </Defs>

      {/* ── Background Fluid Waves (Using Exact Palette) ── */}
      <Path
        d="M 0 110 C 20 50, 70 15, 160 20 C 240 25, 300 10, 360 40 C 380 50, 380 170, 360 200 C 320 230, 230 228, 150 224 C 80 220, 10 180, 0 110 Z"
        fill="url(#bgGrad1)"
      />

      <Path
        d="M 20 105 C 35 60, 95 28, 175 30 C 245 32, 305 18, 335 55 C 365 92, 355 160, 325 190 C 285 220, 205 218, 135 214 C 70 210, 30 160, 20 105 Z"
        fill="url(#bgGrad2)"
      />

      {/* Dashed fluid accent lines */}
      <Path
        d="M 24 40 C 74 18, 140 32, 200 20 C 260 8, 320 26, 360 50"
        stroke="#29ABE2"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeDasharray="6 8"
        opacity="0.35"
        fill="none"
      />
      <Path
        d="M 15 170 C 70 190, 150 185, 220 202 C 280 215, 330 195, 365 165"
        stroke="#8DCC20"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeDasharray="6 8"
        opacity="0.35"
        fill="none"
      />

      {/* ── Overhead Surgical Operating Light (Center-Top) ── */}
      <G transform="translate(205, 8)">
        {/* Articulating ceiling suspension arm */}
        <Path
          d="M 85 -8 V 22 L 40 45"
          stroke="#142249"
          strokeWidth="3.2"
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        />
        <Path
          d="M 85 -8 V 22 L 40 45"
          stroke="#CBD5E1"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        />

        {/* Central swivel handle joint */}
        <Circle cx="40" cy="45" r="4.5" fill="#142249" />

        {/* Main Circular Surgical Lamp Housing (Angled ellipse) */}
        <G transform="rotate(-18, 40, 45)">
          <Ellipse
            cx="40"
            cy="45"
            rx="46"
            ry="24"
            fill="#FFFFFF"
            stroke="#142249"
            strokeWidth="2.8"
          />
          {/* Inner metallic reflector rim */}
          <Ellipse
            cx="40"
            cy="45"
            rx="40"
            ry="19"
            fill="#E0F4FC"
            stroke="#29ABE2"
            strokeWidth="1.4"
          />

          {/* 4 Multi-lens LED illumination bulbs */}
          <Circle
            cx="24"
            cy="40"
            r="7"
            fill="#FFFFFF"
            stroke="#142249"
            strokeWidth="1.8"
          />
          <Circle cx="24" cy="40" r="4.5" fill="#FEF08A" opacity="0.8" />

          <Circle
            cx="56"
            cy="40"
            r="7"
            fill="#FFFFFF"
            stroke="#142249"
            strokeWidth="1.8"
          />
          <Circle cx="56" cy="40" r="4.5" fill="#FEF08A" opacity="0.8" />

          <Circle
            cx="32"
            cy="52"
            r="6.5"
            fill="#FFFFFF"
            stroke="#142249"
            strokeWidth="1.8"
          />
          <Circle cx="32" cy="52" r="4" fill="#FEF08A" opacity="0.8" />

          <Circle
            cx="48"
            cy="52"
            r="6.5"
            fill="#FFFFFF"
            stroke="#142249"
            strokeWidth="1.8"
          />
          <Circle cx="48" cy="52" r="4" fill="#FEF08A" opacity="0.8" />

          {/* Central sterile positioning handle */}
          <Circle cx="40" cy="45" r="3.5" fill="#142249" />
          <Path
            d="M 40 45 V 55"
            stroke="#142249"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
        </G>
      </G>

      {/* ── Multiparameter Anesthesia Monitor & Workstation (Right Side) ── */}
      <G transform="translate(245, 62)">
        {/* Monitor Outer Casing */}
        <Rect
          x="0"
          y="0"
          width="125"
          height="88"
          rx="12"
          fill="#FFFFFF"
          stroke="#142249"
          strokeWidth="2.8"
        />

        {/* Deep Navy Screen Display (#142249) */}
        <Rect x="5" y="5" width="115" height="78" rx="8" fill="#142249" />

        {/* 1. Top Waveform: Cardiac ECG in Lime Green (#8DCC20) + Number 72 */}
        <Path
          d="M 9 22 H 24 L 28 12 L 32 30 L 36 15 L 40 25 L 43 22 H 72"
          stroke="#8DCC20"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <SvgText
          x="88"
          y="26"
          fill="#8DCC20"
          fontSize="15"
          fontWeight="bold"
          fontFamily="System"
        >
          72
        </SvgText>

        {/* 2. Middle Waveform: SpO2 Pleth in Cerulean Blue (#29ABE2) + Number 98 */}
        <Path
          d="M 9 44 Q 16 36, 23 44 T 37 44 T 51 44 T 65 44 H 72"
          stroke="#29ABE2"
          strokeWidth="2"
          strokeLinecap="round"
          fill="none"
        />
        <SvgText
          x="88"
          y="48"
          fill="#29ABE2"
          fontSize="15"
          fontWeight="bold"
          fontFamily="System"
        >
          98
        </SvgText>

        {/* 3. Bottom Waveform: Capnography ETCO2 in Amber/Orange (#FBBF24) + Number 14 */}
        <Path
          d="M 9 66 H 18 V 57 H 32 V 66 H 42 V 57 H 56 V 66 H 72"
          stroke="#FBBF24"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        />
        <SvgText
          x="88"
          y="69"
          fill="#FBBF24"
          fontSize="15"
          fontWeight="bold"
          fontFamily="System"
        >
          14
        </SvgText>

        {/* Workstation Console Stand underneath */}
        <Path
          d="M 45 88 L 40 106 H 82 L 77 88"
          stroke="#142249"
          strokeWidth="2.4"
          fill="#E2EDF4"
        />
        <Rect x="28" y="106" width="66" height="7" rx="3.5" fill="#142249" />

        {/* Anesthesia Machine Body details */}
        <Rect
          x="15"
          y="113"
          width="92"
          height="42"
          rx="6"
          fill="#F4FBFF"
          stroke="#142249"
          strokeWidth="2.2"
        />
        {/* Flowmeter gas tubes */}
        <Rect
          x="26"
          y="120"
          width="8"
          height="26"
          rx="2"
          fill="#E0F4FC"
          stroke="#142249"
          strokeWidth="1.5"
        />
        <Rect
          x="38"
          y="120"
          width="8"
          height="26"
          rx="2"
          fill="#DCFCE7"
          stroke="#142249"
          strokeWidth="1.5"
        />
        {/* Twin agent canisters (Yellow & Purple) */}
        <Rect
          x="58"
          y="122"
          width="16"
          height="22"
          rx="4"
          fill="#FDE047"
          stroke="#142249"
          strokeWidth="1.6"
        />
        <Rect
          x="78"
          y="122"
          width="16"
          height="22"
          rx="4"
          fill="#C084FC"
          stroke="#142249"
          strokeWidth="1.6"
        />
      </G>

      {/* ── Flexible Corrugated Anesthesia Hose Loop ── */}
      <Path
        d="M 232 142 C 242 165, 235 190, 218 200 C 205 208, 190 200, 196 175 C 198 165, 205 152, 212 144"
        stroke="#142249"
        strokeWidth="4"
        strokeLinecap="round"
        fill="none"
      />
      <Path
        d="M 232 142 C 242 165, 235 190, 218 200 C 205 208, 190 200, 196 175 C 198 165, 205 152, 212 144"
        stroke="#E0F4FC"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeDasharray="2 3"
        fill="none"
      />

      {/* ── Green Anesthesia Reservoir Breathing Bag (#8DCC20) ── */}
      <G transform="translate(196, 142)">
        {/* Connecting valve / port */}
        <Rect
          x="4"
          y="-8"
          width="14"
          height="8"
          rx="2"
          fill="#29ABE2"
          stroke="#142249"
          strokeWidth="2"
        />

        {/* Teardrop Green Rubber Reservoir Bag */}
        <Path
          d="M 11 0 C 18 10, 26 25, 24 44 C 22 58, 2 58, 0 44 C -2 25, 6 10, 11 0 Z"
          fill="url(#bagGrad)"
          stroke="#142249"
          strokeWidth="2.6"
          strokeLinejoin="round"
        />
        {/* Bag highlight */}
        <Path
          d="M 16 16 C 19 26, 18 36, 16 46"
          stroke="#DCFCE7"
          strokeWidth="1.8"
          strokeLinecap="round"
          fill="none"
          opacity="0.8"
        />
      </G>

      {/* ── The Anesthesiologist (3/4 Back-Angle View in Cerulean #29ABE2) ── */}
      <G transform="translate(90, 52)">
        {/* Doctor Back/Torso in Cerulean Blue (#29ABE2) */}
        <Path
          d="M -22 170 C -18 120, -5 95, 30 92 C 58 90, 84 105, 96 142 L 80 170 Z"
          fill="url(#scrubGrad)"
          stroke="#142249"
          strokeWidth="2.8"
          strokeLinejoin="round"
        />

        {/* Scrub Fabric Fold Accents */}
        <Path
          d="M 10 115 C 22 128, 38 138, 55 145"
          stroke="#142249"
          strokeWidth="2"
          strokeLinecap="round"
          fill="none"
          opacity="0.6"
        />
        <Path
          d="M -2 140 C 12 148, 26 156, 38 162"
          stroke="#142249"
          strokeWidth="1.8"
          strokeLinecap="round"
          fill="none"
          opacity="0.5"
        />

        {/* Right Arm extended forward holding the breathing bag */}
        <Path
          d="M 68 120 C 82 126, 102 135, 115 145 L 108 162 C 95 152, 78 140, 64 135 Z"
          fill="#1A9FD8"
          stroke="#142249"
          strokeWidth="2.6"
          strokeLinejoin="round"
        />

        {/* Gloved Hand squeezing the green bag */}
        <G transform="translate(112, 145)">
          <Path
            d="M 0 0 C 8 4, 14 12, 12 20 C 10 26, 0 24, -4 18 C -6 12, -4 4, 0 0 Z"
            fill="#BAE6FD"
            stroke="#142249"
            strokeWidth="2.4"
          />
          {/* Fingers wrapping */}
          <Path
            d="M 2 8 C 6 10, 8 15, 6 18"
            stroke="#142249"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
        </G>

        {/* Neck */}
        <Path
          d="M 28 72 L 44 72 L 42 94 L 26 94 Z"
          fill="#FDE68A"
          stroke="#142249"
          strokeWidth="2.2"
        />

        {/* Dark Hair under cap */}
        <Path
          d="M 18 58 C 16 70, 24 82, 38 80 C 42 80, 48 76, 50 68 Z"
          fill="#142249"
        />

        {/* Surgical Face Mask */}
        <Path
          d="M 44 60 C 44 55, 60 55, 60 62 L 56 75 C 56 80, 42 80, 40 74 Z"
          fill="#FFFFFF"
          stroke="#142249"
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
        <Path
          d="M 46 68 H 56"
          stroke="#29ABE2"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
        {/* Mask Ear Strap */}
        <Path
          d="M 40 68 C 36 66, 32 64, 30 68"
          stroke="#29ABE2"
          strokeWidth="1.6"
          fill="none"
        />

        {/* Cerulean Surgical Cap (#29ABE2) */}
        <Path
          d="M 8 50 C 6 18, 54 12, 58 42 C 60 52, 55 62, 48 66 C 36 68, 16 66, 8 50 Z"
          fill="#29ABE2"
          stroke="#142249"
          strokeWidth="2.8"
          strokeLinejoin="round"
        />
        {/* Cap fold contour */}
        <Path
          d="M 12 44 C 22 40, 36 42, 48 48"
          stroke="#142249"
          strokeWidth="2"
          strokeLinecap="round"
          fill="none"
          opacity="0.7"
        />
        <Circle cx="22" cy="34" r="2" fill="#FFFFFF" opacity="0.6" />
        <Circle cx="34" cy="28" r="2" fill="#FFFFFF" opacity="0.6" />
        <Circle cx="44" cy="36" r="2" fill="#FFFFFF" opacity="0.6" />
      </G>

      {/* ── Base Organic Leaves & Smooth Edge Foundation ── */}
      {/* Base Leaves (Left) */}
      <Path
        d="M 68 205 C 48 200, 32 178, 40 160 C 54 164, 68 182, 68 205 Z"
        fill="#0D9488"
        stroke="#142249"
        strokeWidth="2.4"
        strokeLinejoin="round"
      />
      <Path
        d="M 78 212 C 58 216, 44 204, 50 188 C 64 190, 76 200, 78 212 Z"
        fill="#8DCC20"
        stroke="#142249"
        strokeWidth="2.4"
        strokeLinejoin="round"
      />

      {/* Base Leaves (Right) */}
      <Path
        d="M 345 208 C 362 212, 376 195, 370 178 C 358 182, 350 196, 345 208 Z"
        fill="#29ABE2"
        stroke="#142249"
        strokeWidth="2.4"
        strokeLinejoin="round"
      />
      <Path
        d="M 335 200 C 348 192, 360 172, 354 160 C 344 166, 336 178, 335 200 Z"
        fill="#A3E635"
        stroke="#142249"
        strokeWidth="2.4"
        strokeLinejoin="round"
      />

      {/* Pure White Seamless Flowing Base Ribbon */}
      <Path
        d="M -10 220 Q 80 195, 180 215 T 390 205 L 390 235 L -10 235 Z"
        fill="#FFFFFF"
      />
    </Svg>
  );
}
