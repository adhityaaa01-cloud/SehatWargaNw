import React from 'react';

export const ink = '#223943';
export const cream = '#fff6df';

const profiles = {
  budi: {skin:'#d99365', dark:'#b9674b', blush:'#d17b5a', shirt:'#329d87', shade:'#257865', pants:'#344a5e', hair:'#253238', shoes:'#29434b'},
  petugas: {skin:'#bb7859', dark:'#9b5745', blush:'#bc6b57', shirt:'#f1f1df', shade:'#b5c9c3', pants:'#465866', hair:'#2b333e', shoes:'#283944'},
  ibu: {skin:'#ab6d51', dark:'#8f4f3d', blush:'#b77058', shirt:'#9f7e9c', shade:'#805b7a', pants:'#3f445e', hair:'#4f535e', shoes:'#343544'},
  warga: {skin:'#e4ac7f', dark:'#bf7656', blush:'#d78168', shirt:'#d99b57', shade:'#b77746', pants:'#607269', hair:'#3d3d40', shoes:'#3c4c46'},
};

const expressions = {
  lesu: {eye:0.49, eyebrow:['M -42 -270 Q -27 -276 -14 -269', 'M 8 -269 Q 20 -278 38 -271'], mouth:'M -12 -222 Q -2 -225 10 -222', tilt:8},
  bingung: {eye:0.77, eyebrow:['M -42 -274 Q -27 -285 -13 -274', 'M 8 -268 Q 21 -279 37 -270'], mouth:'M -10 -220 Q 0 -224 12 -224', tilt:-9},
  khawatir: {eye:0.71, eyebrow:['M -42 -271 Q -27 -274 -13 -280', 'M 8 -280 Q 22 -279 36 -270'], mouth:'M -12 -220 Q 1 -232 13 -220', tilt:6},
  penasaran: {eye:1, eyebrow:['M -42 -275 Q -28 -286 -14 -277', 'M 8 -277 Q 23 -282 37 -274'], mouth:'M -7 -222 Q -3 -228 4 -226 Q 13 -219 5 -215 Q -4 -213 -7 -222 Z', tilt:-6, open:true},
  fokus: {eye:0.80, eyebrow:['M -42 -274 Q -30 -278 -15 -273', 'M 8 -273 Q 20 -279 37 -275'], mouth:'M -10 -222 Q 1 -218 12 -223', tilt:-2},
  lega: {eye:0.65, eyebrow:['M -42 -272 Q -29 -280 -14 -273', 'M 8 -273 Q 21 -281 36 -274'], mouth:'M -15 -226 Q 0 -211 15 -227', tilt:-5},
  senang: {eye:0.83, eyebrow:['M -42 -274 Q -28 -282 -14 -274', 'M 8 -275 Q 20 -283 37 -275'], mouth:'M -17 -226 Q -1 -221 17 -228 Q 11 -209 -1 -211 Q -11 -212 -17 -226 Z', tilt:-3, open:true},
};

export function ease(value) {
  const t = Math.max(0, Math.min(1, value));
  return t * t * (3 - 2 * t);
}

export function progress(t, start, end) {
  return ease((t - start) / (end - start));
}

export function pulse(t, start, up, down, end) {
  return progress(t, start, up) * (1 - progress(t, down, end));
}

export function mix(a, b, weight) {
  return a + (b - a) * weight;
}

function blinkAt(t, phase) {
  const event = Math.min(...[1.9, 5.3, 8.7, 11, 14.3, 18.3, 22.1].map(s => Math.abs(t - s - phase)));
  return 1 - .96 * (1 - progress(event, 0, .105));
}

function Limb({points, outer, inner, width}) {
  const [first, elbow, last] = points;
  const curve = `M ${first.join(' ')} Q ${elbow.join(' ')} ${mix(elbow[0],last[0],.35)} ${mix(elbow[1],last[1],.35)} L ${last.join(' ')}`;
  return <g fill="none" strokeLinecap="round" strokeLinejoin="round">
    <path d={curve} stroke={outer} strokeWidth={width + 8}/>
    <path d={curve} stroke={inner} strokeWidth={width}/>
  </g>;
}

function Phone({x, y, angle = 16}) {
  return <g transform={`translate(${x} ${y}) rotate(${angle})`}>
    <rect x="-14" y="-27" width="28" height="51" rx="6.5" fill="#324b56" stroke={ink} strokeWidth="4.5"/>
    <rect x="-9" y="-21" width="18" height="38" rx="3" fill="#b8e8de"/>
    <path d="M -5 -14 L 4 -14 M -5 -7 L 4 -7 M -5 0 L 1 0" stroke="#4d9890" strokeWidth="2" strokeLinecap="round"/>
    <circle cy="20.2" r="1.3" fill="#ece4cc"/>
  </g>;
}

function Head({style, kind, expression, gaze, lookY, blink, t}) {
  const tilt = expression.tilt + Math.sin(t * 2) * .65;
  const eyes = expression.eye * blink;
  const isStaff = kind === 'petugas';
  return <g transform={`rotate(${tilt} 0 -177)`} stroke={ink} strokeLinejoin="round" strokeLinecap="round">
    <path d="M -21 -193 L -20 -165 Q 0 -147 22 -166 L 18 -201 Z" fill={style.dark} strokeWidth="5"/>
    {kind === 'ibu' ? <path d="M -64 -272 Q -64 -321 -9 -334 Q 53 -342 65 -286 L 82 -207 Q 58 -183 26 -186 L -35 -186 Q -74 -191 -79 -206 Z" fill={style.hair} strokeWidth="5"/> : null}
    <path d="M -54 -265 C -77 -278 -80 -239 -59 -236 L -51 -237 Z M 52 -264 C 77 -277 78 -239 54 -235 L 48 -238 Z"
          fill={style.skin} strokeWidth="5"/>
    <path d="M -63 -254 Q -69 -258 -66 -245 M 64 -254 Q 70 -259 67 -246" fill="none" stroke={style.dark} strokeWidth="3"/>
    <path d="M -57 -275 C -57 -313 -37 -321 -1 -321 C 38 -321 58 -303 57 -269
      L 55 -241 C 53 -212 26 -192 1 -192 C -28 -192 -54 -211 -56 -239 Z"
      fill={style.skin} strokeWidth="5.5"/>
    {kind === 'ibu'
      ? <path d="M -58 -260 Q -74 -291 -50 -315 Q 0 -350 43 -316 Q 63 -298 58 -254 L 48 -267 Q 43 -303 4 -304 Q -37 -304 -50 -258 Z"
        fill={style.hair} strokeWidth="5"/>
      : <g>
          <path d={isStaff
            ? 'M -57 -264 Q -77 -297 -52 -319 Q -28 -344 10 -337 Q 58 -333 64 -293 L 54 -260 L 47 -281 Q 15 -282 -15 -302 Q -24 -277 -50 -276 Z'
            : 'M -56 -263 Q -75 -285 -62 -310 Q -53 -324 -38 -328 L -48 -335 Q -30 -344 -12 -337 Q 2 -351 18 -342 L 14 -332 Q 44 -339 59 -315 Q 68 -300 59 -275 L 53 -259 L 47 -284 Q 29 -284 22 -305 Q 8 -290 -13 -295 Q -28 -282 -51 -282 Z'}
            fill={style.hair} strokeWidth="5.5"/>
          <path d="M -47 -309 Q -35 -322 -15 -322 M 3 -327 Q 13 -331 26 -326" fill="none" stroke="#6b7374" opacity=".65" strokeWidth="2.6"/>
        </g>}
    <path d="M -50 -235 Q -44 -216 -29 -208 Q -44 -209 -53 -225 Z M 48 -236 Q 44 -217 31 -208 Q 47 -214 51 -231 Z"
          fill={style.dark} stroke="none" opacity=".34"/>
    <ellipse cx="-39" cy="-239" rx="11" ry="4.8" fill={style.blush} stroke="none" opacity=".68"/>
    <ellipse cx="38" cy="-239" rx="11" ry="4.8" fill={style.blush} stroke="none" opacity=".68"/>
    <path d={expression.eyebrow.join(' ')} fill="none" stroke={style.hair} strokeWidth="4.6"/>
    {[-26, 24].map(x => <g key={x} transform={`translate(${x} -255) scale(1 ${eyes})`}>
      <ellipse cx="0" cy="0" rx="12" ry="10" fill="#fff3df" strokeWidth="2.3"/>
      <ellipse cx={gaze * 5} cy={.2+lookY*4.3} rx="5" ry="7.1" fill={ink} stroke="none"/>
      <circle cx={gaze * 5 + 1.4} cy={-2.9+lookY*4.3} r="1.5" fill="#fff3df" stroke="none"/>
    </g>)}
    <path d="M -3 -251 Q -9 -244 -5 -239 Q 0 -237 4 -240" fill="none" stroke={style.dark} strokeWidth="3"/>
    <path d={expression.mouth} fill={expression.open ? '#754b47' : 'none'} stroke="#754b47" strokeWidth="3.8"/>
    <path d="M -6 -203 Q 0 -201 8 -205" fill="none" stroke={style.dark} strokeWidth="2.2" opacity=".5"/>
    {isStaff && <path d="M -42 -261 Q -27 -263 -14 -260 L -16 -251 Q -26 -244 -39 -251 Z
      M 11 -260 Q 25 -262 39 -260 L 36 -251 Q 24 -244 13 -251 Z M -14 -257 Q -2 -262 11 -257"
      fill="none" stroke="#345363" strokeWidth="3"/>}
  </g>;
}

function shoe(x, y, kind, style, direction) {
  return <g transform={`translate(${x} ${y}) scale(${direction} 1)`} key={kind}>
    <path d="M -12 -13 L 9 -16 L 19 -8 Q 30 -5 31 3 Q 31 8 23 9 L -16 9 Q -21 2 -12 -13Z"
      fill={style.shoes} stroke={ink} strokeWidth="4.6" strokeLinejoin="round"/>
    <path d="M -15 4 L 26 4 M 3 -6 L 11 -7" stroke="#eee3d0" strokeWidth="2.5" strokeLinecap="round"/>
  </g>;
}

export function Budi({x, y, scale=1, t=0, kind='budi', face='fokus', sit=0, lean=0, gaze=.35, lookY=0,
  touch=0, reach=0, phone=0, tap=0, shrug=0, walk=0, bag=0, typing=0, shadow=true}) {
  const style = profiles[kind];
  const expression = expressions[face] || expressions.fokus;
  const stride = 2 * Math.PI * t / .90;
  const spring = (Math.cos(stride * 2) - 1) * 2.4 * walk;
  const breath = Math.sin(t * 2.12) * 1.1;
  const torsoY = sit * 17 + spring + breath - shrug * 8;
  const hip = -75 + torsoY + shrug * 4;
  const stepA = Math.sin(stride) * 34 * walk;
  const stepB = -stepA;
  const heelA = -Math.max(0, Math.cos(stride)) * 17 * walk;
  const heelB = -Math.max(0, -Math.cos(stride)) * 17 * walk;
  const feet = [[-28 + stepA + sit * 10, heelA], [22 + stepB + sit * 15, heelB]];
  const hand = [
    61 + reach * 72 - phone * 9 + touch * 8 + shrug * 30 + stepA*.54 + typing * 22,
    -85 - reach * 29 - phone * 54 - touch * 151 - shrug * 12 + typing * Math.sin(t * 20 + 1) * 4,
  ];
  const leftHand = [
    mix(-65 - shrug * 31 + stepB*.54 + typing * 121, hand[0]-19, tap),
    mix(-87 - 20 * shrug + typing * (1 + Math.sin(t * 17) * 4), hand[1]-15, tap),
  ];
  const elbow = [63 + reach * 15 + phone * 7 + touch * 35 + shrug * 10, -118 + phone * 28 - touch * 54];
  const touchPalm = -touch * 35;
  return <g transform={`translate(${x} ${y}) scale(${scale})`}>
    {shadow && <ellipse cx="5" cy="11" rx={72 + sit * 9} ry="10" fill="#224046" opacity=".14"/>}
    {feet.map(([px, py], i) => {
      const dir = i ? 1 : -1;
      return <g key={dir}>
        <Limb points={[[dir * 22, hip], [dir * (22 + sit * 14) + (i ? stepB : stepA) * .88 + sit*6, -33 - sit * 24],
          [px, py - 12]]} width={24} outer={ink} inner={style.pants}/>
        {shoe(px, py, dir, style, walk ? 1 : dir)}
      </g>;
    })}
    <g transform={`translate(0 ${torsoY}) rotate(${lean + sit * 6} 0 -65)`}>
      <Limb points={[[-36, -150], [-63 - shrug * 12 + tap * 26, -116 - shrug * 14 + tap * 10], leftHand]} width={24} outer={ink} inner={style.shade}/>
      {tap < .16 && <circle cx={leftHand[0]} cy={leftHand[1]} r="11.4" fill={style.skin} stroke={ink} strokeWidth="4"/>}
      <path d="M -38 -168 Q -47 -158 -46 -140 L -49 -76 Q -35 -61 0 -61 Q 38 -62 46 -76 L 46 -140
        Q 42 -165 24 -170 Q 12 -161 0 -160 Q -13 -161 -25 -171Z"
        fill={style.shirt} stroke={ink} strokeWidth="5.5" strokeLinejoin="round"/>
      <path d="M -43 -113 Q -40 -81 -33 -74 Q -2 -65 23 -70 M -23 -167 Q 0 -148 23 -167" fill="none" stroke={style.shade} strokeWidth="4" strokeLinecap="round"/>
      {kind === 'petugas' ? <g>
        <path d="M -18 -166 L 0 -129 L 19 -166" fill="none" stroke="#28786c" strokeWidth="4.5" strokeLinecap="round"/>
        <rect x="-8" y="-133" width="17" height="24" rx="3" fill="#d6efe6" stroke={ink} strokeWidth="2.2"/>
        <path d="M -4 -125 H 5 M -4 -120 H 3" stroke="#4a8685" strokeWidth="1.8" />
      </g> : <path d="M 13 -141 L 30 -141 L 30 -124 Q 22 -119 13 -124Z" fill="none" stroke={style.shade} strokeWidth="3" strokeLinejoin="round"/>}
      {bag > .01 && <g opacity={bag}>
        <path d="M -28 -169 Q -6 -151 34 -82" fill="none" stroke={ink} strokeWidth="13"/>
        <path d="M -28 -169 Q -6 -151 34 -82" fill="none" stroke="#c78043" strokeWidth="7"/>
        <path d="M 29 -106 Q 78 -120 81 -91 L 81 -61 Q 75 -48 36 -52 Q 23 -57 25 -77 Z"
          fill="#e5b76b" stroke={ink} strokeWidth="5"/>
        <path d="M 28 -95 Q 51 -77 80 -92 M 50 -84 L 54 -75" fill="none" stroke="#8b5a42" strokeWidth="3.5"/>
      </g>}
      <Head style={style} kind={kind} expression={expression} gaze={gaze} lookY={lookY} blink={blinkAt(t, kind === 'budi' ? 0 : .35)} t={t}/>
      <Limb points={[[35, -151], elbow, hand]} outer={ink} inner={style.shirt} width={24}/>
      {phone > .12 && <g opacity={progress(phone, .12, .55)}><Phone x={hand[0] + 1} y={hand[1] - 11 - tap * 3} angle={12 - tap * 9}/></g>}
      <ellipse cx={hand[0]} cy={hand[1]} rx="12" ry="11" transform={`rotate(${touchPalm} ${hand.join(' ')})`}
        fill={style.skin} stroke={ink} strokeWidth="4"/>
      {phone > .75 && <path d={`M ${hand[0]-8} ${hand[1]-1} q 2 -9 8 -11`} fill="none" stroke={style.dark} strokeWidth="2.2" strokeLinecap="round"/>}
      {tap >= .16 && <g opacity={progress(tap,.16,.54)}>
        <Limb points={[[leftHand[0]-33, leftHand[1]+24], [leftHand[0]-15,leftHand[1]+10], leftHand]} outer={ink} inner={style.shirt} width={18}/>
        <path d={`M ${leftHand[0]-9} ${leftHand[1]+4} q -3 -9 6 -11 l 9 -2 q 5 1 3 5 l -6 3 q 5 9 -4 12 q -6 3 -8 -7Z`}
          fill={style.skin} stroke={ink} strokeWidth="3"/>
      </g>}
      {touch > .7 && <path d={`M ${hand[0]-4} ${hand[1]-4} q -6 -6 -10 -4 M ${hand[0]-1} ${hand[1]-7} q -2 -6 -7 -7`}
        fill="none" stroke={style.dark} strokeWidth="2.2" strokeLinecap="round"/>}
    </g>
  </g>;
}
