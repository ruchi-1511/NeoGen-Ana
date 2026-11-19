import React from 'react';
import useBackdrop from './useBackdrop';
import Svg, {
  Path,
  Rect,
  Circle,
  Ellipse,
  G,
  Defs,
  LinearGradient,
  Stop,
} from 'react-native-svg';

/**
 * Slide 1: Pre-Operative Clinical Assessment
 * Refinement: Expansive layered fluid waves in the background instead of a small blob,
 * with increased background size while keeping the illustration size perfect.
 */
export function PreOpIllustration({ width = 320, height = 250 }) {
  const bd = useBackdrop();
  return (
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
      <Ellipse cx="55" cy="45" rx="16" ry="8" fill={bd('#FFFFFF')} opacity="0.75" />
      <Ellipse cx="265" cy="65" rx="16" ry="7" fill={bd('#FFFFFF')} opacity="0.8" />

      {/* ── Base Organic Leaves ── */}
      <Path
        d="M 105 200 C 80 195, 60 170, 65 150 C 80 155, 105 175, 105 200 Z"
        fill="#0D9488"
        stroke="#142249"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      <Path
        d="M 120 210 C 95 215, 75 200, 80 180 C 98 182, 115 195, 120 210 Z"
        fill="#8DCC20"
        stroke="#142249"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      <Path
        d="M 205 205 C 230 210, 250 190, 245 170 C 228 175, 210 190, 205 205 Z"
        fill="#29ABE2"
        stroke="#142249"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      <Path
        d="M 195 195 C 215 185, 235 160, 230 145 C 215 152, 200 170, 195 195 Z"
        fill="#A3E635"
        stroke="#142249"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />

      {/* ── Doctor's Arm & White Clinical Sleeve at Bottom ── */}
      <G transform="translate(142, 190)">
        <Path
          d="M 0 16 L 36 16 L 36 40 L 0 40 Z"
          fill="#1A9FD8"
          stroke="#142249"
          strokeWidth="2.8"
          strokeLinejoin="round"
        />
        <Rect
          x="-3"
          y="8"
          width="42"
          height="10"
          rx="5"
          fill="#FFFFFF"
          stroke="#142249"
          strokeWidth="2.5"
        />
      </G>

      {/* ── Stylized Hand (Fingers Wrapping Clipboard from Left) ── */}
      <Rect
        x="106"
        y="98"
        width="30"
        height="14"
        rx="7"
        fill="#FDE68A"
        stroke="#142249"
        strokeWidth="2.5"
      />
      <Rect
        x="104"
        y="116"
        width="32"
        height="14"
        rx="7"
        fill="#FDE68A"
        stroke="#142249"
        strokeWidth="2.5"
      />
      <Rect
        x="106"
        y="134"
        width="30"
        height="14"
        rx="7"
        fill="#FDE68A"
        stroke="#142249"
        strokeWidth="2.5"
      />
      <Rect
        x="108"
        y="152"
        width="28"
        height="14"
        rx="7"
        fill="#FDE68A"
        stroke="#142249"
        strokeWidth="2.5"
      />

      {/* ── Main Clinical Digital Clipboard / Tablet ── */}
      <G transform="translate(128, 40)">
        <Rect
          x="0"
          y="0"
          width="78"
          height="148"
          rx="18"
          fill="#FFFFFF"
          stroke="#142249"
          strokeWidth="2.8"
        />

        {/* Top Metallic Cerulean Clip */}
        <Rect
          x="20"
          y="-8"
          width="38"
          height="14"
          rx="5"
          fill="#29ABE2"
          stroke="#142249"
          strokeWidth="2.2"
        />
        <Circle cx="39" cy="-1" r="2.5" fill="#FFFFFF" />

        {/* Screen Area */}
        <Rect x="5" y="10" width="68" height="128" rx="12" fill="#F4FBFF" />

        {/* Patient Profile Row */}
        <G transform="translate(10, 18)">
          <Circle
            cx="8"
            cy="8"
            r="7"
            fill="#29ABE2"
            stroke="#142249"
            strokeWidth="1.8"
          />
          <Circle cx="8" cy="6.5" r="3" fill="#FFFFFF" />
          <Rect x="20" y="3" width="34" height="4.5" rx="2" fill="#142249" />
          <Rect x="20" y="10" width="22" height="3.5" rx="1.5" fill="#8DCC20" />
        </G>

        {/* Clinical Checklist Row 1 */}
        <G transform="translate(10, 42)">
          <Circle
            cx="6"
            cy="6"
            r="6"
            fill="#8DCC20"
            stroke="#142249"
            strokeWidth="1.6"
          />
          <Path
            d="M 4 6 L 5.5 7.5 L 8.5 4.5"
            stroke="#FFFFFF"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <Rect x="16" y="3" width="38" height="5" rx="2" fill="#142249" />
        </G>

        {/* Clinical Checklist Row 2 */}
        <G transform="translate(10, 60)">
          <Circle
            cx="6"
            cy="6"
            r="6"
            fill="#8DCC20"
            stroke="#142249"
            strokeWidth="1.6"
          />
          <Path
            d="M 4 6 L 5.5 7.5 L 8.5 4.5"
            stroke="#FFFFFF"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <Rect x="16" y="3" width="32" height="5" rx="2" fill="#142249" />
        </G>

        {/* Clinical Checklist Row 3 */}
        <G transform="translate(10, 78)">
          <Circle
            cx="6"
            cy="6"
            r="6"
            fill="#8DCC20"
            stroke="#142249"
            strokeWidth="1.6"
          />
          <Path
            d="M 4 6 L 5.5 7.5 L 8.5 4.5"
            stroke="#FFFFFF"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <Rect x="16" y="3" width="35" height="5" rx="2" fill="#142249" />
        </G>

        {/* Cardiac Rhythm EKG Strip */}
        <G transform="translate(8, 98)">
          <Rect x="0" y="0" width="52" height="24" rx="6" fill="#142249" />
          <Path
            d="M 4 12 H 14 L 18 4 L 22 20 L 26 8 L 30 16 L 33 12 H 48"
            stroke="#29ABE2"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </G>

        {/* ASA Clearance Pill Badge at Bottom */}
        <Rect
          x="8"
          y="126"
          width="52"
          height="8"
          rx="4"
          fill="#D9F2CB"
          stroke="#8DCC20"
          strokeWidth="1.4"
        />
      </G>

      {/* Thumb Resting on Right */}
      <Path
        d="M 206 120 C 215 120, 225 135, 220 155 C 212 155, 206 145, 206 120 Z"
        fill="#FDE68A"
        stroke="#142249"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />

      {/* Stethoscope */}
      <Path
        d="M 58 205 C 75 238, 130 238, 145 205"
        stroke={bd('#142249')}
        strokeWidth="3.5"
        strokeLinecap="round"
        fill="none"
      />
      <Circle
        cx="58"
        cy="205"
        r="12"
        fill="#E2EDF4"
        stroke="#142249"
        strokeWidth="2.4"
      />
      <Circle cx="58" cy="205" r="6" fill="#29ABE2" />

      {/* Floating Badges */}
      <G transform="translate(42, 80)">
        <Circle
          cx="14"
          cy="14"
          r="14"
          fill="#29ABE2"
          stroke="#142249"
          strokeWidth="2.4"
        />
        <Path
          d="M 14 8 V 20 M 8 14 H 20"
          stroke="#FFFFFF"
          strokeWidth="3"
          strokeLinecap="round"
        />
      </G>

      <G transform="translate(245, 60)">
        <Circle
          cx="15"
          cy="15"
          r="15"
          fill="#8DCC20"
          stroke="#142249"
          strokeWidth="2.4"
        />
        <Path
          d="M 10 15 L 13.5 18.5 L 20 11.5"
          stroke="#FFFFFF"
          strokeWidth="2.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </G>
    </Svg>
  );
}

/**
 * Slide 2: Intra-Operative Anesthesia & Surgical Workstation
 * Refinement: Expansive layered fluid waves in the background instead of a small blob,
 * with increased background size while keeping the illustration size perfect.
 */
export function IntraOpIllustration({ width = 320, height = 250 }) {
  const bd = useBackdrop();
  return (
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
      <Ellipse cx="70" cy="52" rx="16" ry="7" fill={bd('#FFFFFF')} opacity="0.75" />
      <Ellipse cx="260" cy="62" rx="14" ry="6" fill={bd('#FFFFFF')} opacity="0.8" />

      {/* ── Base Organic Leaves ── */}
      <Path
        d="M 85 200 C 65 195, 50 170, 58 150 C 72 155, 85 178, 85 200 Z"
        fill="#0D9488"
        stroke="#142249"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      <Path
        d="M 95 208 C 75 215, 60 198, 68 180 C 82 182, 92 195, 95 208 Z"
        fill="#8DCC20"
        stroke="#142249"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      <Path
        d="M 235 205 C 255 210, 270 190, 262 170 C 248 175, 238 190, 235 205 Z"
        fill="#29ABE2"
        stroke="#142249"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      <Path
        d="M 225 195 C 242 185, 258 160, 250 145 C 238 152, 228 170, 225 195 Z"
        fill="#A3E635"
        stroke="#142249"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />

      {/* ── Floating Prescription Card (Left) ── */}
      <G transform="translate(68, 42) rotate(-10)">
        <Rect
          x="0"
          y="0"
          width="64"
          height="44"
          rx="8"
          fill="#29ABE2"
          stroke="#142249"
          strokeWidth="2.5"
        />
        <Rect x="8" y="8" width="28" height="6" rx="3" fill="#FFFFFF" />
        <Path
          d="M 8 22 H 54 M 8 28 H 48 M 8 34 H 38"
          stroke="#142249"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
      </G>

      {/* ── Floating Syringe (Right) ── */}
      <G transform="translate(182, 38) rotate(18)">
        <Rect
          x="-6"
          y="10"
          width="18"
          height="5"
          rx="2"
          stroke="#142249"
          strokeWidth="2"
          fill="#E2EDF4"
        />
        <Path
          d="M -6 7 V 18"
          stroke="#142249"
          strokeWidth="2.2"
          strokeLinecap="round"
        />

        <Rect
          x="12"
          y="4"
          width="54"
          height="18"
          rx="4"
          fill="#FFFFFF"
          stroke="#142249"
          strokeWidth="2.4"
        />
        <Rect
          x="14"
          y="6"
          width="36"
          height="14"
          rx="2"
          fill="#8DCC20"
          stroke="#142249"
          strokeWidth="1.5"
        />
        <Path
          d="M 24 4 V 8 M 32 4 V 10 M 40 4 V 8 M 48 4 V 10"
          stroke="#142249"
          strokeWidth="1.4"
        />
        <Rect x="66" y="10" width="5" height="5" fill="#142249" />
        <Path
          d="M 71 12.5 H 92"
          stroke="#29ABE2"
          strokeWidth="2"
          strokeLinecap="round"
        />
      </G>

      {/* ── Main Monitor Display (Center Bottom) ── */}
      <G transform="translate(66, 102)">
        <Rect
          x="0"
          y="0"
          width="188"
          height="88"
          rx="14"
          fill="#FFFFFF"
          stroke="#142249"
          strokeWidth="2.8"
        />
        <Rect x="6" y="6" width="176" height="76" rx="10" fill="#142249" />

        {/* Top Status */}
        <Circle cx="18" cy="16" r="3.5" fill="#8DCC20" />
        <Rect x="28" y="13" width="45" height="5" rx="2.5" fill="#687089" />
        <Rect x="135" y="13" width="35" height="5" rx="2.5" fill="#29ABE2" />

        {/* Waveform 1: ECG */}
        <Path
          d="M 12 36 H 38 L 44 22 L 50 52 L 56 28 L 62 42 L 68 36 H 98 L 104 22 L 110 52 L 116 28 L 122 42 L 128 36 H 168"
          stroke="#29ABE2"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Waveform 2: Pleth */}
        <Path
          d="M 12 60 Q 22 50, 32 60 T 52 60 T 72 60 T 92 60 T 112 60 T 132 60 H 168"
          stroke="#8DCC20"
          strokeWidth="2.2"
          strokeLinecap="round"
          fill="none"
        />

        {/* Stand */}
        <Path
          d="M 80 88 L 74 104 H 114 L 108 88"
          stroke="#142249"
          strokeWidth="2.5"
          fill="#E2EDF4"
        />
        <Rect x="62" y="104" width="64" height="6" rx="3" fill={bd('#142249')} />
      </G>
    </Svg>
  );
}

/**
 * Slide 3: Post-Operative PACU Recovery & Sign-Off
 * Refinement: Expansive layered fluid waves in the background instead of a small blob,
 * with increased background size while keeping the illustration size perfect.
 */
export function RecoveryIllustration({ width = 320, height = 250 }) {
  const bd = useBackdrop();
  return (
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
      <Ellipse cx="75" cy="48" rx="16" ry="8" fill={bd('#FFFFFF')} opacity="0.8" />
      <Ellipse cx="255" cy="58" rx="14" ry="7" fill={bd('#FFFFFF')} opacity="0.8" />

      {/* ── Hospital Clinic Buildings (Background) ── */}
      <G transform="translate(100, 48)">
        <Rect
          x="0"
          y="0"
          width="48"
          height="80"
          rx="4"
          fill="#BAE6FD"
          stroke="#142249"
          strokeWidth="2.4"
        />
        <Rect x="8" y="10" width="10" height="12" rx="2" fill="#FFFFFF" />
        <Rect x="26" y="10" width="10" height="12" rx="2" fill="#FFFFFF" />
        <Rect x="8" y="28" width="10" height="12" rx="2" fill="#FFFFFF" />
        <Rect x="26" y="28" width="10" height="12" rx="2" fill="#FFFFFF" />
        <Rect x="8" y="46" width="10" height="12" rx="2" fill="#FFFFFF" />
        <Rect x="26" y="46" width="10" height="12" rx="2" fill="#FFFFFF" />
      </G>

      <G transform="translate(150, 58)">
        <Rect
          x="0"
          y="0"
          width="48"
          height="70"
          rx="4"
          fill="#0D9488"
          stroke="#142249"
          strokeWidth="2.4"
        />
        <Circle
          cx="24"
          cy="20"
          r="10"
          fill="#FFFFFF"
          stroke="#142249"
          strokeWidth="1.8"
        />
        <Path
          d="M 24 14 V 26 M 18 20 H 30"
          stroke="#E53935"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        <Rect x="8" y="38" width="10" height="11" rx="2" fill="#CCFBF1" />
        <Rect x="26" y="38" width="10" height="11" rx="2" fill="#CCFBF1" />
      </G>

      {/* ── Base Ground & Organic Leaves ── */}
      <Ellipse cx="160" cy="210" rx="95" ry="12" fill="#E2EDF4" />

      <Path
        d="M 80 202 C 60 198, 48 175, 55 155 C 70 160, 82 180, 80 202 Z"
        fill="#0D9488"
        stroke="#142249"
        strokeWidth="2.4"
        strokeLinejoin="round"
      />
      <Path
        d="M 90 208 C 70 215, 58 200, 65 182 C 80 184, 88 195, 90 208 Z"
        fill="#8DCC20"
        stroke="#142249"
        strokeWidth="2.4"
        strokeLinejoin="round"
      />
      <Path
        d="M 240 205 C 260 210, 272 192, 265 172 C 250 178, 242 192, 240 205 Z"
        fill="#29ABE2"
        stroke="#142249"
        strokeWidth="2.4"
        strokeLinejoin="round"
      />
      <Path
        d="M 230 195 C 248 185, 262 162, 255 148 C 242 155, 232 172, 230 195 Z"
        fill="#A3E635"
        stroke="#142249"
        strokeWidth="2.4"
        strokeLinejoin="round"
      />

      {/* ── Main Certified Recovery Document ── */}
      <G transform="translate(95, 98)">
        <Rect
          x="0"
          y="0"
          width="130"
          height="105"
          rx="14"
          fill="#FFFFFF"
          stroke="#142249"
          strokeWidth="2.8"
        />

        <G transform="translate(14, 14)">
          <Rect x="0" y="0" width="55" height="7" rx="3.5" fill="#142249" />
          <Rect x="0" y="11" width="35" height="5" rx="2.5" fill="#8DCC20" />
        </G>

        <G transform="translate(14, 38)">
          <Circle
            cx="6"
            cy="6"
            r="6"
            fill="#8DCC20"
            stroke="#142249"
            strokeWidth="1.6"
          />
          <Path
            d="M 4 6 L 5.5 7.5 L 8.5 4.5"
            stroke="#FFFFFF"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <Rect
            x="16"
            y="3"
            width="70"
            height="5"
            rx="2.5"
            fill="#142249"
            opacity="0.8"
          />
        </G>

        <G transform="translate(14, 54)">
          <Circle
            cx="6"
            cy="6"
            r="6"
            fill="#8DCC20"
            stroke="#142249"
            strokeWidth="1.6"
          />
          <Path
            d="M 4 6 L 5.5 7.5 L 8.5 4.5"
            stroke="#FFFFFF"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <Rect
            x="16"
            y="3"
            width="60"
            height="5"
            rx="2.5"
            fill="#142249"
            opacity="0.8"
          />
        </G>

        <G transform="translate(14, 72)">
          <Path
            d="M 4 10 Q 18 2, 32 8 T 60 4 T 84 10"
            stroke="#29ABE2"
            strokeWidth="2.4"
            fill="none"
            strokeLinecap="round"
          />
        </G>
      </G>

      {/* ── Aldrete Medal ── */}
      <G transform="translate(192, 148)">
        <Path
          d="M 18 50 L 28 42 L 38 50 L 34 36 L 22 36 Z"
          fill="#8DCC20"
          stroke="#142249"
          strokeWidth="2.2"
        />
        <Circle
          cx="28"
          cy="26"
          r="26"
          fill="#FBBF24"
          stroke="#142249"
          strokeWidth="2.8"
        />
        <Circle
          cx="28"
          cy="26"
          r="20"
          fill="#8DCC20"
          stroke="#142249"
          strokeWidth="2"
        />
        <Path
          d="M 18 26 L 25 33 L 38 18"
          stroke="#FFFFFF"
          strokeWidth="3.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </G>

      {/* Stethoscope */}
      <Path
        d="M 62 198 C 75 228, 125 228, 140 198"
        stroke={bd('#142249')}
        strokeWidth="3.5"
        strokeLinecap="round"
        fill="none"
      />
      <Circle
        cx="62"
        cy="198"
        r="11"
        fill="#E2EDF4"
        stroke="#142249"
        strokeWidth="2.2"
      />
      <Circle cx="62" cy="198" r="5" fill="#29ABE2" />
    </Svg>
  );
}
