/* 幸福哲學國 ─ 地圖繪製（國度總地圖＋議題島俯瞰圖） */

/* ---------- 小工具：有機形狀的島嶼輪廓 ---------- */
function rng(seed) { return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function blob(cx, cy, rx, ry, seed, n = 11, j = .14) {
  const r = rng(seed), pts = [], f = v => v.toFixed(1);
  for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, k = 1 - j + r() * j * 2; pts.push([cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k]); }
  let d = `M${f(pts[0][0])} ${f(pts[0][1])}`;
  for (let i = 0; i < n; i++) {
    const p0 = pts[(i - 1 + n) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n];
    d += `C${f(p1[0] + (p2[0] - p0[0]) / 6)} ${f(p1[1] + (p2[1] - p0[1]) / 6)} ${f(p2[0] - (p3[0] - p1[0]) / 6)} ${f(p2[1] - (p3[1] - p1[1]) / 6)} ${f(p2[0])} ${f(p2[1])}`;
  }
  return d + 'Z';
}
/* 立體島嶼底座：浪花 → 懸崖(厚度) → 沙灘 → 草地 → 高光 */
function islandBase(rx, ry, seed, th) {
  return `<ellipse cx="0" cy="${ry + 26}" rx="${rx * .95}" ry="${ry * .22}" fill="#0b4f78" opacity=".2"/>
  <path class="foam" d="${blob(0, 8, rx * 1.15, ry * 1.2, seed + 7)}" fill="#fff" opacity=".45"/>
  <path d="${blob(0, 24, rx, ry, seed)}" fill="${th.cliff}"/>
  <path d="${blob(0, 15, rx, ry, seed)}" fill="${th.cliff2}"/>
  <path d="${blob(0, 0, rx, ry, seed)}" fill="${th.sand}"/>
  <path d="${blob(0, -3, rx * .86, ry * .84, seed + 3)}" fill="${th.grass}"/>
  <path d="${blob(-rx * .1, -ry * .16, rx * .58, ry * .5, seed + 5)}" fill="#fff" opacity=".16"/>`;
}
const em = (t, x, y, s) => `<text x="${x}" y="${y}" font-size="${s}" text-anchor="middle" dominant-baseline="central">${t}</text>`;
function house(x, y, color, w = 86) {
  const h = w * .62;
  return `<g transform="translate(${x},${y})"><ellipse cx="0" cy="${h + 4}" rx="${w * .6}" ry="7" fill="#000" opacity=".15"/>
  <rect x="${-w / 2}" y="0" width="${w}" height="${h}" rx="6" fill="#fff7e8" stroke="#d6c3a0" stroke-width="2"/>
  <path d="M${-w / 2 - 9} 2 L0 ${-w * .42} L${w / 2 + 9} 2Z" fill="${color}" stroke="${shade(color, -30)}" stroke-width="2" stroke-linejoin="round"/>
  <rect x="${-w * .1}" y="${h * .38}" width="${w * .2}" height="${h * .62}" rx="3" fill="${shade(color, -20)}"/>
  <rect x="${-w * .38}" y="${h * .25}" width="${w * .18}" height="${h * .26}" rx="2" fill="#a9defa"/><rect x="${w * .2}" y="${h * .25}" width="${w * .18}" height="${h * .26}" rx="2" fill="#a9defa"/></g>`;
}
function ribbon(y, title, sub, color) {
  const w = Math.max(150, title.length * 26 + 44);
  return `<g transform="translate(0,${y})"><rect x="${-w / 2}" y="-24" width="${w}" height="52" rx="26" fill="#fff" stroke="${color}" stroke-width="4"/>
  <text text-anchor="middle" y="-3" font-size="22" font-weight="800" fill="#1f2d3d">${title}</text>
  <text text-anchor="middle" y="17" font-size="13" fill="#4a6275">${sub}</text></g>`;
}

/* ---------- 國度總地圖 ---------- */
const THEMES = {
  phil:   { sand: '#f3e0b0', grass: '#7cc576', cliff: '#8a6a4a', cliff2: '#a98763' },
  create: { sand: '#fbe3c8', grass: '#c9e56d', cliff: '#9a6f5b', cliff2: '#b78a73' },
  think:  { sand: '#e8e3c6', grass: '#7fd0b0', cliff: '#6f7f78', cliff2: '#8d9d96' },
  shop:   { sand: '#f8e5bb', grass: '#f2c775', cliff: '#9a7442', cliff2: '#b8915a' },
  play:   { sand: '#fde7c4', grass: '#ffb7c8', cliff: '#a46a78', cliff2: '#c48796' },
  main:   { sand: '#f6e6b4', grass: '#69cc6c', cliff: '#7a5c3e', cliff2: '#9a7a56' }
};
const ISLANDS = [
  { id: 'phil', name: '哲學練功島', sub: '施工中', x: 160, y: 160, rx: 118, ry: 72, seed: 11, th: 'phil', locked: true,
    deco: em('⛰️', -48, -34, 52) + em('🏯', 30, -22, 56) + em('🌲', -74, 14, 36) + em('🌲', 78, 22, 34) + em('🥋', 0, 30, 28) },
  { id: 'create', name: '創意幸福島', sub: '施工中', x: 840, y: 160, rx: 118, ry: 72, seed: 23, th: 'create', locked: true,
    deco: em('🎪', -22, -22, 58) + em('🌈', 36, -50, 44) + em('🎨', 52, 6, 34) + em('🌸', -72, 16, 32) + em('🎭', 0, 32, 28) },
  { id: 'think', name: '思考幸福島', sub: '施工中', x: 165, y: 468, rx: 118, ry: 72, seed: 37, th: 'think', locked: true,
    deco: em('🏛️', -12, -26, 58) + em('📚', 50, 6, 34) + em('🌳', -72, 14, 38) + em('💡', 36, -52, 30) + em('🧠', 0, 32, 28) },
  { id: 'shop', name: '幸福交易所', sub: '金幣換裝備', x: 835, y: 468, rx: 118, ry: 72, seed: 51, th: 'shop', locked: false, go: 'shop',
    deco: em('🏪', -22, -24, 58) + em('🛍️', 44, 2, 34) + em('🪙', -68, 16, 30) + em('🌴', 78, 20, 38) + em('🦊', 0, 32, 28) },
  { id: 'play', name: '娛樂休閒島', sub: '腦力激盪小遊戲', x: 500, y: 88, rx: 108, ry: 48, seed: 61, th: 'play', locked: false, go: 'play',
    deco: em('🎡', -30, -26, 56) + em('🐱', 40, -4, 36) + em('🧩', -76, 10, 28) + em('🎈', 70, -34, 30) + em('🌴', 84, 14, 30) + em('🎲', 0, 22, 24) },
  { id: 'main', name: '幸福議題島', sub: '七個會所・點我登島', x: 500, y: 340, rx: 225, ry: 118, seed: 5, th: 'main', locked: false, go: 'island', big: true,
    get deco() { return castle(0, -34, .62) + [[-150, -30, '#f4a259'], [150, -30, '#6a8fd8'], [-98, 28, '#4cb5ae'], [98, 28, '#f2c14e'], [-38, 54, '#e78fb3'], [38, 54, '#8cc084']].map(([x, y, c]) => house(x, y, c, 44)).join('') + em('🌴', -208, 14, 38) + em('🌴', 208, 14, 38) + sparkle(-60, -120, 1.2, 0) + sparkle(70, -150, 1.4, 1) + sparkle(130, -90, 1, 2); } }
];
const ROUTES = [['phil', 'main', -40], ['create', 'main', 40], ['think', 'main', 40], ['shop', 'main', -40], ['play', 'main', 0]];

function routePath(a, b, bend) {
  const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2, dx = b.x - a.x, dy = b.y - a.y, l = Math.hypot(dx, dy);
  return `M${a.x} ${a.y} Q${mx - dy / l * bend} ${my + dx / l * bend} ${b.x} ${b.y}`;
}
function worldSVG(p) {
  const I = id => ISLANDS.find(i => i.id === id);
  const at = I(p.at) || I('main');
  const routes = ROUTES.map(([a, b, bend], k) => {
    const d = routePath(I(a), I(b), bend), r = routePath(I(b), I(a), -bend);
    return `<path d="${d}" fill="none" stroke="#fff" stroke-width="5" stroke-dasharray="2 12" stroke-linecap="round" opacity=".85"/>
    <g><animateMotion dur="${16 + k * 3}s" repeatCount="indefinite" path="${k % 2 ? r : d}"/>${em('⛵', 0, 0, 30)}</g>`;
  }).join('');
  const isl = ISLANDS.slice().sort((a, b) => a.y - b.y).map(i => {
    const th = THEMES[i.th];
    const sign = i.locked ? `<g transform="translate(${i.rx * .55},${i.ry * .45})">${em('🚧', 0, 0, 34)}</g>` : '';
    return `<g transform="translate(${i.x},${i.y})" class="isl-g ${i.locked ? 'lockI' : ''}" role="button" tabindex="0" aria-label="${i.name}" onclick="travel('${i.id}')" onkeydown="if(event.key==='Enter')travel('${i.id}')">
      <g class="hv">${islandBase(i.rx, i.ry, i.seed, th)}${i.deco}${sign}</g>
      ${ribbon(i.ry + 52, i.name, i.sub, i.locked ? '#9fb3c2' : '#ff8a4c')}</g>`;
  }).join('');
  const tx = at.x + at.rx * .42 - 28, ty = at.y - at.ry * .1 - 78;
  return `<svg class="world" viewBox="0 0 1000 640" role="img" aria-label="幸福哲學國地圖">
  <defs><linearGradient id="sea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8fe0f5"/><stop offset=".55" stop-color="#43b5dd"/><stop offset="1" stop-color="#2792c9"/></linearGradient>
  <pattern id="wv" width="90" height="46" patternUnits="userSpaceOnUse"><path d="M0 23 q11 -12 22 0 t22 0 t22 0 t22 0" fill="none" stroke="#fff" stroke-width="2" opacity=".28"/></pattern></defs>
  <rect width="1000" height="640" rx="26" fill="url(#sea)"/><rect x="-90" width="1180" height="640" fill="url(#wv)" class="waves"/>
  <circle cx="930" cy="62" r="34" fill="#ffe27a" opacity=".95"/><circle cx="930" cy="62" r="52" fill="#ffe27a" opacity=".25"/>
  <g class="cloud c1"><ellipse cx="300" cy="70" rx="46" ry="16" fill="#fff" opacity=".85"/><ellipse cx="330" cy="58" rx="30" ry="16" fill="#fff" opacity=".85"/><ellipse cx="270" cy="62" rx="26" ry="13" fill="#fff" opacity=".85"/></g>
  <g class="cloud c2"><ellipse cx="640" cy="600" rx="50" ry="15" fill="#fff" opacity=".6"/><ellipse cx="672" cy="579" rx="30" ry="14" fill="#fff" opacity=".6"/></g>
  <g transform="translate(24,22)"><rect width="270" height="46" rx="23" fill="#fff" opacity=".92"/><text x="135" y="31" font-size="23" font-weight="800" text-anchor="middle" fill="#1f2d3d">🕊️ 幸福哲學國・國度圖</text></g>
  <g transform="translate(958,330)"><circle r="30" fill="#fff" opacity=".85"/><path d="M0 -24 L6 0 L0 24 L-6 0Z" fill="#e5533d"/><path d="M-24 0 L0 -6 L24 0 L0 6Z" fill="#35566b" opacity=".6"/><text y="-33" font-size="14" font-weight="800" text-anchor="middle" fill="#fff">N</text></g>
  ${routes}${isl}
  <g id="token" style="transform:translate(${tx}px,${ty}px)">${avatar(p, p.role, 56)}<ellipse cx="28" cy="74" rx="22" ry="5" fill="#000" opacity=".2"/></g>
  </svg>`;
}
function travel(id) {
  const p = me(), i = ISLANDS.find(x => x.id === id), tok = document.getElementById('token');
  p.at = id; save();
  if (tok) tok.style.transform = `translate(${i.x + i.rx * .42 - 28}px,${i.y - i.ry * .1 - 78}px)`;
  setTimeout(() => {
    if (i.go) go(i.go); else toast('🚧 ' + i.name + '還在施工，敬請期待！');
  }, 700);
}

/* ---------- 議題島俯瞰圖 ---------- */
const HOUSE_POS = [[250, 300], [500, 300], [750, 300], [190, 492], [395, 492], [605, 492], [810, 492]];
function issueIslandSVG(p) {
  const cl = (p.clubs || {});
  const road = d => `<path d="${d}" fill="none" stroke="#f0dca8" stroke-width="16" stroke-linecap="round"/>`;
  const roads = road('M500 190 V300') + road('M170 352 Q500 396 830 352') + road('M395 352 V492') + road('M605 352 V492') + road('M170 548 Q500 592 830 548') + road('M500 600 V650');
  const houses = CLUBS.map((c, i) => {
    const [x, y] = HOUSE_POS[i], s = cl[c.id], done = s && s.done, doing = s && (s.reach > 0 || s.msgs.length);
    const flag = done ? em('✅', 50, -16, 26) : doing ? em('⏳', 50, -16, 24) : em('⭐', 50, -16, 24);
    return `<g class="club-g" role="button" tabindex="0" aria-label="${c.name}" onclick="go('club',{clubId:'${c.id}'})" onkeydown="if(event.key==='Enter')go('club',{clubId:'${c.id}'})">
      <g class="hv2">${house(x, y, c.color, 88)}
      <g class="chiefhop"><circle cx="${x}" cy="${y - 68}" r="25" fill="#fff" stroke="${c.color}" stroke-width="4"/>${mascot(c.id, 44, `x="${x - 22}" y="${y - 90}"`)}</g>
      <g transform="translate(${x},${y})">${flag}</g></g>
      <g transform="translate(${x},${y + 78})"><rect x="-84" y="-16" width="168" height="44" rx="22" fill="#fff" opacity=".95"/><text text-anchor="middle" y="1" font-size="19" font-weight="800" fill="#2a2552">${c.name}</text><text text-anchor="middle" y="20" font-size="12" fill="#6a6791">${c.topic.length > 13 ? c.topic.slice(0, 12) + '…' : c.topic}</text></g></g>`;
  }).join('');
  const trees = [[110, 330, 40], [890, 330, 40], [85, 430, 36], [915, 430, 36], [375, 262, 32], [625, 262, 32], [500, 440, 32], [500, 400, 30], [330, 625, 32], [670, 625, 32], [160, 215, 34], [840, 215, 34]].map(([x, y, s]) => em('🌴', x, y, s)).join('');
  return `<svg class="world island-view" viewBox="0 0 1000 720" role="img" aria-label="幸福議題島">
  <defs><linearGradient id="sea2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8fe0f5"/><stop offset="1" stop-color="#2d9fd2"/></linearGradient>
  <pattern id="wv2" width="90" height="46" patternUnits="userSpaceOnUse"><path d="M0 23 q11 -12 22 0 t22 0 t22 0 t22 0" fill="none" stroke="#fff" stroke-width="2" opacity=".28"/></pattern></defs>
  <rect width="1000" height="720" rx="26" fill="url(#sea2)"/><rect x="-90" width="1180" height="720" fill="url(#wv2)" class="waves"/>
  <g class="cloud c1"><ellipse cx="200" cy="52" rx="46" ry="15" fill="#fff" opacity=".85"/><ellipse cx="232" cy="40" rx="28" ry="15" fill="#fff" opacity=".85"/></g>
  <g class="cloud c2"><ellipse cx="760" cy="690" rx="50" ry="15" fill="#fff" opacity=".6"/><ellipse cx="792" cy="679" rx="30" ry="14" fill="#fff" opacity=".6"/></g>
  <g transform="translate(500,340)">${islandBase(458, 288, 5, THEMES.main)}</g>
  ${roads}${trees}${castle(500, 205, .8)}${sparkle(405, 70, 1.5, 0)}${sparkle(600, 84, 1.3, 1)}${sparkle(500, 38, 1, 2)}${sparkle(330, 150, 1, 1.4)}${sparkle(680, 140, 1.1, .6)}
  ${houses}
  <g class="club-g" role="button" tabindex="0" aria-label="回國度地圖" onclick="go('map')" onkeydown="if(event.key==='Enter')go('map')"><g class="hv2">
    <rect x="456" y="648" width="88" height="34" rx="6" fill="#a9763f" stroke="#7a5128" stroke-width="3"/><path d="M470 648 v34 M488 648 v34 M506 648 v34 M524 648 v34" stroke="#7a5128" stroke-width="2"/>
    ${em('⛵', 574, 662, 34)}<text x="500" y="706" text-anchor="middle" font-size="16" font-weight="800" fill="#fff">⬅ 回國度地圖</text></g></g>
  <g transform="translate(24,22)"><rect width="240" height="44" rx="22" fill="#fff" opacity=".92"/><text x="120" y="30" font-size="22" font-weight="800" text-anchor="middle" fill="#2a2552">🏝️ 幸福議題島</text></g>
  </svg>`;
}
