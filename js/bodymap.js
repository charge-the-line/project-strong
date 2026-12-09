// Project Strong — anatomical body map (female figure, front and back) as interactive SVG.
// Every region is its own path with data-region so it can be coloured and tapped.
import { REGIONS } from './lib.js';

const SIL = [
  'M49.5 18a10.5 12.5 0 1 0 21 0a10.5 12.5 0 1 0 -21 0Z', 'M55.5 28h9v11h-9z',
  'M38 43Q60 36 82 43L84 60Q80 80 77 96Q82 112 86 131L60 142L34 131Q38 112 43 96Q40 80 36 60Z',
];
const SIDE_SIL = [
  'M80 43Q94 44 96 60L97 92Q93 97 87 93L83 62Z', 'M97 91L101 132Q97 137 93 133L87 92Z', 'M94 134a4.5 8 8 1 0 9 0a4.5 8 8 1 0 -9 0Z',
  'M61 131L86 130Q89 160 83 197L66 197Q60 165 61 140Z', 'M66 196L83 196Q86 230 80 263L70 263Q64 230 66 196Z', 'M69 263h12l2.5 11q-8.5 4 -17 0z',
];
// [region, path, mirrored?]
const FRONT = [
  ['neck', 'M55.5 29h9v9.5h-9z'],
  ['shoulders', 'M79 43Q92 42 95.5 57Q90 63 84 61Q81 52 79 43Z', 1],
  ['chest', 'M61 46L78 45Q82 56 80 66Q70 73 61 69Z', 1],
  ['biceps', 'M85 63Q93 61 95.5 66L96 88Q91 93 87 89Z', 1],
  ['forearms', 'M88 95L96.5 94L100 130L94 132Z', 1],
  ['core', 'M52 73Q60 70 68 73L67 118Q60 124 53 118Z'],
  ['obliques', 'M69 74L79 69Q78 84 76.5 96Q79 106 80 116L68 119Z', 1],
  ['hipflexors', 'M62 123L80 118.5L83 130L64 137Z', 1],
  ['hips', 'M81.5 117Q87 124 86.5 136L83 141Q83.5 128 81.5 117Z', 1],
  ['adductors', 'M61.5 141L68 139Q69.5 162 67.5 187L64.5 188Q61 166 61.5 141Z', 1],
  ['quads', 'M69.5 138.5L84 135Q88 163 82.5 192L69 192Q71 165 69.5 138.5Z', 1],
  ['knees', 'M67 201a7.5 7 0 1 0 15 0a7.5 7 0 1 0 -15 0Z', 1],
  ['shins', 'M67 210L82 210Q84 233 79 257L71 257Q66 233 67 210Z', 1],
  ['ankles', 'M70.5 258.5h9v7h-9z', 1],
];
const BACK = [
  ['neck', 'M55.5 29h9v9.5h-9z'],
  ['upperback', 'M45 43Q60 37 75 43L72.5 62Q68 72 61 76L59 76Q52 72 47.5 62Z'],
  ['shoulders', 'M79 43Q92 42 95.5 57Q90 63 84 61Q81 52 79 43Z', 1],
  ['lats', 'M74 63L81 63Q80 83 77 96L62 100L62 79Q70 73 74 63Z', 1],
  ['triceps', 'M85 63Q93 61 95.5 66L96 88Q91 93 87 89Z', 1],
  ['forearms', 'M88 95L96.5 94L100 130L94 132Z', 1],
  ['lowerback', 'M49 100L60 103L71 100L72 118Q60 123 48 118Z'],
  ['hips', 'M81.5 117Q87 124 86.5 136L83 141Q83.5 128 81.5 117Z', 1],
  ['glutes', 'M61 121L80 118Q87 129 84 142Q72 149 61 144Z', 1],
  ['hamstrings', 'M62 148L84 146Q86 170 81.5 192L67.5 192Q61 170 62 148Z', 1],
  ['knees', 'M67 201a7.5 7 0 1 0 15 0a7.5 7 0 1 0 -15 0Z', 1],
  ['calves', 'M67 210L82 210Q85 230 79 257L71 257Q65 230 67 210Z', 1],
  ['ankles', 'M70.5 258.5h9v7h-9z', 1],
];
const MIRROR = 'translate(120,0) scale(-1,1)';
function view(list, o, back) {
  let s = SIL.map(d => `<path d="${d}" fill="#23232D"/>`).join('');
  s += SIDE_SIL.map(d => `<path d="${d}" fill="#23232D"/><path d="${d}" fill="#23232D" transform="${MIRROR}"/>`).join('');
  if (back) s += '<path d="M50 12Q60 2 70 12Q72 22 69 28L51 28Q48 22 50 12Z" fill="#2E2E3A"/>';
  for (const [r, d, m] of list) {
    const c = o.colors?.[r], op = o.opacity?.[r] ?? 1, sel = o.selected === r;
    const attr = `d="${d}" data-region="${r}" class="reg${c ? ' on' : ''}${sel ? ' sel' : ''}" fill="${c || '#34343F'}" fill-opacity="${c ? op : 1}"${o.tap ? ` data-a="${o.tap}" data-r="${r}" role="button" aria-label="${REGIONS[r].name}"` : ''}`;
    s += `<path ${attr}/>` + (m ? `<path ${attr} transform="${MIRROR}"/>` : '');
  }
  return s;
}
// o: { colors: {region: css color}, opacity: {region: 0..1}, selected, tap: action name, cls }
export function bodyMap(o = {}) {
  return `<svg class="bodymap ${o.cls || ''}" viewBox="0 0 250 282" role="img" aria-label="Body map, front and back">
    <g>${view(FRONT, o)}</g><g transform="translate(130,0)">${view(BACK, o, true)}</g>
    ${o.labels === false ? '' : '<text x="60" y="280" class="bm-l">FRONT</text><text x="190" y="280" class="bm-l">BACK</text>'}</svg>`;
}
export const C = { primary: '#A855F7', secondary: '#84CC16', stretch: '#C4B5FD', idle: '#34343F', warn: '#F59E0B', pain: '#EF4444' };
// Colour map for a list of exercises. mode: all | strength | flex | mobility
export function exerciseColors(exs, mode = 'all') {
  const col = {};
  const show = (e) => mode === 'all' || (mode === 'strength' && ['strength', 'cali', 'balance', 'cardio'].includes(e.cat)) || (mode === 'flex' && e.cat === 'flex') || (mode === 'mobility' && e.cat === 'mobility');
  for (const e of exs) if (show(e)) for (const r of e.m) col[r] = C.stretch;
  for (const e of exs) if (show(e)) for (const r of e.s) col[r] = C.secondary;
  for (const e of exs) if (show(e)) for (const r of e.p) col[r] = C.primary;
  return col;
}
