// Project Strong — jointed figure for exercise demonstrations.
// A 2D rig (not a stick figure): limbs have thickness, joints are solved with
// forward kinematics or two-bone IK so hands and feet stay planted.
// Angles are absolute, degrees: 0 = right, 90 = down, -90 = up. Side views face right.
const LS = 20, US = 22, NECK = 5, HEAD = 8.5, UA = 21, FA = 20, TH = 34, SH = 32, FOOT = 9;
const rad = (d) => d * Math.PI / 180, deg = (r) => r * 180 / Math.PI;
const pt = (p, a, l) => [p[0] + Math.cos(rad(a)) * l, p[1] + Math.sin(rad(a)) * l];

function ik(root, t, l1, l2, bend) {
  const dx = t[0] - root[0], dy = t[1] - root[1];
  const d = Math.min(l1 + l2 - 0.01, Math.max(Math.abs(l1 - l2) + 0.01, Math.hypot(dx, dy)));
  const a = Math.acos((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d)), base = Math.atan2(dy, dx);
  const a1 = deg(base + bend * a), j = pt(root, a1, l1);
  return [a1, deg(Math.atan2(root[1] + Math.sin(base) * d - j[1], root[0] + Math.cos(base) * d - j[0]))];
}
const S = { p: [100, 67], s: [-90, -90], a: [[86, 88], [94, 92]], l: [{ t: [101, 133] }, { t: [99, 133] }] };
const HIPS = [{ t: [103, 66] }, { t: [103, 66] }];
const v = (base, o) => ({ ...base, ...o });
const SUP = { p: [112, 126], s: [180, 180], h: 180, a: [[5, 0], [5, 0]], l: [{ t: [158, 133] }, { t: [154, 133] }] };
const BR = { p: [114, 106], s: [152, 158], h: 176, a: [[8, 2], [8, 2]], l: [{ t: [158, 133] }, { t: [154, 133] }] };
const PL = { p: [100, 106], s: [-19, -19], h: -8, a: [{ t: [141, 134] }, { t: [143, 134] }], l: [{ t: [38, 130], f: 90 }, { t: [36, 130], f: 90 }] };
const QD = { p: [80, 100], s: [-6, -6], h: 12, a: [{ t: [121, 134] }, { t: [123, 134] }], l: [[90, 180, 180], [90, 180, 180]] };
const HK = { p: [104, 100], s: [-93, -96], a: HIPS, l: [{ t: [134, 133] }, [120, 178, 180]] };
const HG = { p: [92, 70], s: [-28, -18], h: -12, a: [[92, 90], [92, 90]], l: [{ t: [101, 133] }, { t: [99, 133] }] };
const CH = { p: [82, 99], s: [-86, -88], a: [[10, 5], [10, 5]], l: [{ t: [116, 133] }, { t: [113, 133] }], props: [{ k: 'chair', x: 80, y: 105 }] };
const SQ = { p: [84, 97], s: [-66, -62], a: [[0, -5], [0, -5]], l: [{ t: [106, 133] }, { t: [103, 133] }] };
const DS = { p: [86, 114], s: [-70, -64], a: [[20, -30], [20, -30]], l: [{ t: [106, 133] }, { t: [103, 133] }] };
const SB = { p: [100, 97], s: [-90, -90], a: HIPS.map(() => ({ t: [103, 96] })), l: [{ t: [126, 133] }, [100, 172, 90]] };
const WALL = [{ k: 'wall', x: 161 }], POST = [{ k: 'post', x: 124, y: 58 }], BAR = [{ k: 'bar', y: 10 }];
const FR = { front: 1, p: [100, 67], s: [-90, -90], a: [[0, -90], [180, -90]], l: [{ t: [108, 133] }, { t: [92, 133] }] };
const GOB = [[75, -75], [75, -75]];

export const POSES = {
  stand: S, standFwd: v(S, { a: [[10, 5], [10, 5]], props: CH.props }), standDb: v(S, { db: 2 }),
  chairSit: CH, lowSit: v(CH, { p: [82, 112], s: [-75, -78], l: [{ t: [112, 133] }, { t: [109, 133] }], props: [{ k: 'step', x: 62, w: 38, h: 18 }] }),
  squat: SQ, deepSquat: DS, deepHeel: v(DS, { props: [{ k: 'wedge', x: 96 }] }),
  supStand: v(S, { p: [96, 67], a: [{ t: [128, 70] }, { t: [128, 70] }], props: [{ k: 'counter', x: 128, y: 72 }] }),
  supSquat: v(SQ, { p: [82, 97], s: [-75, -72], a: [{ t: [128, 70] }, { t: [128, 70] }], props: [{ k: 'counter', x: 128, y: 72 }] }),
  supDeep: v(DS, { p: [84, 114], s: [-78, -74], a: [{ t: [128, 72] }, { t: [128, 72] }], props: [{ k: 'counter', x: 128, y: 72 }] }),
  gobletA: v(S, { a: GOB, db: 1 }), gobletB: v(SQ, { a: GOB, db: 1 }), gobletDeep: v(DS, { a: GOB, db: 1 }),
  hingeA: v(S, { a: HIPS }), hingeB: v(HG, { a: [{ t: [96, 68] }, { t: [96, 68] }] }), rdlB: v(HG, { db: 2 }),
  rowA: v(HG, { p: [92, 72], s: [-35, -25], db: 2 }), rowB: v(HG, { p: [92, 72], s: [-35, -25], a: [[200, 80], [200, 80]], db: 2 }),
  row1A: v(HG, { p: [92, 72], s: [-30, -20], a: [[90, 90], { t: [138, 90] }], db: 1, props: [{ k: 'bench', x: 126, y: 92, w: 44 }] }),
  row1B: v(HG, { p: [92, 72], s: [-30, -20], a: [[200, 80], { t: [138, 90] }], db: 1, props: [{ k: 'bench', x: 126, y: 92, w: 44 }] }),
  pressA: v(S, { a: [[80, -88], [80, -88]], db: 2 }), pressB: v(S, { a: [[-86, -88], [-94, -92]], db: 2 }),
  splitTop: { p: [100, 72], s: [-90, -90], a: [{ t: [103, 71] }, { t: [103, 71] }], l: [{ t: [124, 133] }, { t: [72, 131], f: 60 }] },
  splitBottom: SB, splitBottomDb: v(SB, { a: [[88, 90], [92, 90]], db: 2 }),
  splitSupA: { p: [100, 72], s: [-90, -90], a: [{ t: [118, 62] }, { t: [103, 71] }], l: [{ t: [124, 133] }, { t: [72, 131], f: 60 }], props: [{ k: 'post', x: 119, y: 60 }] },
  splitSupB: v(SB, { a: [{ t: [118, 62] }, { t: [103, 96] }], props: [{ k: 'post', x: 119, y: 60 }] }),
  stepA: v(S, { p: [100, 67], l: [{ t: [122, 117] }, { t: [96, 133] }], props: [{ k: 'step', x: 110, w: 44, h: 16 }] }),
  stepB: v(S, { p: [124, 51], l: [{ t: [125, 117] }, { t: [121, 117] }], props: [{ k: 'step', x: 110, w: 44, h: 16 }] }),
  slSitA: v(CH, { l: [{ t: [116, 133] }, [5, 30, 20]] }), slSitB: v(S, { p: [114, 67], a: [[10, 5], [10, 5]], l: [{ t: [116, 133] }, [70, 80, 20]], props: CH.props }),
  supine: SUP, bridgeUp: BR, bridgeMarch: v(BR, { l: [{ t: [158, 133] }, [-70, 20, -60]] }),
  bridge1A: v(SUP, { l: [{ t: [158, 133] }, [-12, -12, -90]] }), bridge1B: v(BR, { l: [{ t: [158, 133] }, [-25, -25, -100]] }),
  deadbugA: v(SUP, { a: [[-90, -90], [-90, -90]], l: [[-90, 0, -70], [-90, 0, -70]] }),
  deadbugB: v(SUP, { a: [[-172, -172], [-90, -90]], l: [[-90, 0, -70], [-25, -10, -90]] }),
  deadbugC: v(SUP, { a: [[-172, -172], [-90, -90]], l: [[-90, 0, -70], [-8, -8, -90]] }),
  hollowTuck: { p: [112, 127], s: [180, 202], h: 206, a: [[-12, -12], [-12, -12]], l: [[-70, 10, -70], [-70, 10, -70]] },
  hollow: { p: [112, 127], s: [182, 204], h: 206, a: [[-160, -160], [-160, -160]], l: [[-18, -18, -100], [-18, -18, -100]] },
  slrA: v(SUP, { p: [112, 127], l: [[0, 0, -90], [0, 0, -90]] }), slrB: v(SUP, { p: [112, 127], l: [[-75, -75, -165], [0, 0, -90]] }),
  fig4: v(SUP, { a: [{ t: [118, 94] }, { t: [118, 94] }], l: [[-55, -150, 180], [-80, 10, -70]] }),
  supineArmsUp: v(SUP, { a: [[-90, -90], [-90, -90]] }), supineOverhead: v(SUP, { a: [[-178, -178], [-178, -178]] }),
  plankHigh: PL, pushLow: v(PL, { p: [104, 122], s: [-5, -5], h: -5 }), plankTap: v(PL, { a: [[150, -30], { t: [143, 134] }] }),
  forearmPlank: { p: [97, 118], s: [-10, -10], h: -5, a: [[90, 0], [90, 0]], l: [{ t: [32, 130], f: 90 }, { t: [30, 130], f: 90 }] },
  kneePlank: { p: [98, 122], s: [-17, -17], h: -8, a: [[90, 0], [90, 0]], l: [[165, 182, 180], [165, 182, 180]] },
  counterPushA: { p: [108, 79], s: [-55, -55], a: [{ t: [141, 84] }, { t: [141, 84] }], l: [{ t: [70, 133] }, { t: [68, 133] }], props: [{ k: 'counter', x: 134, y: 86 }] },
  counterPushB: { p: [117, 86], s: [-45, -45], a: [{ t: [141, 84] }, { t: [141, 84] }], l: [{ t: [70, 133] }, { t: [68, 133] }], props: [{ k: 'counter', x: 134, y: 86 }] },
  benchPushA: { p: [104, 92], s: [-35.6, -35.6], a: [{ t: [140, 106] }, { t: [140, 106] }], l: [{ t: [50, 130], f: 80 }, { t: [48, 130], f: 80 }], props: [{ k: 'bench', x: 128, y: 108, w: 48 }] },
  benchPushB: { p: [111, 105], s: [-22, -22], a: [{ t: [140, 106] }, { t: [140, 106] }], l: [{ t: [50, 130], f: 80 }, { t: [48, 130], f: 80 }], props: [{ k: 'bench', x: 128, y: 108, w: 48 }] },
  lowPushA: { p: [102, 99], s: [-28.4, -28.4], a: [{ t: [140, 118] }, { t: [140, 118] }], l: [{ t: [44, 130], f: 85 }, { t: [42, 130], f: 85 }], props: [{ k: 'step', x: 124, w: 40, h: 16 }] },
  lowPushB: { p: [108, 116], s: [-12, -12], a: [{ t: [140, 118] }, { t: [140, 118] }], l: [{ t: [44, 130], f: 85 }, { t: [42, 130], f: 85 }], props: [{ k: 'step', x: 124, w: 40, h: 16 }] },
  wallPushA: { p: [109, 68], s: [-78, -78], a: [{ t: [158, 30] }, { t: [158, 30] }], l: [{ t: [95, 133] }, { t: [93, 133] }], props: WALL },
  wallPushB: { p: [120, 72], s: [-68, -68], a: [{ t: [158, 34] }, { t: [158, 34] }], l: [{ t: [95, 133] }, { t: [93, 133] }], props: WALL },
  quad: QD, birddog: v(QD, { a: [[-8, -8], { t: [123, 134] }], l: [[90, 180, 180], [178, 178, 150]] }),
  cat: v(QD, { s: [-28, 22], h: 70 }), cow: v(QD, { s: [12, -22], h: -35 }),
  bear: v(QD, { p: [82, 96], s: [-4, -4], a: [{ t: [124, 134] }, { t: [126, 134] }], l: [{ t: [54, 131], f: 90 }, { t: [52, 131], f: 90 }] }),
  quadRotA: v(QD, { a: [[100, -70], { t: [123, 134] }] }), quadRotB: v(QD, { a: [[-70, 150], { t: [123, 134] }], h: -10 }),
  sidePlank: { p: [95, 118], s: [-11, -11], h: -11, a: [[90, 0], [-95, -95]], l: [[169, 169, 150], [169, 169, 150]] },
  sideKnee: { p: [95, 118], s: [-11, -11], h: -11, a: [[90, 0], [-95, -95]], l: [[169, 186, 180], [169, 186, 180]] },
  sideLift: { p: [95, 118], s: [-11, -11], h: -11, a: [[90, 0], [-95, -95]], l: [[169, 169, 150], [150, 150, 130]] },
  bookA: { top: 1, p: [125, 78], s: [180, 180], h: 180, a: [[90, 90], [90, 90]], l: [[90, 10, 0], [90, 10, 0]] },
  bookB: { top: 1, p: [125, 78], s: [180, 180], h: 180, a: [[90, 90], [-90, -90]], l: [[90, 10, 0], [90, 10, 0]] },
  tExtA: v(CH, { s: [-88, -80], a: [[-60, 170], [-60, 170]], props: [{ k: 'chair', x: 80, y: 105, back: 1 }] }),
  tExtB: v(CH, { s: [-90, -116], h: -125, a: [[-95, 135], [-95, 135]], props: [{ k: 'chair', x: 80, y: 105, back: 1 }] }),
  goalpost: FR, overheadY: v(FR, { a: [[-65, -80], [245, 260]] }),
  armUp1: v(S, { a: [[-90, -90], [94, 92]] }),
  wallBackA: v(S, { p: [100, 67], props: [{ k: 'wall', x: 86, left: 1 }] }), wallBackB: v(S, { a: [[-86, -88], [-86, -88]], props: [{ k: 'wall', x: 86, left: 1 }] }),
  chinA: v(S, { hx: 5 }), chinB: v(S, { hx: 0 }),
  halfKneel: v(HK, { a: [[-88, -90], { t: [107, 99] }] }), halfKneel0: v(HK, { a: [[20, 10], [20, 10]] }),
  halfKneelSup: v(HK, { p: [100, 100], a: [{ t: [122, 60] }, { t: [103, 99] }], l: [{ t: [130, 133] }, [120, 178, 180]], props: POST }),
  halfKneelHands: v(HK, { s: [-80, -75], a: [{ t: [130, 101] }, { t: [130, 101] }] }),
  tallKneel: { p: [100, 100], s: [-90, -90], a: [{ t: [122, 60] }, { t: [103, 99] }], l: [[95, 180, 180], [95, 180, 180]], props: POST },
  standSup: v(S, { a: [{ t: [122, 60] }, [94, 92]], props: POST }),
  hfStand: { p: [104, 74], s: [-92, -94], a: [{ t: [107, 73] }, { t: [107, 73] }], l: [{ t: [126, 133] }, { t: [70, 130], f: 70 }] },
  floorSit2: { p: [92, 124], s: [-80, -84], a: [[100, 95], [100, 95]], l: [{ t: [128, 133] }, { t: [122, 133] }] },
  floorSit1: { p: [92, 124], s: [-80, -84], a: [[100, 95], [20, 10]], l: [{ t: [128, 133] }, { t: [122, 133] }] },
  floorSit0: { p: [92, 124], s: [-82, -86], a: [[20, 10], [20, 10]], l: [{ t: [122, 133] }, { t: [112, 133] }] },
  ankleA: { p: [96, 100], s: [-90, -92], a: [{ t: [99, 99] }, { t: [99, 99] }], l: [{ t: [130, 133] }, [112, 178, 180]] },
  ankleB: { p: [106, 101], s: [-86, -88], a: [{ t: [109, 100] }, { t: [109, 100] }], l: [{ t: [130, 133] }, [128, 178, 180]] },
  calfStr: { p: [112, 74], s: [-76, -76], a: [{ t: [158, 40] }, { t: [158, 40] }], l: [{ t: [132, 133] }, { t: [80, 133] }], props: WALL },
  calfUp: v(S, { p: [100, 62], l: [{ t: [101, 128], f: 40 }, { t: [99, 128], f: 40 }] }),
  balSupA: v(S, { a: [{ t: [122, 60] }, [94, 92]], props: POST }), balSupB: v(S, { a: [{ t: [122, 60] }, [94, 92]], l: [{ t: [101, 133] }, [10, 95, 30]], props: POST }),
  bal: v(S, { a: [[70, 80], [110, 100]], l: [{ t: [101, 133] }, [15, 100, 30]] }),
  balReach: { p: [96, 68], s: [-55, -45], h: -30, a: [[30, 25], [100, 95]], l: [{ t: [101, 133] }, [150, 165, 120]] },
  slRdlSup: { p: [94, 69], s: [-35, -25], h: -15, a: [{ t: [122, 60] }, [92, 90]], l: [{ t: [101, 133] }, [165, 170, 110]], props: POST },
  slRdl: { p: [94, 69], s: [-35, -25], h: -15, a: [[92, 90], [92, 90]], l: [{ t: [101, 133] }, [165, 170, 110]], db: 2 },
  fold: { p: [88, 67], s: [40, 80], h: 95, a: [{ t: [112, 128] }, { t: [112, 128] }], l: [{ t: [101, 133] }, { t: [99, 133] }] },
  foldBent: { p: [84, 80], s: [35, 78], h: 95, a: [{ t: [116, 128] }, { t: [116, 128] }], l: [{ t: [102, 133] }, { t: [100, 133] }] },
  hang: { p: [100, 95], s: [-90, -90], a: [{ t: [100, 12] }, { t: [100, 12] }], l: [[92, 150, 120], [92, 150, 120]], props: BAR },
  scapPull: { p: [100, 90], s: [-90, -90], a: [{ t: [100, 12] }, { t: [100, 12] }], l: [[92, 150, 120], [92, 150, 120]], props: BAR },
  pullTop: { p: [100, 70], s: [-90, -90], a: [{ t: [104, 12] }, { t: [104, 12] }], l: [[92, 150, 120], [92, 150, 120]], props: BAR },
  butterfly: { front: 1, p: [100, 112], s: [-90, -90], a: [{ t: [106, 126] }, { t: [94, 126] }], l: [[20, 172, 90], [160, 8, 90]] },
  cross: { front: 1, p: [100, 112], s: [-90, -90], a: [{ t: [134, 118], b: -1 }, { t: [66, 118] }], l: [[28, 176, 180], [152, 4, 0]] },
  crossSup: { front: 1, p: [100, 106], s: [-90, -90], a: [{ t: [134, 120], b: -1 }, { t: [66, 120] }], l: [[36, 172, 180], [144, 8, 0]], props: [{ k: 'cushion', x: 100, y: 122 }] },
  n90A: { front: 1, p: [100, 110], s: [-90, -90], a: [[75, 85], [105, 95]], l: [[10, 150, 180], [35, 175, 180]] },
  n90B: { front: 1, p: [100, 110], s: [-90, -90], a: [[75, 85], [105, 95]], l: [[-215, 5, 0], [-190, 30, 0]] },
  walkA: { p: [100, 69], s: [-88, -88], a: [[110, 95], [65, 50]], l: [[68, 88, 0], [108, 118, 25]] },
  walkB: { p: [100, 69], s: [-88, -88], a: [[65, 50], [110, 95]], l: [[108, 118, 25], [68, 88, 0]] },
  runA: { p: [100, 66], s: [-80, -80], a: [[135, 40], [45, -25]], l: [[52, 108, 10], [118, 185, 70]] },
  runB: { p: [100, 66], s: [-80, -80], a: [[45, -25], [135, 40]], l: [[118, 185, 70], [52, 108, 10]] },
};

// Resolve a pose into joint positions.
function solve(P) {
  const fr = P.front, p = P.p, mid = pt(p, P.s[0], LS), chest = pt(mid, P.s[1], US);
  const hd = P.h ?? P.s[1], neck = pt(chest, hd, NECK), head = pt(neck, hd, HEAD);
  if (P.hx) { head[0] += P.hx; neck[0] += P.hx * 0.5; }
  const J = { p, mid, chest, neck, head, hd, arms: [], legs: [] };
  [0, 1].forEach(i => {
    const sgn = i === 0 ? 1 : -1;
    const sh = fr ? [chest[0] + sgn * 13, chest[1] + 2] : chest, hip = fr ? [p[0] + sgn * 8, p[1]] : p;
    const a = P.a[i]; let aa = Array.isArray(a) ? a : ik(sh, a.t, UA, FA, a.b ?? (fr ? sgn : 1));
    const el = pt(sh, aa[0], UA), hand = pt(el, aa[1], FA);
    J.arms.push({ sh, el, hand, ang: aa, t: Array.isArray(a) ? null : a });
    const l = P.l[i]; let la = Array.isArray(l) ? l : ik(hip, l.t, TH, SH, l.b ?? -1);
    const kn = pt(hip, la[0], TH), an = pt(kn, la[1], SH), f = Array.isArray(l) ? (l[2] ?? 0) : (l.f ?? (fr ? (i ? 150 : 30) : 0));
    J.legs.push({ hip, kn, an, toe: pt(an, f, FOOT), ang: [la[0], la[1], f], t: Array.isArray(l) ? null : l });
  });
  return J;
}
const lerp = (a, b, t) => a + (b - a) * t;
const lerpA = (a, b, t) => { let d = ((b - a + 540) % 360) - 180; return a + d * t; };
// Blend two poses. Limbs planted by IK in both poses stay planted while the body moves.
function blend(A, B, t) {
  if (t <= 0) return A; if (t >= 1) return B;
  const ja = solve(A), jb = solve(B);
  const limb = (x, y, xa, ya) => {
    if (!Array.isArray(x) && !Array.isArray(y)) return { ...y, t: [lerp(x.t[0], y.t[0], t), lerp(x.t[1], y.t[1], t)] };
    if (Array.isArray(x) && Array.isArray(y)) return x.map((q, i) => lerp(q, y[i] ?? q, t));
    return xa.map((q, i) => lerpA(q, ya[i], t));
  };
  return { ...B, p: [lerp(A.p[0], B.p[0], t), lerp(A.p[1], B.p[1], t)], s: [lerp(A.s[0], B.s[0], t), lerp(A.s[1], B.s[1], t)],
    h: lerp(A.h ?? A.s[1], B.h ?? B.s[1], t), hx: lerp(A.hx || 0, B.hx || 0, t),
    a: [0, 1].map(i => limb(A.a[i], B.a[i], ja.arms[i].ang, jb.arms[i].ang)), l: [0, 1].map(i => limb(A.l[i], B.l[i], ja.legs[i].ang, jb.legs[i].ang)) };
}

const NEAR = '#C4B5FD', FAR = '#7F72BE', TORSO = '#AFA0F2', PROP = '#3A3A48', FLOOR = 136;
const seg = (a, b, w, c) => `<line x1="${a[0].toFixed(1)}" y1="${a[1].toFixed(1)}" x2="${b[0].toFixed(1)}" y2="${b[1].toFixed(1)}" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`;
function props(list = []) {
  return list.map(p => {
    if (p.k === 'wall') return `<rect x="${p.left ? p.x - 8 : p.x}" y="4" width="8" height="${FLOOR - 4}" fill="${PROP}"/>`;
    if (p.k === 'chair') return `<path d="M${p.x - 16} ${p.y}h34v5h-34z M${p.x - 14} ${p.y + 5}v${FLOOR - p.y - 5}h3v-${FLOOR - p.y - 5}z M${p.x + 13} ${p.y + 5}v${FLOOR - p.y - 5}h3v-${FLOOR - p.y - 5}z${p.back ? ` M${p.x - 17} ${p.y - 38}h4v40h-4z` : ''}" fill="${PROP}"/>`;
    if (p.k === 'counter') return `<path d="M${p.x} ${p.y}h60v6h-60z M${p.x + 8} ${p.y + 6}h46v${FLOOR - p.y - 6}h-46z" fill="${PROP}"/>`;
    if (p.k === 'bench') return `<path d="M${p.x} ${p.y}h${p.w}v6h-${p.w}z M${p.x + 5} ${p.y + 6}h4v${FLOOR - p.y - 6}h-4z M${p.x + p.w - 9} ${p.y + 6}h4v${FLOOR - p.y - 6}h-4z" fill="${PROP}"/>`;
    if (p.k === 'step') return `<rect x="${p.x}" y="${FLOOR - p.h}" width="${p.w}" height="${p.h}" rx="2" fill="${PROP}"/>`;
    if (p.k === 'post') return `<path d="M${p.x - 1.5} ${p.y}h3v${FLOOR - p.y}h-3z M${p.x - 7} ${p.y - 3}h14v4h-14z" fill="${PROP}"/>`;
    if (p.k === 'bar') return `<rect x="60" y="${p.y}" width="80" height="4" rx="2" fill="#5A5A6C"/>`;
    if (p.k === 'cushion') return `<rect x="${p.x - 24}" y="${p.y}" width="48" height="${FLOOR - p.y}" rx="6" fill="${PROP}"/>`;
    if (p.k === 'wedge') return `<path d="M${p.x - 2} ${FLOOR}h18v-5h-18z" fill="${PROP}"/>`;
    return '';
  }).join('');
}
const db = (h) => `<rect x="${(h[0] - 7).toFixed(1)}" y="${(h[1] - 3).toFixed(1)}" width="14" height="6" rx="2" fill="#F5F5F5"/><rect x="${(h[0] - 8).toFixed(1)}" y="${(h[1] - 5).toFixed(1)}" width="4" height="10" rx="1.5" fill="#F5F5F5"/><rect x="${(h[0] + 4).toFixed(1)}" y="${(h[1] - 5).toFixed(1)}" width="4" height="10" rx="1.5" fill="#F5F5F5"/>`;

export function drawPose(P) {
  const J = solve(P), fr = P.front, o = [];
  o.push(P.top ? `<rect x="30" y="50" width="150" height="86" rx="8" fill="#23232D"/>` : `<line x1="8" y1="${FLOOR}" x2="192" y2="${FLOOR}" stroke="#3A3A48" stroke-width="2" stroke-linecap="round"/>`);
  o.push(props(P.props));
  const arm = (i, c) => seg(J.arms[i].sh, J.arms[i].el, 7.5, c) + seg(J.arms[i].el, J.arms[i].hand, 6.5, c) + `<circle cx="${J.arms[i].hand[0].toFixed(1)}" cy="${J.arms[i].hand[1].toFixed(1)}" r="3.6" fill="${c}"/>`;
  const leg = (i, c) => seg(J.legs[i].hip, J.legs[i].kn, 12, c) + seg(J.legs[i].kn, J.legs[i].an, 9, c) + seg(J.legs[i].an, J.legs[i].toe, 6, c);
  const farC = fr || P.top ? NEAR : FAR;
  o.push(arm(1, farC), leg(1, farC));
  if (fr) o.push(`<path d="M${J.chest[0] - 14} ${J.chest[1] + 1} L${J.chest[0] + 14} ${J.chest[1] + 1} L${J.mid[0] + 9} ${J.mid[1]} L${J.p[0] + 12} ${J.p[1] + 2} L${J.p[0] - 12} ${J.p[1] + 2} L${J.mid[0] - 9} ${J.mid[1]} Z" fill="${TORSO}" stroke="${TORSO}" stroke-width="6" stroke-linejoin="round"/>`);
  else o.push(seg(J.p, J.mid, 16, TORSO), seg(J.mid, J.chest, 15, TORSO));
  o.push(seg(J.chest, J.neck, 6, NEAR));
  const bun = pt(J.head, J.hd - (fr || P.top ? 0 : 65), HEAD + 0.5);
  o.push(`<circle cx="${bun[0].toFixed(1)}" cy="${bun[1].toFixed(1)}" r="3.6" fill="#8B5CF6"/><circle cx="${J.head[0].toFixed(1)}" cy="${J.head[1].toFixed(1)}" r="${HEAD}" fill="${NEAR}"/>`);
  o.push(leg(0, NEAR), arm(0, NEAR));
  if (P.db === 2) o.push(db(J.arms[1].hand), db(J.arms[0].hand)); else if (P.db === 1) o.push(db(J.arms[0].hand));
  return o.join('');
}
export const poseSVG = (P, cls = '') => `<svg class="fig ${cls}" viewBox="0 0 200 144" role="img" aria-label="Exercise position">${drawPose(P)}</svg>`;
export function exercisePoses(e) { return (e.seq || e.pose || ['stand', 'stand']).map(n => POSES[n] || POSES.stand); }
export const staticSVG = (e, which = 1) => { const ps = exercisePoses(e); return poseSVG(ps[Math.min(which, ps.length - 1)]); };

// Animated demo. Returns a stop() function. mode 'a'|'b' freezes on start/end position.
export function mountDemo(el, e, opt = {}) {
  const ps = exercisePoses(e), isSeq = !!e.seq, same = !isSeq && ps[0] === ps[1];
  let raf = 0, t0 = performance.now(), freeze = opt.freeze ?? null;
  const svg = (inner) => `<svg class="fig" viewBox="0 0 200 144" role="img" aria-label="${e.name} demonstration">${inner}</svg>`;
  const frame = (now) => {
    const el2 = (now - t0) / 1000; let P;
    if (freeze !== null) P = ps[freeze === 'a' ? 0 : ps.length - 1];
    else if (isSeq) { const n = ps.length, k = Math.floor(el2 / 1.3) % n, f = Math.min(1, ((el2 / 1.3) % 1) / 0.45); P = k === 0 ? ps[0] : blend(ps[k - 1], ps[k], ease(f)); }
    else if (same) { const b = Math.sin(el2 * 1.6) * 0.6; P = { ...ps[0], p: [ps[0].p[0], ps[0].p[1] + (ps[0].top ? 0 : 0)], s: [ps[0].s[0], ps[0].s[1] + b * 0.8] }; }
    else { const c = (el2 % 3.2) / 3.2; const k = c < 0.4 ? c / 0.4 : c < 0.55 ? 1 : c < 0.9 ? 1 - (c - 0.55) / 0.35 : 0; P = blend(ps[0], ps[1], ease(k)); }
    el.innerHTML = svg(drawPose(P));
    if (freeze === null && !opt.still) raf = requestAnimationFrame(frame);
  };
  const reduce = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce) { freeze = 'b'; }
  frame(performance.now());
  return { stop: () => cancelAnimationFrame(raf), set: (f) => { cancelAnimationFrame(raf); freeze = f; t0 = performance.now(); frame(performance.now()); } };
}
const ease = (x) => x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2;
