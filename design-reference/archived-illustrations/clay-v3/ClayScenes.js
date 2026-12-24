import React, { useEffect, useState } from 'react';
import { Circle, Ellipse, G, Path, Rect, Text } from 'react-native-svg';
import useBackdrop from '../useBackdrop';
import { ClayScene, Piece, Window, u, useScene, useTimeline, between, travel } from './ClayKit';

// The four Tutorial pictures in the clay 3D style (approved): pieces float into
// place one by one when the slide shows, then bob, beat, spin or drip.

const FONT = 'Inter-SemiBold';
const SHADOW = '#0F172A';
const HEART = 'M0 9C-14 0-15-10-8-13c4-2 7 0 8 3 1-3 4-5 8-3 7 3 6 13-8 22z';

function Check({ x, y, r, fill }) {
  return (
    <>
      <Circle cx={x} cy={y} r={r} fill={fill} />
      <Path
        d={`M${x - r * 0.42} ${y + r * 0.02}l${r * 0.3} ${r * 0.3} ${r * 0.56}-${r * 0.6}`}
        stroke="#FFFFFF"
        strokeWidth={r * 0.26}
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </>
  );
}

/** Pastel backdrop disc (navy in dark mode) and the soft ground shadow. */
function Stage({ blob, inner, shadow }) {
  const bd = useBackdrop();
  return (
    <>
      <Piece at={0}>
        <Circle cx={160} cy={122} r={100} fill={bd(blob)} />
        <Circle cx={160} cy={122} r={76} fill={bd(inner)} />
      </Piece>
      <Piece at={0.1} origin={[shadow[0], shadow[1]]}>
        <Ellipse cx={shadow[0]} cy={shadow[1]} rx={shadow[2]} ry={shadow[2] * 0.16} fill={SHADOW} opacity={0.13} />
      </Piece>
    </>
  );
}

function HeartBubble({ x, y, at, scale = 1, ring, float }) {
  return (
    <>
      {ring ? (
        <Piece at={at} origin={[x, y]} float={float} fx="ring">
          <Circle cx={x} cy={y} r={22} fill="none" stroke="#F87171" strokeWidth={3} />
        </Piece>
      ) : null}
      <Piece at={at} origin={[x, y]} float={float} paint={['#FFFFFF']}>
        <Circle cx={x} cy={y} r={ring ? 22 : 28} fill={u('#FFFFFF')} />
      </Piece>
      <Piece at={at} origin={[x, y - 2]} float={float} fx="beat" paint={['#F25C5C']}>
        <G transform={`translate(${x} ${y - 2}) scale(${scale})`}>
          <Path d={HEART} fill={u('#F25C5C')} />
        </G>
      </Piece>
    </>
  );
}

function PreOpBody() {
  const rows = [
    ['#8DCC20', 82, 56],
    ['#8DCC20', 116, 46],
    ['#F59E0B', 150, 52],
  ];
  return (
    <>
      <Stage blob="#DCEEFB" inner="#E8F4FC" shadow={[160, 214, 74]} />
      <Piece at={0.2} origin={[160, 123]} paint={['#D9A86C', '#FFFFFF']}>
        <Rect x={96} y={40} width={128} height={166} rx={24} fill={u('#D9A86C')} />
        <Rect x={106} y={54} width={108} height={142} rx={16} fill={u('#FFFFFF')} />
      </Piece>
      <Piece at={0.45} origin={[160, 41]} paint={['#29ABE2']}>
        <Rect x={132} y={28} width={56} height={26} rx={12} fill={u('#29ABE2')} />
        <Circle cx={160} cy={34} r={5} fill="#BAE6FD" />
      </Piece>
      {rows.map(([c, y, w], n) => (
        <React.Fragment key={y}>
          <Piece at={0.7 + n * 0.35} origin={[146 + w / 2, y]}>
            <Rect x={146} y={y - 6} width={w} height={12} rx={6} fill="#E3EDF5" />
          </Piece>
          <Piece at={0.8 + n * 0.35} origin={[126, y]} paint={[c]}>
            <Check x={126} y={y} r={12} fill={u(c)} />
          </Piece>
        </React.Fragment>
      ))}
      <Piece at={1.9} origin={[240, 120]} float="a" paint={['#64748B', '#CBD5E1', '#94A3B8', '#475569']}>
        <Path d="M228 52C262 66 262 150 236 176" stroke={u('#64748B')} strokeWidth={7} fill="none" strokeLinecap="round" />
        <Circle cx={234} cy={186} r={17} fill={u('#CBD5E1')} />
        <Circle cx={234} cy={186} r={9} fill={u('#94A3B8')} />
        <Circle cx={226} cy={48} r={5} fill={u('#475569')} />
      </Piece>
      <HeartBubble x={64} y={74} at={2.2} float="b" />
      <Piece at={2.5} origin={[67, 182]} float="a" paint={['#FDE68A']}>
        <Rect x={32} y={168} width={70} height={28} rx={14} fill={u('#FDE68A')} />
        <Text x={67} y={187} textAnchor="middle" fontSize={13} fontFamily={FONT} fill="#92400E">
          ASA II
        </Text>
      </Piece>
    </>
  );
}

function ecgPath() {
  let d = 'M84 108';
  for (let k = 0; k < 5; k += 1) {
    const o = 84 + k * 48;
    d += `H${o + 12}l4-6 4 6h6l5-26 6 40 5-14h18`;
  }
  return d;
}

function IntraOpBody() {
  const d = ecgPath();
  return (
    <>
      <Stage blob="#E8E4FD" inner="#F0EDFE" shadow={[160, 214, 60]} />
      <Piece at={0.2} origin={[160, 190]} paint={['#94A3B8', '#CBD5E1']}>
        <Rect x={150} y={166} width={20} height={34} rx={6} fill={u('#94A3B8')} />
        <Ellipse cx={160} cy={202} rx={40} ry={10} fill={u('#CBD5E1')} />
      </Piece>
      <Piece at={0.45} origin={[160, 109]} paint={['#334155']}>
        <Rect x={66} y={48} width={188} height={122} rx={24} fill={u('#334155')} />
        <Rect x={78} y={60} width={164} height={94} rx={14} fill="#0B2235" />
      </Piece>
      <Window rect={[84, 66, 104, 76]} scroll={48} at={0.9}>
        <Path d={d} stroke="#8DCC20" strokeWidth={7} opacity={0.25} fill="none" strokeLinejoin="round" />
        <Path d={d} stroke="#A3E635" strokeWidth={2.6} fill="none" strokeLinejoin="round" />
      </Window>
      <Piece at={1.2} origin={[214, 115]}>
        <Text x={200} y={88} fontSize={11} fontFamily={FONT} fill="#A3E635">HR</Text>
        <Text x={200} y={106} fontSize={18} fontFamily={FONT} fill="#A3E635">72</Text>
        <Text x={200} y={124} fontSize={11} fontFamily={FONT} fill="#38BDF8">SpO2</Text>
        <Text x={200} y={142} fontSize={16} fontFamily={FONT} fill="#38BDF8">99</Text>
      </Piece>
      <Piece at={1.6} origin={[272, 50]} float="a" paint={['#FEF3C7', '#FDE68A']}>
        <Rect x={250} y={20} width={44} height={58} rx={14} fill={u('#FEF3C7')} />
        <Rect x={258} y={40} width={28} height={26} rx={8} fill={u('#FDE68A')} />
        <Path d="M272 78V98" stroke="#CBD5E1" strokeWidth={3} />
      </Piece>
      <Piece at={1.6} origin={[272, 102]} float="a" fx="drip" paint={['#38BDF8']}>
        <Ellipse cx={272} cy={102} rx={3} ry={4.5} fill={u('#38BDF8')} />
      </Piece>
      <Piece at={1.9} origin={[60, 186]} float="b" paint={['#FFFFFF', '#7DD3FC', '#94A3B8']}>
        <G transform="rotate(-24 60 186)">
          <Rect x={24} y={178} width={66} height={18} rx={8} fill={u('#FFFFFF')} />
          <Rect x={30} y={182} width={34} height={10} rx={4} fill={u('#7DD3FC')} />
          <Rect x={90} y={183} width={16} height={8} rx={3} fill={u('#94A3B8')} />
          <Path d="M24 187H8" stroke="#64748B" strokeWidth={2.4} strokeLinecap="round" />
        </G>
      </Piece>
      <HeartBubble x={52} y={62} at={2.2} scale={0.8} ring float="a" />
    </>
  );
}

/** Counts 0 -> 14 while the Recovery slide builds. */
function Score() {
  const { run, active, still } = useScene();
  const [n, setN] = useState(still ? 14 : 0);
  useEffect(() => {
    if (still) {
      setN(14);
      return undefined;
    }
    if (!active) return undefined;
    setN(0);
    let id;
    const start = setTimeout(() => {
      id = setInterval(() => setN(v => (v >= 14 ? v : v + 1)), 90);
    }, 800);
    return () => {
      clearTimeout(start);
      clearInterval(id);
    };
  }, [run, active, still]);
  return (
    <Piece at={0.8} origin={[160, 128]}>
      <Text x={160} y={124} textAnchor="middle" fontSize={34} fontFamily={FONT} fill="#1E293B">
        {String(n)}
      </Text>
      <Text x={160} y={142} textAnchor="middle" fontSize={11} fontFamily={FONT} fill="#64748B">
        of 14
      </Text>
    </Piece>
  );
}

function RecoveryBody() {
  const plus = [
    [60, 58, '#29ABE2', 'b'],
    [262, 64, '#F59E0B', 'a'],
    [278, 124, '#8DCC20', 'b'],
    [44, 128, '#A78BFA', 'a'],
  ];
  return (
    <>
      <Stage blob="#DDF5DF" inner="#E9F9EA" shadow={[160, 216, 62]} />
      <Piece at={0.2} origin={[160, 185]} paint={['#29ABE2', '#8DCC20']}>
        <Path d="M132 150L112 210L136 200L148 220L160 160Z" fill={u('#29ABE2')} />
        <Path d="M188 150L208 210L184 200L172 220L160 160Z" fill={u('#8DCC20')} />
      </Piece>
      <Piece at={0.45} origin={[160, 112]} paint={['#FBBF24', '#FFFFFF']}>
        <Circle cx={160} cy={112} r={58} fill={u('#FBBF24')} />
        <Circle cx={160} cy={112} r={44} fill={u('#FFFFFF')} />
      </Piece>
      <Score />
      {[0, 1, 2, 3, 4, 5, 6].map(n => {
        const a = Math.PI * (1.05 + n * 0.15);
        const x = 160 + 80 * Math.cos(a);
        const y = 112 + 80 * Math.sin(a);
        return (
          <Piece key={n} at={1 + n * 0.18} origin={[x, y]} paint={['#8DCC20']}>
            <Check x={x} y={y} r={10} fill={u('#8DCC20')} />
          </Piece>
        );
      })}
      <Window rect={[54, 186, 70, 26]} reveal at={2.4}>
        <Path d="M58 204c8-14 14 6 20-6s12 8 18-2 12 4 20-4" stroke="#1A9FD8" strokeWidth={3} fill="none" strokeLinecap="round" />
      </Window>
      <Piece at={2.1} origin={[259, 192]} float="a" paint={['#29ABE2', '#FBBF24', '#475569']}>
        <G transform="rotate(35 260 190)">
          <Rect x={252} y={160} width={14} height={52} rx={6} fill={u('#29ABE2')} />
          <Rect x={252} y={160} width={14} height={12} rx={6} fill={u('#FBBF24')} />
          <Path d="M252 210L259 224L266 210Z" fill={u('#475569')} />
        </G>
      </Piece>
      {plus.map(([x, y, c, f], n) => (
        <Piece key={n} at={2.6 + n * 0.12} origin={[x, y]} float={f}>
          <Path d={`M${x} ${y - 8}V${y + 8}M${x - 8} ${y}H${x + 8}`} stroke={c} strokeWidth={5} strokeLinecap="round" />
        </Piece>
      ))}
    </>
  );
}

function Wifi({ color, slash }) {
  return (
    <G transform="translate(62 72)">
      <Circle r={27} fill={u('#FFFFFF')} />
      <Path d="M-14 -2c8-8 20-8 28 0M-8 5c4.5-4.5 11.5-4.5 16 0" stroke={color} strokeWidth={4} fill="none" strokeLinecap="round" />
      <Circle cy={12} r={3} fill={color} />
      {slash ? <Path d="M-15 -15l30 30" stroke="#EF4444" strokeWidth={4} strokeLinecap="round" /> : null}
    </G>
  );
}

function OfflineBody() {
  const { k } = useScene();
  const t = useTimeline(8000);
  const cards = [
    ['#FEF3C7', 58],
    ['#FFFFFF', 96],
    ['#DCFCE7', 134],
  ];
  return (
    <>
      <Stage blob="#FDF1D6" inner="#FEF6E4" shadow={[160, 216, 52]} />
      <Piece at={0.2} origin={[160, 119]} paint={['#334155', '#F8FAFC']}>
        <Rect x={114} y={28} width={92} height={182} rx={24} fill={u('#334155')} />
        <Rect x={123} y={42} width={74} height={154} rx={16} fill={u('#F8FAFC')} />
        <Rect x={146} y={34} width={28} height={5} rx={2.5} fill="#1E293B" />
      </Piece>
      {cards.map(([c, y], n) => (
        <Piece key={y} at={0.6 + n * 0.3} origin={[160, y + 15]} paint={[c]}>
          <Rect x={131} y={y} width={58} height={30} rx={10} fill={u(c)} />
          <Rect x={139} y={y + 9} width={34} height={5} rx={2.5} fill="#CBD5E1" />
          <Rect x={139} y={y + 18} width={22} height={4} rx={2} fill="#E2E8F0" />
        </Piece>
      ))}
      <Piece at={1.6} origin={[160, 180]} paint={['#FDE68A']}>
        <Rect x={133} y={172} width={54} height={16} rx={8} fill={u('#FDE68A')} />
        <Text x={160} y={184} textAnchor="middle" fontSize={9.5} fontFamily={FONT} fill="#92400E">
          Saved on phone
        </Text>
      </Piece>
      <Piece origin={[62, 72]} show={between(t, 0.27, 0.55)} paint={['#FFFFFF']}>
        <Wifi color="#F59E0B" slash />
      </Piece>
      <Piece origin={[62, 72]} show={between(t, 0.58)} paint={['#FFFFFF']}>
        <Wifi color="#65A30D" />
      </Piece>
      <Piece at={1.2} origin={[268, 76]} float="a" paint={['#FFFFFF']}>
        <Circle cx={244} cy={70} r={20} fill={u('#FFFFFF')} />
        <Circle cx={270} cy={62} r={24} fill={u('#FFFFFF')} />
        <Circle cx={292} cy={76} r={16} fill={u('#FFFFFF')} />
        <Rect x={236} y={70} width={64} height={22} rx={11} fill={u('#FFFFFF')} />
      </Piece>
      <Piece at={1.2} origin={[268, 74]} float="a" fx="spin">
        <Path d="M258 72a10 10 0 0 1 17-6M278 76a10 10 0 0 1-17 6" stroke="#29ABE2" strokeWidth={3.2} fill="none" strokeLinecap="round" />
      </Piece>
      {['#F59E0B', '#29ABE2', '#8DCC20'].map((c, n) => (
        <Piece key={c} origin={[160, 100]} show={travel(t, 0.6 + n * 0.044, 0.8 + n * 0.044, 108, -26, k)} paint={[c]}>
          <Circle cx={160} cy={100} r={7} fill={u(c)} />
        </Piece>
      ))}
      <Piece origin={[296, 48]} show={between(t, 0.82)} paint={['#8DCC20']}>
        <Check x={296} y={48} r={12} fill={u('#8DCC20')} />
      </Piece>
    </>
  );
}

export function PreOpClay(props) {
  return (
    <ClayScene {...props}>
      <PreOpBody />
    </ClayScene>
  );
}

export function IntraOpClay(props) {
  return (
    <ClayScene {...props}>
      <IntraOpBody />
    </ClayScene>
  );
}

export function RecoveryClay(props) {
  return (
    <ClayScene {...props}>
      <RecoveryBody />
    </ClayScene>
  );
}

export function OfflineClay(props) {
  return (
    <ClayScene {...props}>
      <OfflineBody />
    </ClayScene>
  );
}
