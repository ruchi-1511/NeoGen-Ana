import React from 'react';
import useBackdrop from './useBackdrop';
import Svg, {
  Path,
  Circle,
  Ellipse,
  Defs,
  LinearGradient,
  Stop,
} from 'react-native-svg';

/**
 * LoginHeroBackgroundSvg:
 * Clean, high-tech clinical SVG backdrop for the Login screen illustration:
 * - Symmetrical Surgical Spotlight Halo (smooth elliptical portal)
 * - Concentric Precision Orbital Rings in Cerulean Blue (#29ABE2) & Lime Green (#8DCC20)
 * - Soft surgical overhead lighting glow
 * - Geometric clinical plus icons (+) and ECG rhythm trace
 * - 100% clean geometry: no irregular wavy blobs or jagged contours
 */
export default function LoginHeroBackgroundSvg({
  width = '100%',
  height = 220,
}) {
  const bd = useBackdrop();
  return (
    <Svg width={width} height={height} viewBox="0 0 380 220" fill="none">
      <Defs>
        {/* Soft Clinical Spotlight Gradient */}
        <LinearGradient id="spotlight_halo" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0%" stopColor={bd('#E0F4FC')} stopOpacity="0.85" />
          <Stop offset="65%" stopColor={bd('#EAF6FB')} stopOpacity="0.7" />
          <Stop offset="100%" stopColor={bd('#F8FAFC')} stopOpacity="0.5" />
        </LinearGradient>

        {/* Inner Luminous Core */}
        <LinearGradient id="core_luminous" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0%" stopColor={bd('#FFFFFF')} stopOpacity="0.8" />
          <Stop offset="100%" stopColor={bd('#F0F8FF')} stopOpacity="0.2" />
        </LinearGradient>
      </Defs>

      {/* ── Layer 1: Outer Precision Orbital Ring (Cerulean #29ABE2) ── */}
      <Ellipse
        cx="190"
        cy="115"
        rx="168"
        ry="94"
        stroke="#29ABE2"
        strokeWidth="1.6"
        strokeDasharray="6 8"
        opacity="0.45"
        fill="none"
      />

      {/* ── Layer 2: Inner Accent Orbital Ring (Fresh Lime #8DCC20) ── */}
      <Ellipse
        cx="190"
        cy="115"
        rx="154"
        ry="86"
        stroke="#8DCC20"
        strokeWidth="1.4"
        strokeDasharray="4 6"
        opacity="0.38"
        fill="none"
      />

      {/* ── Layer 3: Main Soft Symmetrical Spotlight Halo ── */}
      <Ellipse cx="190" cy="115" rx="142" ry="80" fill="url(#spotlight_halo)" />

      {/* ── Layer 4: Inner Core Radiance ── */}
      <Ellipse cx="190" cy="110" rx="105" ry="58" fill="url(#core_luminous)" />

      {/* ── Layer 5: Soft Overhead Surgical Light Beam Glow ── */}
      <Ellipse cx="190" cy="40" rx="64" ry="24" fill={bd('#FFFFFF')} opacity="0.65" />

      {/* ── Layer 6: Subtle Cardiac ECG Rhythm Wave on Left Flank ── */}
      <Path
        d="M 14 112 H 28 L 32 102 L 36 122 L 40 106 L 44 116 L 47 112 H 62"
        stroke="#8DCC20"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity="0.45"
        fill="none"
      />

      {/* ── Layer 7: Floating Geometric Clinical Plus (+) Accents ── */}
      {/* Top Left (+) */}
      <Path
        d="M 38 31 V 41 M 33 36 H 43"
        stroke="#29ABE2"
        strokeWidth="2.4"
        strokeLinecap="round"
        opacity="0.55"
      />

      {/* Top Right (+) */}
      <Path
        d="M 345 27 V 37 M 340 32 H 350"
        stroke="#8DCC20"
        strokeWidth="2.4"
        strokeLinecap="round"
        opacity="0.55"
      />

      {/* Mid-Lower Left (+) */}
      <Path
        d="M 24 140 V 150 M 19 145 H 29"
        stroke="#159FD8"
        strokeWidth="2.2"
        strokeLinecap="round"
        opacity="0.45"
      />

      {/* Lower Right (+) */}
      <Path
        d="M 352 170 V 180 M 347 175 H 357"
        stroke="#29ABE2"
        strokeWidth="2"
        strokeLinecap="round"
        opacity="0.4"
      />

      {/* Micro Clinical Dots */}
      <Circle cx="55" cy="54" r="2.5" fill="#29ABE2" opacity="0.4" />
      <Circle cx="330" cy="65" r="2.5" fill="#8DCC20" opacity="0.4" />
      <Circle cx="358" cy="115" r="2" fill="#29ABE2" opacity="0.35" />
    </Svg>
  );
}
