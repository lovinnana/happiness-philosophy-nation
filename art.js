/* 幸福哲學國 ─ 童話風美術：Q 版國民、所長吉祥物、城堡、星光 */
let _uid = 0;
const EYES = ['#6b4423', '#2f6fd1', '#2e9e6b', '#8a4fd1', '#3a3a3a'];

/* ============ Q 版國民 ============ */
function avatar(p, roleId, size = 160) {
  const id = 'g' + (++_uid);
  const skin = SKINS[p.skin], skinL = shade(skin, 20), skinD = shade(skin, -24);
  const age = AGES[p.age], old = age === '長者', mid = age === '中年';
  const hb = old ? '#e3e3ec' : HAIR_COLORS[p.hairColor], hL = shade(hb, 42), hD = shade(hb, -40);
  const eye = EYES[p.eye | 0], eyeL = shade(eye, 80), eyeD = shade(eye, -45);
  const shirt = SHIRTS[p.shirt], tc = roleId === 'judge' ? '#2b2e3a' : shirt;
  const bw = [52, 62, 74, 86][p.body], x1 = 100 - bw / 2, x2 = 100 + bw / 2;
  const hs = HAIR_STYLES[p.hairStyle];
  const W = p.worn || {}, it = s => SHOP.find(i => i.id === W[s]);
  const H = `url(#${id}h)`;

  const defs = `<defs>
  <radialGradient id="${id}s" cx=".38" cy=".3" r=".85"><stop offset="0" stop-color="${skinL}"/><stop offset="1" stop-color="${skin}"/></radialGradient>
  <linearGradient id="${id}h" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${hL}"/><stop offset=".55" stop-color="${hb}"/><stop offset="1" stop-color="${hD}"/></linearGradient>
  <linearGradient id="${id}t" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${shade(tc, 28)}"/><stop offset="1" stop-color="${shade(tc, -22)}"/></linearGradient>
  <radialGradient id="${id}e" cx=".5" cy=".25" r=".85"><stop offset="0" stop-color="${eyeL}"/><stop offset="1" stop-color="${eyeD}"/></radialGradient></defs>`;

  /* --- 頭髮 --- */
  const shine = `<path d="M64 54 Q100 36 136 54" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".32" fill="none"/>`;
  const fringe = `<path d="M44 94 Q34 34 100 28 Q166 34 156 94 Q152 74 138 66 Q120 82 100 64 Q80 82 62 66 Q48 74 44 94Z" fill="${H}"/>`;
  const centerPart = `<path d="M44 94 Q34 34 100 28 Q166 34 156 94 Q152 72 136 64 Q116 76 100 60 Q84 76 64 64 Q48 72 44 94Z" fill="${H}"/>`;
  let back = '', front = '';
  const bow = (x, y, c = '#ff7eb3') => `<g transform="translate(${x},${y})"><path d="M0 0 L-13 -8 L-13 8Z M0 0 L13 -8 L13 8Z" fill="${c}"/><circle r="4.5" fill="${shade(c, -25)}"/></g>`;
  if (hs === '短髮') front = fringe + shine;
  if (hs === '長髮') { back = `<path d="M40 92 Q30 28 100 24 Q170 28 160 92 Q170 150 164 184 Q150 204 134 190 L136 126 L64 126 L66 190 Q50 204 36 184 Q30 150 40 92Z" fill="${H}"/>`; front = centerPart + shine; }
  if (hs === '包包頭') { back = `<circle cx="100" cy="28" r="20" fill="${H}"/><circle cx="94" cy="22" r="6" fill="#fff" opacity=".28"/>`; front = fringe + shine + bow(100, 46); }
  if (hs === '捲髮') {
    back = [[48, 66, 17], [68, 42, 19], [100, 34, 21], [132, 42, 19], [152, 66, 17], [40, 94, 14], [160, 94, 14], [44, 118, 11], [156, 118, 11]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${H}"/>`).join('');
    front = [[60, 64, 14], [80, 58, 14], [100, 56, 15], [120, 58, 14], [140, 64, 14]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${H}"/>`).join('') + shine;
  }
  if (hs === '雙馬尾') {
    back = `<path d="M54 74 Q6 96 18 168 Q40 150 58 108Z" fill="${H}"/><path d="M146 74 Q194 96 182 168 Q160 150 142 108Z" fill="${H}"/>`;
    front = fringe + shine + bow(52, 70) + bow(148, 70);
  }
  if (hs === '光頭') front = `<path d="M70 52 Q100 38 130 52" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".4" fill="none"/><path d="M100 44 q-9 -16 5 -18 q12 3 -1 14" stroke="${hb}" stroke-width="4.5" fill="none" stroke-linecap="round"/>`;

  /* --- 職業 --- */
  let cape = '', over = '', crown = '';
  if (roleId === 'leader') {
    cape = `<path d="M${x1 - 12} 134 Q100 116 ${x2 + 12} 134 L${x2 + 28} 228 Q100 244 ${x1 - 28} 228Z" fill="#d2394b"/><path d="M${x1 - 28} 228 Q100 244 ${x2 + 28} 228" stroke="#ffd35a" stroke-width="5" fill="none"/>`;
    crown = `<path d="M66 50 L72 20 L87 38 L100 12 L113 38 L128 20 L134 50Z" fill="#ffd35a" stroke="#e0a21a" stroke-width="2.5" stroke-linejoin="round"/><rect x="66" y="47" width="68" height="10" rx="5" fill="#ffc233" stroke="#e0a21a" stroke-width="2"/><circle cx="100" cy="30" r="4" fill="#e63946"/><circle cx="84" cy="44" r="3" fill="#4f8fe0"/><circle cx="116" cy="44" r="3" fill="#4f8fe0"/>`;
  }
  if (roleId === 'citizen') over = `<path d="M${x1 + 4} 132 L${x1 + 22} 126 L${x2 - 2} 192 L${x2 - 20} 198Z" fill="#4f8fe0"/><path d="M${x1 + 13} 129 L${x2 - 11} 195" stroke="#ffd35a" stroke-width="2.5"/><text x="${x2 - 28}" y="158" font-size="17">⭐</text>`;
  if (roleId === 'rep') over = `<path d="M${x1 + 4} 132 L${x1 + 22} 126 L${x2 - 2} 192 L${x2 - 20} 198Z" fill="#d64b5b"/><path d="M${x1 + 13} 129 L${x2 - 11} 195" stroke="#ffd35a" stroke-width="2.5"/><text x="${x2 - 30}" y="160" font-size="16">🗳️</text>`;
  if (roleId === 'judge') over = `<path d="M88 126 L100 160 L112 126Z" fill="#fff"/><path d="M92 128 l8 12 l8 -12" stroke="#d6d6e0" stroke-width="2" fill="none"/><circle cx="100" cy="172" r="3" fill="#ffd35a"/><circle cx="100" cy="186" r="3" fill="#ffd35a"/><text x="${x1 + 4}" y="190" font-size="15">⚖️</text>`;

  /* --- 商店裝備 --- */
  const h = it('hat'), g = it('glasses'), sk = it('skirt'), bg = it('bag'), ph = it('phone');
  let hat = '', glasses = '', skirt = '', bagBack = '', bagFront = '', phone = '';
  if (h) { const c = h.color, d = shade(c, -38);
    if (h.id === 'hat1') hat = `<path d="M50 70 Q50 16 100 16 Q150 16 150 70Z" fill="${c}"/><path d="M60 40 Q100 22 140 40" stroke="#fff" stroke-width="5" opacity=".28" fill="none" stroke-linecap="round"/><rect x="48" y="62" width="104" height="10" rx="5" fill="${d}"/><path d="M108 66 h52 q8 0 8 7 h-60Z" fill="${d}"/><circle cx="100" cy="18" r="4" fill="${d}"/>`;
    else if (h.id === 'hat2') hat = `<path d="M52 66 Q52 12 100 12 Q148 12 148 66Z" fill="${c}"/><rect x="48" y="54" width="104" height="20" rx="10" fill="${d}"/><path d="M62 58 v12 M78 58 v12 M94 58 v12 M110 58 v12 M126 58 v12 M142 58 v12" stroke="${c}" stroke-width="2.5"/><circle cx="100" cy="11" r="10" fill="#fff"/><circle cx="96" cy="8" r="3" fill="#eee"/>`;
    else hat = `<ellipse cx="110" cy="36" rx="52" ry="19" fill="${c}"/><ellipse cx="100" cy="50" rx="50" ry="8" fill="${d}"/><rect x="108" y="14" width="6" height="12" rx="3" fill="${d}"/><ellipse cx="94" cy="30" rx="22" ry="5" fill="#fff" opacity=".22"/>`; }
  if (g) { const c = g.color;
    if (g.id === 'gl1') glasses = `<g fill="rgba(255,255,255,.22)" stroke="${c}" stroke-width="3.2"><circle cx="76" cy="94" r="18"/><circle cx="124" cy="94" r="18"/></g><path d="M93 92 Q100 87 107 92 M58 91 L48 87 M142 91 L152 87" stroke="${c}" stroke-width="3" fill="none"/><path d="M66 84 Q72 80 78 82" stroke="#fff" stroke-width="3" opacity=".7" fill="none" stroke-linecap="round"/>`;
    else if (g.id === 'gl2') glasses = `<g fill="${c}" opacity=".92"><rect x="56" y="80" width="40" height="28" rx="13"/><rect x="104" y="80" width="40" height="28" rx="13"/><rect x="94" y="86" width="12" height="4"/></g><path d="M62 86 L74 86 M110 86 L122 86" stroke="#fff" stroke-width="3" opacity=".5" stroke-linecap="round"/>`;
    else glasses = [76, 124].map(cx => `<path transform="translate(${cx},96) scale(2.3)" d="M0 8 C-11 -1 -9 -10 0 -4 C9 -10 11 -1 0 8Z" fill="#ffb3cf" fill-opacity=".55" stroke="${c}" stroke-width="1.5"/>`).join('') + `<path d="M93 92 Q100 88 107 92" stroke="${c}" stroke-width="3" fill="none"/>`; }
  if (sk) { const c = sk.color, d = shade(c, -32), puffy = sk.id === 'sk2';
    skirt = (puffy ? `<path d="M${x1 + 4} 174 H${x2 - 4} Q${x2 + 36} 190 ${x2 + 22} 218 H${x1 - 22} Q${x1 - 36} 190 ${x1 + 4} 174Z" fill="${c}"/><path d="M${x1 - 22} 218 q${(bw + 44) / 8} 9 ${(bw + 44) / 4} 0 t${(bw + 44) / 4} 0 t${(bw + 44) / 4} 0 t${(bw + 44) / 4} 0" fill="${d}"/><circle cx="${x1 + 4}" cy="200" r="2.5" fill="#fff"/><circle cx="${x2 - 4}" cy="204" r="2.5" fill="#fff"/><circle cx="100" cy="206" r="2.5" fill="#fff"/>`
      : `<path d="M${x1 + 4} 174 H${x2 - 4} L${x2 + 16} 214 H${x1 - 16}Z" fill="${c}"/>` + [-.3, -.1, .1, .3].map(k => `<path d="M${100 + bw * k} 182 L${100 + bw * k * 1.6} 214" stroke="${d}" stroke-width="1.8"/>`).join(''))
      + `<rect x="${x1 + 2}" y="168" width="${bw - 4}" height="10" rx="5" fill="${d}"/>`; }
  if (bg) { const c = bg.color, d = shade(c, -36);
    if (bg.id === 'bg1') { bagBack = `<rect x="${x1 - 10}" y="130" width="${bw + 20}" height="64" rx="20" fill="${c}"/><rect x="${x1 - 10}" y="130" width="${bw + 20}" height="14" rx="7" fill="${d}" opacity=".5"/>`; bagFront = `<path d="M${x1 + 8} 128 q-3 30 4 58 M${x2 - 8} 128 q3 30 -4 58" stroke="${d}" stroke-width="6" stroke-linecap="round" fill="none"/>`; }
    else bagFront = `<path d="M${x1 + 6} 128 L${x2 - 2} 192" stroke="${d}" stroke-width="6" stroke-linecap="round"/><rect x="${x2 - 30}" y="172" width="38" height="30" rx="9" fill="${c}"/><path d="M${x2 - 30} 180 H${x2 + 8}" stroke="${d}" stroke-width="3"/><circle cx="${x2 - 11}" cy="184" r="3.5" fill="#ffd35a"/>`; }
  if (ph) phone = `<g transform="rotate(-10 ${x2 + 10} 184)"><rect x="${x2 + 2}" y="158" width="18" height="30" rx="5" fill="${ph.color}"/><rect x="${x2 + 4.5}" y="162" width="13" height="21" rx="2.5" fill="#9ad8ff"/><circle cx="${x2 + 11}" cy="185.5" r="1.5" fill="#666"/></g><circle cx="${x2 + 8}" cy="188" r="9" fill="url(#${id}s)"/>`;

  /* --- 臉 --- */
  const eyeAt = (cx, f) => `<ellipse cx="${cx}" cy="95" rx="13" ry="16" fill="#fff"/><ellipse cx="${cx}" cy="97" rx="10.5" ry="14" fill="url(#${id}e)"/><ellipse cx="${cx}" cy="98" rx="5.4" ry="7.8" fill="#1d1620"/><circle cx="${cx - 3.8}" cy="91" r="4.4" fill="#fff"/><circle cx="${cx + 3.6}" cy="102" r="2.1" fill="#fff" opacity=".9"/><path d="M${cx - 14} 91 Q${cx} 77 ${cx + 14} 91" stroke="#2a1c26" stroke-width="3.4" fill="none" stroke-linecap="round"/><path d="M${cx + f * 12.5} 88 l${f * 6} -4" stroke="#2a1c26" stroke-width="2.6" stroke-linecap="round"/>`;
  const brow = cx => `<path d="M${cx - 10} 76 Q${cx} 70 ${cx + 10} 76" stroke="${hD}" stroke-width="3" fill="none" stroke-linecap="round"/>`;
  const wr = old ? `<path d="M84 62 q16 -5 32 0 M60 100 l-7 -2 M60 106 l-7 2 M140 100 l7 -2 M140 106 l7 2" stroke="${skinD}" stroke-width="1.8" fill="none" stroke-linecap="round" opacity=".7"/>` : mid ? `<path d="M80 114 q-5 5 -1 11 M120 114 q5 5 1 11" stroke="${skinD}" stroke-width="1.8" fill="none" stroke-linecap="round" opacity=".7"/>` : '';

  return `<svg viewBox="0 0 200 260" width="${size}" height="${size * 1.3}" role="img" aria-label="頭像">${defs}
  ${cape}${back}${bagBack}
  <rect x="${100 - bw * .36}" y="196" width="${bw * .3}" height="36" rx="12" fill="#4f5f8f"/><rect x="${100 + bw * .06}" y="196" width="${bw * .3}" height="36" rx="12" fill="#4f5f8f"/>
  <ellipse cx="${100 - bw * .21}" cy="236" rx="${bw * .21}" ry="10" fill="#b84a63"/><ellipse cx="${100 + bw * .21}" cy="236" rx="${bw * .21}" ry="10" fill="#b84a63"/>
  <ellipse cx="${100 - bw * .26}" cy="232" rx="6" ry="3" fill="#fff" opacity=".4"/><ellipse cx="${100 + bw * .16}" cy="232" rx="6" ry="3" fill="#fff" opacity=".4"/>
  <rect x="90" y="116" width="20" height="18" rx="7" fill="${skinD}"/>
  <rect x="${x1}" y="126" width="${bw}" height="76" rx="28" fill="url(#${id}t)"/>
  <ellipse cx="${x1 + bw * .3}" cy="146" rx="${bw * .14}" ry="12" fill="#fff" opacity=".16"/>
  ${roleId === 'judge' ? '' : `<path d="M86 126 Q100 144 114 126 Q100 132 86 126Z" fill="#fff" opacity=".92"/>`}
  ${skirt}${over}${bagFront}
  <rect x="${x1 - 14}" y="136" width="21" height="48" rx="10.5" fill="url(#${id}t)" transform="rotate(10 ${x1 - 3} 140)"/><rect x="${x2 - 7}" y="136" width="21" height="48" rx="10.5" fill="url(#${id}t)" transform="rotate(-10 ${x2 + 3} 140)"/>
  <circle cx="${x1 - 9}" cy="188" r="9.5" fill="url(#${id}s)"/>${ph ? '' : `<circle cx="${x2 + 9}" cy="188" r="9.5" fill="url(#${id}s)"/>`}${phone}
  <circle cx="49" cy="96" r="9" fill="${skin}"/><circle cx="151" cy="96" r="9" fill="${skin}"/><circle cx="49" cy="97" r="4.5" fill="${skinD}" opacity=".28"/><circle cx="151" cy="97" r="4.5" fill="${skinD}" opacity=".28"/>
  <ellipse cx="100" cy="88" rx="53" ry="48" fill="url(#${id}s)"/>
  <ellipse cx="62" cy="113" rx="11" ry="6.5" fill="#ff8fa3" opacity=".5"/><ellipse cx="138" cy="113" rx="11" ry="6.5" fill="#ff8fa3" opacity=".5"/>
  ${wr}${eyeAt(76, -1)}${eyeAt(124, 1)}
  <path d="M97 109 Q100 112 103 109" stroke="${skinD}" stroke-width="2.2" fill="none" stroke-linecap="round"/>
  <path d="M90 117 Q100 129 110 117 Q100 121 90 117Z" fill="#c4505a"/><ellipse cx="100" cy="123.5" rx="5" ry="2.6" fill="#ff8a98"/>
  ${front}${brow(76)}${brow(124)}${glasses}${hat}${roleId === 'leader' && !hat ? crown : ''}
  </svg>`;
}

/* ============ 所長吉祥物 ============ */
function mascot(kind, size = 100, attrs = '') {
  const id = 'm' + (++_uid), K = '#2b1d2e';
  const eyes = (y = 58, dx = 17, r = 8) => [-dx, dx].map(d => `<ellipse cx="${60 + d}" cy="${y}" rx="${r}" ry="${r * 1.2}" fill="${K}"/><circle cx="${60 + d - r * .3}" cy="${y - r * .45}" r="${r * .42}" fill="#fff"/><circle cx="${60 + d + r * .33}" cy="${y + r * .4}" r="${r * .2}" fill="#fff"/>`).join('');
  const cheeks = (y = 72, dx = 27, c = '#ff8fa3') => [-dx, dx].map(d => `<ellipse cx="${60 + d}" cy="${y}" rx="7" ry="4.5" fill="${c}" opacity=".55"/>`).join('');
  const smile = (y = 72, w = 7) => `<path d="M${60 - w} ${y} Q60 ${y + 9} ${60 + w} ${y}" stroke="${K}" stroke-width="2.6" fill="none" stroke-linecap="round"/>`;
  const lg = (a, b, n = 'a') => `<linearGradient id="${id}${n}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;
  let d = '';
  if (kind === 'c1') { /* 貓頭鷹 */
    d = `<defs>${lg('#c48a55', '#8a5a32')}${lg('#fff3d6', '#f0d9a8', 'b')}</defs>
    <path d="M26 40 L22 12 L48 28Z M94 40 L98 12 L72 28Z" fill="#8a5a32"/>
    <ellipse cx="60" cy="68" rx="44" ry="44" fill="url(#${id}a)"/><ellipse cx="60" cy="86" rx="28" ry="24" fill="url(#${id}b)"/>
    <path d="M44 80 q5 5 10 0 M56 90 q5 5 10 0 M66 80 q5 5 10 0" stroke="#d9b87a" stroke-width="2.5" fill="none" stroke-linecap="round"/>
    <ellipse cx="42" cy="56" rx="19" ry="20" fill="#fff6e3"/><ellipse cx="78" cy="56" rx="19" ry="20" fill="#fff6e3"/>${eyes(57, 18, 9)}
    <path d="M54 68 L66 68 L60 80Z" fill="#ffab3d"/>${cheeks(70, 33)}
    <path d="M16 64 Q8 90 24 100 Q26 80 28 66Z M104 64 Q112 90 96 100 Q94 80 92 66Z" fill="#7a4d28"/>
    <ellipse cx="46" cy="112" rx="10" ry="5" fill="#ffab3d"/><ellipse cx="74" cy="112" rx="10" ry="5" fill="#ffab3d"/>`;
  } else if (kind === 'c2') { /* 烏龜 */
    d = `<defs>${lg('#7bc47f', '#3f9a5a')}${lg('#c9f0a8', '#8fd07a', 'b')}</defs>
    <ellipse cx="60" cy="82" rx="48" ry="34" fill="url(#${id}a)"/><path d="M36 82 l12 -16 h24 l12 16 l-12 16 h-24Z" fill="none" stroke="#2f7a46" stroke-width="3"/><path d="M48 66 l-8 -12 M72 66 l8 -12 M48 98 l-8 12 M72 98 l8 12" stroke="#2f7a46" stroke-width="3"/>
    <ellipse cx="22" cy="104" rx="11" ry="8" fill="url(#${id}b)"/><ellipse cx="98" cy="104" rx="11" ry="8" fill="url(#${id}b)"/>
    <circle cx="60" cy="56" r="32" fill="url(#${id}b)"/>${eyes(58, 15, 7.5)}${cheeks(70, 24)}${smile(70, 7)}
    <path d="M60 14 L96 28 L60 42 L24 28Z" fill="#2b2e55"/><path d="M42 36 v10 q18 8 36 0 v-10 L60 42Z" fill="#3d4177"/><path d="M96 28 v16" stroke="#ffd35a" stroke-width="3"/><circle cx="96" cy="46" r="4" fill="#ffd35a"/>`;
  } else if (kind === 'c3') { /* 機器人 */
    d = `<defs>${lg('#e6f3ff', '#a9d0f5')}${lg('#2a3f73', '#1a2a52', 'b')}</defs>
    <path d="M60 28 V14" stroke="#7a8fb0" stroke-width="4"/><circle cx="60" cy="11" r="7" fill="#ffe066"/><circle cx="58" cy="9" r="2.5" fill="#fff"/>
    <rect x="38" y="92" width="44" height="22" rx="10" fill="#9cc6f5"/><path d="M60 108 c-8 -6 -3 -12 0 -7 c3 -5 8 1 0 7Z" fill="#ff7eb3"/>
    <circle cx="19" cy="58" r="8" fill="#9ab4d4"/><circle cx="101" cy="58" r="8" fill="#9ab4d4"/>
    <rect x="20" y="26" width="80" height="68" rx="26" fill="url(#${id}a)" stroke="#8fb4de" stroke-width="2"/>
    <rect x="30" y="37" width="60" height="44" rx="18" fill="url(#${id}b)"/>
    <ellipse cx="46" cy="56" rx="7.5" ry="10" fill="#66f2ff"/><ellipse cx="74" cy="56" rx="7.5" ry="10" fill="#66f2ff"/><circle cx="43.5" cy="52" r="3" fill="#fff"/><circle cx="71.5" cy="52" r="3" fill="#fff"/>
    <path d="M52 70 Q60 77 68 70" stroke="#66f2ff" stroke-width="3" fill="none" stroke-linecap="round"/><ellipse cx="38" cy="68" rx="5" ry="3" fill="#ff8fa3" opacity=".6"/><ellipse cx="82" cy="68" rx="5" ry="3" fill="#ff8fa3" opacity=".6"/>`;
  } else if (kind === 'c4') { /* 飯糰 */
    d = `<defs>${lg('#ffffff', '#e8ecf2')}</defs>
    <path d="M60 12 Q76 12 86 34 L106 84 Q112 104 90 104 H30 Q8 104 14 84 L34 34 Q44 12 60 12Z" fill="url(#${id}a)" stroke="#d3d9e3" stroke-width="2.5"/>
    <path d="M32 80 H88 L94 104 H26Z" fill="#2d3b3b"/><path d="M40 86 H80" stroke="#4a5f5f" stroke-width="2" opacity=".6"/>
    <ellipse cx="46" cy="40" rx="6" ry="3" fill="#fff" opacity=".9"/>${eyes(56, 16, 7.5)}${cheeks(68, 26)}${smile(67, 6)}
    <circle cx="42" cy="22" r="1.8" fill="#aaa"/><circle cx="78" cy="26" r="1.8" fill="#aaa"/><circle cx="60" cy="30" r="1.8" fill="#aaa"/>`;
  } else if (kind === 'c5') { /* 彩虹雲 */
    d = `<path d="M12 74 A48 48 0 0 1 108 74" stroke="#ff6b6b" stroke-width="8" fill="none"/><path d="M20 74 A40 40 0 0 1 100 74" stroke="#ffc94d" stroke-width="8" fill="none"/><path d="M28 74 A32 32 0 0 1 92 74" stroke="#5cc8ff" stroke-width="8" fill="none"/><path d="M36 74 A24 24 0 0 1 84 74" stroke="#b58cff" stroke-width="8" fill="none"/>
    <g fill="#fff" stroke="#dbe8f7" stroke-width="2"><circle cx="34" cy="84" r="22"/><circle cx="60" cy="72" r="28"/><circle cx="88" cy="84" r="22"/><rect x="34" y="84" width="54" height="22" rx="2" stroke="none"/></g>
    <g fill="#fff"><circle cx="34" cy="84" r="21"/><circle cx="60" cy="72" r="27"/><circle cx="88" cy="84" r="21"/><rect x="34" y="82" width="54" height="23"/></g>
    ${eyes(80, 16, 7.5)}${cheeks(92, 26)}${smile(90, 7)}<path d="M92 30 l3 7 7 3 -7 3 -3 7 -3 -7 -7 -3 7 -3Z" fill="#ffd35a"/>`;
  } else if (kind === 'c6') { /* 櫻花 */
    d = `<defs><radialGradient id="${id}a" cx=".5" cy=".2" r=".9"><stop offset="0" stop-color="#ffe3ee"/><stop offset="1" stop-color="#ff9fc1"/></radialGradient></defs>
    <ellipse cx="38" cy="110" rx="14" ry="6" fill="#6cc27a" transform="rotate(-20 38 110)"/><ellipse cx="82" cy="110" rx="14" ry="6" fill="#6cc27a" transform="rotate(20 82 110)"/>
    ${[0, 72, 144, 216, 288].map(a => `<path d="M60 62 C36 40 44 10 60 14 C76 10 84 40 60 62Z" fill="url(#${id}a)" stroke="#ff8fb5" stroke-width="2" transform="rotate(${a} 60 62)"/>`).join('')}
    <circle cx="60" cy="62" r="29" fill="#fff0f5"/>${eyes(60, 13, 6.5)}${cheeks(71, 21)}${smile(71, 6)}`;
  } else if (kind === 'c7') { /* 小鬧鐘 */
    d = `<defs>${lg('#9be8dd', '#3fb8aa')}</defs>
    <path d="M60 8 v12" stroke="#e0a21a" stroke-width="4" stroke-linecap="round"/><circle cx="60" cy="8" r="4" fill="#ffd35a"/>
    <circle cx="26" cy="26" r="15" fill="#ffd35a" stroke="#e0a21a" stroke-width="3"/><circle cx="94" cy="26" r="15" fill="#ffd35a" stroke="#e0a21a" stroke-width="3"/>
    <ellipse cx="36" cy="113" rx="10" ry="5" fill="#2f8f84"/><ellipse cx="84" cy="113" rx="10" ry="5" fill="#2f8f84"/>
    <circle cx="60" cy="68" r="44" fill="url(#${id}a)" stroke="#2f8f84" stroke-width="3"/><circle cx="60" cy="68" r="35" fill="#f2fffd"/>
    <circle cx="60" cy="38" r="2.4" fill="#2f8f84"/><circle cx="90" cy="68" r="2.4" fill="#2f8f84"/><circle cx="30" cy="68" r="2.4" fill="#2f8f84"/>
    ${eyes(62, 13, 6.5)}${cheeks(74, 22)}${smile(75, 6)}
    <path d="M97 14 l3 7 7 3 -7 3 -3 7 -3 -7 -7 -3 7 -3Z" fill="#ffd35a"/>`;
  } else { /* 狐狸老闆 */
    d = `<defs>${lg('#f7a04a', '#e57a26')}</defs>
    <path d="M18 56 L24 12 L52 36Z M102 56 L96 12 L68 36Z" fill="#e57a26"/><path d="M26 44 L28 22 L42 36Z M94 44 L92 22 L78 36Z" fill="#ffd9b0"/>
    <ellipse cx="60" cy="68" rx="46" ry="38" fill="url(#${id}a)"/>
    <ellipse cx="38" cy="82" rx="26" ry="20" fill="#fff6e8"/><ellipse cx="82" cy="82" rx="26" ry="20" fill="#fff6e8"/>
    ${eyes(60, 18, 7.5)}<ellipse cx="60" cy="74" rx="6" ry="4.5" fill="${K}"/><circle cx="58.5" cy="72.5" r="1.5" fill="#fff"/>${smile(80, 8)}${cheeks(76, 36)}
    <path d="M60 106 l-9 8 h18Z" fill="#d2394b"/><circle cx="60" cy="108" r="4" fill="#ff6a7f"/>
    <path d="M96 20 l3 7 7 3 -7 3 -3 7 -3 -7 -7 -3 7 -3Z" fill="#ffd35a"/>`;
  }
  return `<svg ${attrs} width="${size}" height="${size}" viewBox="0 0 120 120" role="img" aria-hidden="true">${d}</svg>`;
}

/* ============ 城堡與星光 ============ */
function castle(x, y, s = 1) {
  const cone = (cx, top, w, c) => `<path d="M${cx - w} ${top + 30} L${cx} ${top - 6} L${cx + w} ${top + 30}Z" fill="${c}" stroke="${shade(c, -35)}" stroke-width="2" stroke-linejoin="round"/>`;
  const win = (cx, cy) => `<ellipse cx="${cx}" cy="${cy}" rx="4.5" ry="7" fill="#ffe27a" stroke="#d9a62b" stroke-width="1.5"/>`;
  return `<g transform="translate(${x},${y}) scale(${s})"><ellipse cx="0" cy="6" rx="82" ry="10" fill="#000" opacity=".16"/>
  <rect x="-70" y="-62" width="30" height="66" fill="#f6ecff" stroke="#cdb8e8" stroke-width="2"/>${cone(-55, -96, 24, '#8a63d2')}${win(-55, -34)}
  <rect x="40" y="-62" width="30" height="66" fill="#f6ecff" stroke="#cdb8e8" stroke-width="2"/>${cone(55, -96, 24, '#8a63d2')}${win(55, -34)}
  <rect x="-40" y="-52" width="80" height="56" fill="#fff6e6" stroke="#e3cfa6" stroke-width="2"/>
  <path d="M-40 -52 h10 v-8 h10 v8 h10 v-8 h10 v8 h10 v-8 h10 v8 h10 v-8 h10 v8" fill="#fff6e6" stroke="#e3cfa6" stroke-width="2"/>
  <rect x="-16" y="-124" width="32" height="76" fill="#fffaf0" stroke="#e3cfa6" stroke-width="2"/>${cone(0, -158, 24, '#4f8fe0')}
  <path d="M0 -164 V-186" stroke="#7a5a2a" stroke-width="2.5"/><path d="M0 -186 L20 -180 L0 -174Z" fill="#ff5d7a"/>
  ${win(0, -96)}${win(-26, -24)}${win(26, -24)}
  <path d="M-13 4 V-18 Q0 -36 13 -18 V4Z" fill="#7b5ea7" stroke="#5a4180" stroke-width="2"/><circle cx="7" cy="-8" r="1.8" fill="#ffd35a"/></g>`;
}
function sparkle(x, y, s = 1, delay = 0, c = '#fff6b0') {
  return `<g transform="translate(${x},${y}) scale(${s})"><path class="tw" style="animation-delay:${delay}s" d="M0 -10 Q1.5 -1.5 10 0 Q1.5 1.5 0 10 Q-1.5 1.5 -10 0 Q-1.5 -1.5 0 -10Z" fill="${c}"/></g>`;
}
function heroSVG() {
  const R = rng(7), flowers = [];
  const fc = ['#ff8fb1', '#ffd35a', '#c9a6ff', '#ffffff', '#ff9a6b', '#8fd0ff'];
  for (let i = 0; i < 70; i++) {
    const side = i % 2 ? 1 : -1, x = 330 + side * (70 + R() * 270), y = 272 + R() * 62 + Math.abs(x - 330) * -.05;
    if (x < 8 || x > 652 || y > 338) continue;
    flowers.push(`<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${(1.6 + R() * 2.2).toFixed(1)}" fill="${fc[i % fc.length]}"/>`);
  }
  const bows = ['#f28b8b', '#f6b27a', '#f7e37c', '#9bd88e', '#7cc5ee', '#8f9bea', '#c39be0'];
  const rainbow = bows.map((c, i) => `<path d="M${330 - (258 - i * 11)} 300 A${258 - i * 11} ${258 - i * 11} 0 0 1 ${330 + (258 - i * 11)} 300" fill="none" stroke="${c}" stroke-width="12" opacity=".72"/>`).join('');
  const stone = '#f1eaf6', line = '#b7a5c8';
  const cone = (cx, top, w, h, c) => `<path d="M${cx - w} ${top + h} L${cx} ${top} L${cx + w} ${top + h}Z" fill="${c}" stroke="#5e467f" stroke-width="1.6" stroke-linejoin="round"/><path d="M${cx - w * .35} ${top + h} L${cx} ${top + 3} L${cx + w * .3} ${top + h}Z" fill="#fff" opacity=".18"/>`;
  const flag = (x, y, c = '#ffd35a') => `<path d="M${x} ${y} v-24" stroke="#7a5a2a" stroke-width="1.6"/><path d="M${x} ${y - 24} q10 -3 18 2 q-8 4 -18 4Z" fill="${c}" stroke="#d09a1c" stroke-width="1"/>`;
  const tower = (cx, top, w, h, roof, rh) => `<rect x="${cx - w}" y="${top}" width="${w * 2}" height="${h}" fill="${stone}" stroke="${line}" stroke-width="1.6"/>
    <path d="M${cx - w - 3} ${top} h${w * 2 + 6} v5 h-${w * 2 + 6}Z" fill="#e2d5ee" stroke="${line}" stroke-width="1.2"/>
    ${cone(cx, top - rh, w + 7, rh, roof)}${flag(cx, top - rh + 2)}
    <ellipse cx="${cx}" cy="${top + h * .35}" rx="${w * .22}" ry="${w * .4}" fill="#ffd978" stroke="#c9922e" stroke-width="1.2"/>`;
  const vines = [[250, 262], [256, 250], [262, 240], [398, 258], [404, 246], [392, 236], [300, 270], [362, 272], [330, 214]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${5 + i % 3 * 1.5}" fill="${i % 2 ? '#7fc06f' : '#5fae60'}" opacity=".95"/><circle cx="${x + 3}" cy="${y - 2}" r="1.8" fill="#ff8fb1"/>`).join('');
  return `<svg viewBox="0 0 660 342" class="hero-art" role="img" aria-label="幸福哲學國城堡與彩虹">
  <defs>
    <linearGradient id="hs" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#86c3ee"/><stop offset=".7" stop-color="#cfe9fa"/><stop offset="1" stop-color="#eaf6ff"/></linearGradient>
    <linearGradient id="hg1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9ad37a"/><stop offset="1" stop-color="#5fae5a"/></linearGradient>
    <linearGradient id="hg2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7cc46c"/><stop offset="1" stop-color="#4f9e52"/></linearGradient>
    <filter id="wc" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".035" numOctaves="2" seed="4" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="4"/><feGaussianBlur stdDeviation=".35"/></filter>
    <filter id="soft"><feGaussianBlur stdDeviation="1.6"/></filter>
    <clipPath id="hc"><rect width="660" height="342" rx="26"/></clipPath>
  </defs>
  <g clip-path="url(#hc)">
  <rect width="660" height="342" fill="url(#hs)"/>
  <g fill="#fff" opacity=".28"><path d="M60 0 L150 0 L330 330 L230 330Z"/><path d="M190 0 L240 0 L400 330 L350 330Z" opacity=".7"/><path d="M0 40 L40 0 L190 300 L110 300Z" opacity=".5"/></g>
  <g filter="url(#soft)" fill="#fff" opacity=".95"><ellipse cx="108" cy="78" rx="52" ry="17"/><ellipse cx="136" cy="62" rx="32" ry="17"/><ellipse cx="82" cy="70" rx="28" ry="14"/><ellipse cx="545" cy="92" rx="56" ry="17"/><ellipse cx="575" cy="76" rx="32" ry="16"/><ellipse cx="38" cy="190" rx="40" ry="26"/><ellipse cx="624" cy="196" rx="36" ry="30"/></g>
  <g filter="url(#wc)">${rainbow}</g>
  <g filter="url(#wc)">
    <path d="M-20 300 Q90 244 230 286 L230 345 L-20 345Z" fill="url(#hg1)"/>
    <path d="M680 296 Q570 246 430 284 L430 345 L680 345Z" fill="url(#hg1)"/>
    <path d="M-20 320 Q160 276 330 308 Q500 276 680 320 V345 H-20Z" fill="url(#hg2)"/>
  </g>
  <g filter="url(#wc)">
    <ellipse cx="300" cy="276" rx="150" ry="8" fill="#000" opacity=".1"/>
    ${tower(248, 200, 16, 82, '#8a63d2', 42)}${tower(412, 198, 16, 84, '#8a63d2', 42)}
    ${tower(288, 166, 13, 116, '#7a55c4', 40)}${tower(372, 170, 13, 112, '#7a55c4', 40)}
    <rect x="296" y="130" width="68" height="150" fill="${stone}" stroke="${line}" stroke-width="1.6"/>
    ${tower(330, 108, 22, 38, '#8a63d2', 62)}
    <rect x="268" y="236" width="124" height="46" fill="#f7f0fa" stroke="${line}" stroke-width="1.6"/>
    <path d="M268 236 h10 v-7 h10 v7 h10 v-7 h10 v7 h10 v-7 h10 v7 h10 v-7 h10 v7 h10 v-7 h10 v7 h10 v-7 h4" fill="#f7f0fa" stroke="${line}" stroke-width="1.4"/>
    ${[290, 370].map(x => `<ellipse cx="${x}" cy="256" rx="5" ry="9" fill="#ffd978" stroke="#c9922e" stroke-width="1.2"/>`).join('')}
    <ellipse cx="330" cy="168" rx="6" ry="11" fill="#ffd978" stroke="#c9922e" stroke-width="1.2"/><ellipse cx="330" cy="212" rx="6" ry="11" fill="#ffd978" stroke="#c9922e" stroke-width="1.2"/>
    <path d="M314 282 V260 Q330 236 346 260 V282Z" fill="#9a6a3c" stroke="#5e3f1f" stroke-width="1.8"/><path d="M330 242 V282 M318 262 h24" stroke="#5e3f1f" stroke-width="1.2"/>
    ${vines}
    <path d="M318 284 Q326 300 290 345 L370 345 Q334 300 342 284Z" fill="#efe0b8" stroke="#d9c58f" stroke-width="1.2"/>
  </g>
  <g filter="url(#wc)">${flowers.join('')}</g>
  <g>${sparkle(120, 118, 1.5, 0, '#ffe58a')}${sparkle(520, 140, 1.3, 1, '#ffe58a')}${sparkle(215, 52, 1, .6, '#ffe58a')}${sparkle(470, 64, 1.5, 1.6, '#ffe58a')}${sparkle(570, 230, 1, 2.2, '#ffe58a')}${sparkle(95, 236, 1.1, .9, '#ffe58a')}</g>
  </g></svg>`;
}
