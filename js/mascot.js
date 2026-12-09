// ============================================================
// 마스코트 SVG 생성기 - 레퍼런스 스타일 (도형 몸통 + 점 눈 + 곡선 입 + 막대 팔다리)
// 학생이 도형/색상/표정을 골라 커스터마이징 가능
// ============================================================

function roundedTrianglePath(s, radius) {
  const A = { x: s*0.5, y: s*0.12 };   // 꼭짓점
  const B = { x: s*0.88, y: s*0.86 };  // 오른쪽 아래
  const C = { x: s*0.12, y: s*0.86 };  // 왼쪽 아래
  const t = radius; // 0~0.5 사이 라운딩 비율
  const lerp = (p1, p2, f) => ({ x: p1.x + (p2.x-p1.x)*f, y: p1.y + (p2.y-p1.y)*f });
  const A1 = lerp(A, C, t), A2 = lerp(A, B, t);
  const B1 = lerp(B, A, t), B2 = lerp(B, C, t);
  const C1 = lerp(C, B, t), C2 = lerp(C, A, t);
  return `M ${A2.x} ${A2.y} L ${B1.x} ${B1.y} Q ${B.x} ${B.y} ${B2.x} ${B2.y} L ${C1.x} ${C1.y} Q ${C.x} ${C.y} ${C2.x} ${C2.y} L ${A1.x} ${A1.y} Q ${A.x} ${A.y} ${A2.x} ${A2.y} Z`;
}

// 울퉁불퉁 귀여운 블롭 모양 생성 (구름/블롭 캐릭터용)
function blobPath(s, cx, cy, baseR, bumps, variance, seed) {
  const pts = [];
  for (let i = 0; i < bumps; i++) {
    const ang = (Math.PI * 2 / bumps) * i;
    const r = baseR * (1 + variance * Math.sin(seed + i * 2.1));
    pts.push([cx + Math.cos(ang) * r, cy + Math.sin(ang) * r]);
  }
  let d = `M ${(pts[0][0]+pts[pts.length-1][0])/2} ${(pts[0][1]+pts[pts.length-1][1])/2}`;
  for (let i = 0; i < pts.length; i++) {
    const p = pts[i];
    const next = pts[(i+1) % pts.length];
    const mid = [(p[0]+next[0])/2, (p[1]+next[1])/2];
    d += ` Q ${p[0]} ${p[1]} ${mid[0]} ${mid[1]}`;
  }
  return d + " Z";
}

function starBodyPath(s, points, innerRatio) {
  const cx = s*0.5, cy = s*0.5, outerR = s*0.46, innerR = outerR*innerRatio;
  const pts = [];
  for (let i = 0; i < points*2; i++) {
    const ang = (Math.PI / points) * i - Math.PI/2;
    const r = i % 2 === 0 ? outerR : innerR;
    pts.push(`${cx+Math.cos(ang)*r},${cy+Math.sin(ang)*r}`);
  }
  return pts.join(" ");
}

const MASCOT_SHAPES = {
  square:  { label: '네모', path: (s) => `<rect x="${s*0.13}" y="${s*0.13}" width="${s*0.74}" height="${s*0.74}" rx="${s*0.22}" />` },
  circle:  { label: '동그라미', path: (s) => `<circle cx="${s*0.5}" cy="${s*0.5}" r="${s*0.38}" />` },
  drop:    { label: '물방울', path: (s) => {
    const cx = s*0.5, r = s*0.27, topY = s*0.14, cy = s*0.60;
    return `<path d="M ${cx} ${topY} Q ${cx+r*1.25} ${cy-r*0.35} ${cx+r} ${cy} A ${r} ${r} 0 1 1 ${cx-r} ${cy} Q ${cx-r*1.25} ${cy-r*0.35} ${cx} ${topY} Z" />`;
  } },
  rugby:   { label: '럭비공', path: (s) => `<path d="M ${s*0.5} ${s*0.10} C ${s*0.88} ${s*0.32} ${s*0.92} ${s*0.62} ${s*0.5} ${s*0.90} C ${s*0.08} ${s*0.62} ${s*0.12} ${s*0.32} ${s*0.5} ${s*0.10} Z" />` },
  hexagon: { label: '육각형', path: (s) => `<polygon points="${s*0.5},${s*0.11} ${s*0.87},${s*0.30} ${s*0.87},${s*0.70} ${s*0.5},${s*0.89} ${s*0.13},${s*0.70} ${s*0.13},${s*0.30}" /> ` },
  triangle:{ label: '세모', path: (s) => `<path d="${roundedTrianglePath(s, 0.30)}" />` },
  heart:   { label: '하트', path: (s) => `<path d="M ${s*0.5} ${s*0.80} C ${s*0.22} ${s*0.60} ${s*0.10} ${s*0.42} ${s*0.12} ${s*0.28} C ${s*0.14} ${s*0.12} ${s*0.32} ${s*0.09} ${s*0.5} ${s*0.28} C ${s*0.68} ${s*0.09} ${s*0.86} ${s*0.12} ${s*0.88} ${s*0.28} C ${s*0.90} ${s*0.42} ${s*0.78} ${s*0.60} ${s*0.5} ${s*0.80} Z" />` },
  star:    { label: '별', path: (s) => `<polygon points="${starBodyPath(s, 5, 0.62)}" />` },
  cloud:   { label: '구름', path: (s) => `<path d="${blobPath(s, s*0.5, s*0.53, s*0.33, 7, 0.12, 1.4)}" />` },
  ghost:   { label: '유령', path: (s) => `
    <path d="M ${s*0.18} ${s*0.52}
      A ${s*0.32} ${s*0.32} 0 0 1 ${s*0.82} ${s*0.52}
      L ${s*0.82} ${s*0.80}
      L ${s*0.69} ${s*0.70} L ${s*0.565} ${s*0.80} L ${s*0.435} ${s*0.70} L ${s*0.31} ${s*0.80} L ${s*0.18} ${s*0.70} Z" />` },
};

const MASCOT_COLORS = {
  lime: '#C6F24E',
  pink: '#FF7EB6',
  periwinkle: '#8FA8FF',
  yellow: '#FFD93D',
  navy: '#1B2559',
};

const MASCOT_FACES = {
  happy:      { eyes: 'dot', mouth: 'smile' },
  excited:    { eyes: 'dot', mouth: 'openSmile' },
  wink:       { eyes: 'wink', mouth: 'smirk' },
  sleepy:     { eyes: 'closed', mouth: 'flat' },
  sad:        { eyes: 'dot', mouth: 'frown' },
  surprised:  { eyes: 'wide', mouth: 'oShape' },
  starstruck: { eyes: 'star', mouth: 'openSmile' },
  superHappy: { eyes: 'happyCurve', mouth: 'bigSmile' },
};
// 일일학습 완료 축하 때 돌아가며 쓰는 신나는 표정들 (날짜 기준으로 하루하루 바뀜)
const CELEBRATION_FACES = ['excited', 'surprised', 'starstruck', 'superHappy', 'wink'];
function getTodaysCelebrationFace() {
  const start = new Date(2026, 0, 1).getTime();
  const dayIndex = Math.floor((Date.now() - start) / 86400000);
  const idx = ((dayIndex % CELEBRATION_FACES.length) + CELEBRATION_FACES.length) % CELEBRATION_FACES.length;
  return CELEBRATION_FACES[idx];
}

function starShape(cx, cy, r) {
  const pts = [];
  for (let i = 0; i < 10; i++) {
    const ang = (Math.PI / 5) * i - Math.PI / 2;
    const rad = i % 2 === 0 ? r : r * 0.42;
    pts.push(`${cx + Math.cos(ang) * rad},${cy + Math.sin(ang) * rad}`);
  }
  return `<polygon points="${pts.join(' ')}" fill="#1B2559"/>`;
}

function eyesSVG(type, s) {
  const cx1 = s * 0.40, cx2 = s * 0.60, cy = s * 0.41, r = s * 0.038;
  const eyeBall = (cx) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="#1B2559"/>`;
  switch (type) {
    case 'wink':
      return `${eyeBall(cx1)}<path d="M ${cx2-r} ${cy} Q ${cx2} ${cy+r*1.1} ${cx2+r} ${cy}" stroke="#1B2559" stroke-width="${r*0.45}" fill="none" stroke-linecap="round"/>`;
    case 'closed':
      return `<path d="M ${cx1-r*0.9} ${cy} Q ${cx1} ${cy+r*0.8} ${cx1+r*0.9} ${cy}" stroke="#1B2559" stroke-width="${r*0.45}" fill="none" stroke-linecap="round"/><path d="M ${cx2-r*0.9} ${cy} Q ${cx2} ${cy+r*0.8} ${cx2+r*0.9} ${cy}" stroke="#1B2559" stroke-width="${r*0.45}" fill="none" stroke-linecap="round"/>`;
    case 'wide': { // 놀란 표정 - 더 크고 동그란 눈
      const rr = r * 1.5;
      return `<circle cx="${cx1}" cy="${cy}" r="${rr}" fill="#1B2559"/><circle cx="${cx2}" cy="${cy}" r="${rr}" fill="#1B2559"/>`;
    }
    case 'star': // 별이 반짝이는 눈
      return starShape(cx1, cy, r*1.9) + starShape(cx2, cy, r*1.9);
    case 'happyCurve': // ^ ^ 행복한 곡선 눈
      return `<path d="M ${cx1-r*1.3} ${cy+r*0.4} Q ${cx1} ${cy-r*1.7} ${cx1+r*1.3} ${cy+r*0.4}" stroke="#1B2559" stroke-width="${r*0.6}" fill="none" stroke-linecap="round"/><path d="M ${cx2-r*1.3} ${cy+r*0.4} Q ${cx2} ${cy-r*1.7} ${cx2+r*1.3} ${cy+r*0.4}" stroke="#1B2559" stroke-width="${r*0.6}" fill="none" stroke-linecap="round"/>`;
    default:
      return `${eyeBall(cx1)}${eyeBall(cx2)}`;
  }
}

function cheeksSVG(s) {
  const cy = s * 0.46;
  return `<ellipse cx="${s*0.26}" cy="${cy}" rx="${s*0.045}" ry="${s*0.03}" fill="#FF9EC4" opacity="0.6"/><ellipse cx="${s*0.74}" cy="${cy}" rx="${s*0.045}" ry="${s*0.03}" fill="#FF9EC4" opacity="0.6"/>`;
}

function mouthSVG(type, s) {
  const cx = s * 0.5, cy = s * 0.51, w = s * 0.075;
  switch (type) {
    case 'openSmile':
      return `<ellipse cx="${cx}" cy="${cy+w*0.2}" rx="${w*0.9}" ry="${w*0.55}" fill="#1B2559"/>`;
    case 'smirk':
      return `<path d="M ${cx-w} ${cy} Q ${cx+w*0.3} ${cy+w*0.9} ${cx+w} ${cy-w*0.2}" stroke="#1B2559" stroke-width="${s*0.016}" fill="none" stroke-linecap="round"/>`;
    case 'flat':
      return `<line x1="${cx-w*0.7}" y1="${cy}" x2="${cx+w*0.7}" y2="${cy}" stroke="#1B2559" stroke-width="${s*0.016}" stroke-linecap="round"/>`;
    case 'frown':
      return `<path d="M ${cx-w} ${cy+w*0.5} Q ${cx} ${cy-w*0.3} ${cx+w} ${cy+w*0.5}" stroke="#1B2559" stroke-width="${s*0.016}" fill="none" stroke-linecap="round"/>`;
    case 'oShape': // 놀란 O 입
      return `<circle cx="${cx}" cy="${cy+w*0.15}" r="${w*0.45}" fill="#1B2559"/>`;
    case 'bigSmile': // 활짝 웃는 큰 입 - D자 모양 (윗변 일자, 아랫변 둥글게)
      return `<path d="M ${cx-w} ${cy} A ${w} ${w*0.85} 0 0 0 ${cx+w} ${cy} Z" fill="#1B2559"/>`;
    default:
      return `<path d="M ${cx-w} ${cy} Q ${cx} ${cy+w*0.9} ${cx+w} ${cy}" stroke="#1B2559" stroke-width="${s*0.016}" fill="none" stroke-linecap="round"/>`;
  }
}

// 팔/다리 (얇고 짧게, 몸통 커진 비율에 맞춰 재배치)
function limbsSVG(s) {
  const sw = s * 0.013;
  const stroke = `stroke="#1B2559" stroke-width="${sw}" fill="none" stroke-linecap="round"`;
  const handR = s * 0.022;
  return `
    <path d="M ${s*0.12} ${s*0.52} Q ${s*0.04} ${s*0.58} ${s*0.045} ${s*0.68}" ${stroke}/>
    <circle cx="${s*0.045}" cy="${s*0.70}" r="${handR}" fill="#1B2559"/>
    <path d="M ${s*0.88} ${s*0.52} Q ${s*0.96} ${s*0.58} ${s*0.955} ${s*0.68}" ${stroke}/>
    <circle cx="${s*0.955}" cy="${s*0.70}" r="${handR}" fill="#1B2559"/>
    <path d="M ${s*0.38} ${s*0.88} L ${s*0.35} ${s*0.99}" ${stroke}/>
    <circle cx="${s*0.35}" cy="${s*1.00}" r="${handR}" fill="#1B2559"/>
    <path d="M ${s*0.62} ${s*0.88} L ${s*0.65} ${s*0.99}" ${stroke}/>
    <circle cx="${s*0.65}" cy="${s*1.00}" r="${handR}" fill="#1B2559"/>
  `;
}

// config: { shape, color, face }
function renderMascotSVG(config, size = 160) {
  const shape = MASCOT_SHAPES[config.shape] || MASCOT_SHAPES.square;
  const color = MASCOT_COLORS[config.color] || MASCOT_COLORS.lime;
  const face = MASCOT_FACES[config.face] || MASCOT_FACES.happy;

  return `
  <svg viewBox="0 0 ${size} ${size * 1.15}" width="${size}" height="${size * 1.15}" xmlns="http://www.w3.org/2000/svg">
    <g fill="${color}">${shape.path(size)}</g>
    ${limbsSVG(size)}
    ${cheeksSVG(size)}
    ${eyesSVG(face.eyes, size)}
    ${mouthSVG(face.mouth, size)}
  </svg>`;
}
