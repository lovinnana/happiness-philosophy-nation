/* 幸福哲學國 ─ 可自由搭配的水彩風國民（性別／年紀／身形／膚色／髮型髮色／上衣／下身） */
const CK = {
  skins: ['#fde3cf', '#f6cfa8', '#e8b88a', '#c98f62', '#9a6238', '#6b4228'],
  skinN: ['白皙', '淺膚', '蜜色', '小麥', '深棕', '黝黑'],
  hairs: ['#2a1f1a', '#5a3a28', '#8a5a35', '#c99a4a', '#e6c36a', '#b5452f', '#6a4fb0', '#3f5fa8', '#9a9aa4', '#f1f1f4'],
  eyes: ['#5a3a22', '#2f6fd1', '#2e9e6b', '#7a4fc4', '#2b2b2b'],
  tops: ['#e86f7a', '#f08a4b', '#f2c14e', '#7bb872', '#5fb3a8', '#5b8fd4', '#8c7ad0', '#c9a0dc', '#f4efe6', '#4a4f5c'],
  bots: ['#3e4a63', '#4a4a4f', '#8a6a4a', '#b8a07a', '#6f9a5f', '#c9566b', '#9a86c8', '#f2ead8'],
  hs: ['短髮', '鮑伯', '長直髮', '長捲髮', '包包頭', '雙馬尾', '捲短髮', '光頭'],
  top: ['T恤', '襯衫', '毛衣', '開襟外套', '連帽衫', '洋裝'],
  bot: ['長褲', '短褲', '短裙', '長裙'],
  gen: ['女生', '男生', '非二元']
};
function randomLook() {
  const r = n => Math.floor(Math.random() * n);
  return { skin: r(6), hs: r(8), hc: r(10), eye: r(5), top: r(6), tc: r(10), bot: r(4), bc: r(8) };
}

(function () {
  const st = document.createElement('style');
  st.textContent = `
.creator .preview{position:sticky;top:70px;align-self:start}
.ltabs{display:flex;gap:8px;margin:2px 0 12px}
.ltabs .opt{flex:1}
.lsec{margin-bottom:10px}
.lsec>label{display:block;font-weight:800;color:#5a4318;margin-bottom:4px}
.lsw{display:flex;flex-wrap:wrap;gap:6px}
.lsw .sw{width:30px;height:30px;border-radius:50%;border:3px solid #fff;box-shadow:0 0 0 1px #cdb98a}
.lsw .sw.on{box-shadow:0 0 0 3px #ff9a3c}
`;
  document.head.appendChild(st);
})();

function avLook(p, roleId, size) {
  const L = p.look, id = 'k' + (++_uid);
  const g = p.gender === 1 ? 1 : p.gender === 0 ? 0 : 2, age = p.age | 0, b = p.body | 0;
  const skin = CK.skins[L.skin], skinD = shade(skin, -45), skinL = shade(skin, 12);
  const hc = CK.hairs[L.hc], hcL = shade(hc, 45);
  const tc = CK.tops[L.tc], bc = CK.bots[L.bc], eye = CK.eyes[L.eye];
  const O = (c, w = 1.6) => `fill="${c}" stroke="${shade(c, -85)}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
  const SK = `fill="${skin}" stroke="${skinD}" stroke-width="1.5" stroke-linejoin="round"`;
  const mir = s => `<g transform="translate(200 0) scale(-1 1)">${s}</g>`;
  const sw = [24, 28, 33, 39][b] + (g === 1 ? 3 : 0) - (g === 0 ? 1 : 0);
  const ww = sw - (g === 0 ? 6 : 3), hw = [22, 26, 31, 37][b] + (g === 0 ? 3 : 0);
  const T = L.top, dress = T === 5, B = L.bot;
  const hem = [150, 158, 160, 162, 160, 150][T];
  const long = T !== 0 && T !== 5;
  const lwb = 16 + b * 2, lc = 100 - 4 - lwb / 2;
  const s = [0.88, 1, 1, 0.95][age], hs = age === 0 ? 1.12 : 1;
  const bodyT = `translate(100 250) scale(${s}) translate(-100 -250)`, headT = `translate(100 90) scale(${hs}) translate(-100 -90)`;
  const hp = (x, y) => [100 + (x - 100) * hs * s, 250 - (250 - (90 - (90 - y) * hs)) * s]; // 頭部座標 → 畫面座標
  const sneaker = !dress && (B === 0 || B === 1);

  /* ---- 後髮 ---- */
  let back = '', front = '';
  const H = L.hs;
  if (H === 1) back = `<path d="M70 48 Q60 92 76 94 L84 60Z" ${O(hc)}/><path d="M130 48 Q140 92 124 94 L116 60Z" ${O(hc)}/>`;
  if (H === 2) back = `<path d="M66 50 Q56 120 72 142 Q100 150 128 142 Q144 120 134 50 Q100 8 66 50Z" ${O(hc)}/>`;
  if (H === 3) back = [[62, 96], [58, 122], [68, 146], [138, 96], [142, 122], [132, 146], [100, 148], [84, 150], [116, 150]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="11" ${O(hc)}/>`).join('') + `<path d="M64 48 Q52 110 66 144 Q100 156 134 144 Q148 110 136 48 Q100 8 64 48Z" fill="${hc}"/>`;
  if (H === 4) back = `<circle cx="100" cy="13" r="13" ${O(hc)}/>`;
  if (H === 5) back = `<path d="M72 38 Q38 50 44 104 Q50 124 60 114 Q56 80 78 56Z" ${O(hc)}/><path d="M128 38 Q162 50 156 104 Q150 124 140 114 Q144 80 122 56Z" ${O(hc)}/>`;
  if (H === 6) back = [[66, 56], [134, 56]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="10" ${O(hc)}/>`).join('');
  /* ---- 前髮 ---- */
  const fringes = { 0: 'M71 58 Q64 16 100 14 Q136 16 129 58 Q126 42 116 38 Q108 46 96 40 Q80 40 71 58Z', 5: 'M71 58 Q64 16 100 14 Q136 16 129 58 Q126 42 116 38 Q108 46 96 40 Q80 40 71 58Z',
    1: 'M70 60 Q62 14 100 13 Q138 14 130 60 Q126 40 100 38 Q74 40 70 60Z',
    2: 'M69 62 Q62 14 100 13 Q138 14 131 62 Q124 38 102 30 Q80 38 69 62Z', 3: 'M69 62 Q62 14 100 13 Q138 14 131 62 Q124 38 102 30 Q80 38 69 62Z', 4: 'M69 62 Q62 14 100 13 Q138 14 131 62 Q124 38 102 30 Q80 38 69 62Z',
    6: 'M72 50 Q70 24 100 22 Q130 24 128 50 Q118 34 100 34 Q82 34 72 50Z' };
  if (H !== 7) {
    front = `<path d="${fringes[H]}" ${O(hc)}/>`;
    if (H === 6) front += [[80, 30], [92, 24], [108, 24], [120, 30], [72, 44], [128, 44]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="10" ${O(hc)}/>`).join('');
    if (H === 5) front += `<circle cx="72" cy="42" r="4.5" fill="#ff8fb0" stroke="#b5476a" stroke-width="1.2"/><circle cx="128" cy="42" r="4.5" fill="#ff8fb0" stroke="#b5476a" stroke-width="1.2"/>`;
    front += `<path d="M80 24 Q100 16 120 24" stroke="${hcL}" stroke-width="3" fill="none" stroke-linecap="round" opacity=".6"/>`;
  } else front = `<path d="M84 26 Q100 18 116 26" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round" opacity=".35"/>`;

  /* ---- 臉 ---- */
  const ey = (x) => { const rx = age === 0 ? 4.8 : 4.2, ry = age === 0 ? 6 : 5.2; return `<ellipse cx="${x}" cy="57" rx="${rx}" ry="${ry}" fill="${eye}" stroke="#3a2c24" stroke-width="1.4"/><ellipse cx="${x}" cy="58" rx="${rx * .55}" ry="${ry * .6}" fill="#241a14"/><circle cx="${x - 1.4}" cy="${55}" r="1.6" fill="#fff"/>`; };
  const brow = (x, dir) => `<path d="M${x - 6} ${47 + dir} Q${x} ${44 - dir} ${x + 6} ${47}" stroke="${age === 3 ? '#9a9aa4' : shade(hc, -30)}" stroke-width="2.2" fill="none" stroke-linecap="round"/>`;
  let wr = '';
  if (age === 3) wr = `<path d="M78 48 q-4 2 -3 6 M122 48 q4 2 3 6 M82 38 q18 -4 36 0 M80 66 q-3 4 -2 8 M120 66 q3 4 2 8" stroke="${skinD}" stroke-width="1.2" fill="none" stroke-linecap="round" opacity=".7"/>`;
  if (age === 2) wr = `<path d="M83 66 q-2 4 -1 7 M117 66 q2 4 1 7" stroke="${skinD}" stroke-width="1.1" fill="none" stroke-linecap="round" opacity=".6"/>`;
  const faceRy = g === 1 ? 31 : 30;
  const head = `<ellipse cx="73" cy="57" rx="5" ry="6.5" ${SK}/><ellipse cx="127" cy="57" rx="5" ry="6.5" ${SK}/>
    <ellipse cx="100" cy="52" rx="${g === 1 ? 28 : 27}" ry="${faceRy}" ${SK}/>
    <ellipse cx="88" cy="42" rx="12" ry="8" fill="${skinL}" opacity=".5"/>
    <ellipse cx="82" cy="66" rx="6" ry="3.6" fill="#ff7f7f" opacity=".32"/><ellipse cx="118" cy="66" rx="6" ry="3.6" fill="#ff7f7f" opacity=".32"/>
    ${wr}${ey(89)}${ey(111)}${front}${brow(89, g === 1 ? 1.5 : 0)}${brow(111, g === 1 ? 1.5 : 0)}
    <path d="M100 61 q2.5 3 -1 4.5" stroke="${skinD}" stroke-width="1.5" fill="none" stroke-linecap="round"/>
    <path d="M92 71 Q100 78 108 71" stroke="#b3524a" stroke-width="2" fill="none" stroke-linecap="round"/>`;

  /* ---- 腿與鞋 ---- */
  let legs = '', lower = '';
  const legSkin = x => `<path d="M${x} 150 L${x + 0.5} 238" stroke="${skinD}" stroke-width="14.5" stroke-linecap="round" fill="none"/><path d="M${x} 150 L${x + 0.5} 238" stroke="${skin}" stroke-width="11.5" stroke-linecap="round" fill="none"/>`;
  const shoe = (x) => `<ellipse cx="${x - 2}" cy="243" rx="13" ry="6.5" ${O(sneaker ? '#f1ede4' : '#7a5236')}/>${sneaker ? `<path d="M${x - 14} 245 h24" stroke="#8a8a92" stroke-width="1.6" stroke-linecap="round"/>` : ''}`;
  if (dress || B >= 2) legs += legSkin(lc) + mir(legSkin(lc));
  if (!dress && B === 0) lower = `<path d="M${100 - hw} 156 L100 156 L96 239 L${96 - lwb} 239Z" ${O(bc)}/>` + mir(`<path d="M${100 - hw} 156 L100 156 L96 239 L${96 - lwb} 239Z" ${O(bc)}/>`);
  if (!dress && B === 1) legs += legSkin(lc) + mir(legSkin(lc)), lower = `<path d="M${100 - hw} 156 L100 156 L97 196 L${100 - hw - 3} 196Z" ${O(bc)}/>` + mir(`<path d="M${100 - hw} 156 L100 156 L97 196 L${100 - hw - 3} 196Z" ${O(bc)}/>`);
  const skirtH = dress ? 214 : B === 2 ? 206 : 230, fl = dress ? 16 : B === 2 ? 14 : 20;
  const skirt = (dress || B >= 2) ? `<path d="M${100 - ww} 148 L${100 + ww} 148 L${100 + hw + fl} ${skirtH} Q100 ${skirtH + 7} ${100 - hw - fl} ${skirtH}Z" ${O(dress ? tc : bc)}/><path d="M100 160 L${100 - hw - fl + 14} ${skirtH - 2} M100 160 L${100 + hw + fl - 14} ${skirtH - 2}" stroke="${shade(dress ? tc : bc, -35)}" stroke-width="1.2" opacity=".5" fill="none"/>` : '';

  /* ---- 上衣 ---- */
  const tcD = shade(tc, -35);
  const torsoP = `M${100 - sw} 102 Q${100 - sw} 94 90 92 L110 92 Q${100 + sw} 94 ${100 + sw} 102 L${100 + ww + 2} ${hem} Q100 ${hem + 4} ${100 - ww - 2} ${hem}Z`;
  let top = `<rect x="93" y="76" width="14" height="22" rx="5" ${SK}/>`;
  top += `<path d="${torsoP}" ${O(tc)}/>`;
  if (T === 0 || dress) top += `<path d="M90 92 Q100 108 110 92Z" ${SK}/>`;
  if (T === 1) top += `<path d="M91 92 L100 108 L88 101Z M109 92 L100 108 L112 101Z" fill="#fff" stroke="${tcD}" stroke-width="1.3" stroke-linejoin="round"/><path d="M100 108 V${hem}" stroke="${tcD}" stroke-width="1.3"/>` + [118, 132, 146].map(y => `<circle cx="100" cy="${y}" r="1.7" fill="${tcD}"/>`).join('') + `<path d="M${100 + 8} 118 h12 v12 h-12Z" fill="none" stroke="${tcD}" stroke-width="1.2" opacity=".6"/>`;
  if (T === 2) top += `<path d="M90 92 Q100 104 110 92" stroke="${tcD}" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M${100 - ww - 2} ${hem - 6} Q100 ${hem - 2} ${100 + ww + 2} ${hem - 6}" stroke="${tcD}" stroke-width="1.2" fill="none"/><path d="M${100 - ww - 2} ${hem - 3} Q100 ${hem + 1} ${100 + ww + 2} ${hem - 3}" stroke="${tcD}" stroke-width="1.2" fill="none"/>`;
  if (T === 3) top += `<path d="M93 93 L107 93 L108 ${hem + 2} L92 ${hem + 2}Z" fill="#fbf3e2" stroke="${tcD}" stroke-width="1.4"/><path d="M91 92 L100 106 L109 92" fill="#fff" stroke="${tcD}" stroke-width="1.2"/><path d="M93 93 L92 ${hem + 2} M107 93 L108 ${hem + 2}" stroke="${tcD}" stroke-width="1.8"/>` + [120, 136].map(y => `<circle cx="${100 + 5.5}" cy="${y}" r="1.8" fill="${tcD}"/>`).join('');
  if (T === 4) top += `<path d="M86 94 Q100 114 114 94" stroke="${shade(tc, -20)}" stroke-width="8" fill="none" stroke-linecap="round"/><path d="M94 108 v14 M106 108 v14" stroke="#fff" stroke-width="1.8" stroke-linecap="round"/><path d="M${100 - 14} 138 h28 l5 14 h-38Z" fill="${shade(tc, -14)}" stroke="${tcD}" stroke-width="1.3" stroke-linejoin="round"/>`;
  if (dress) top += `<path d="M${100 - ww - 2} ${hem - 4} Q100 ${hem + 1} ${100 + ww + 2} ${hem - 4} L${100 + ww + 3} ${hem + 3} Q100 ${hem + 8} ${100 - ww - 3} ${hem + 3}Z" ${O(bc, 1.2)}/>`;
  if (g === 0 && !dress && T !== 4) top += `<path d="M${100 - ww + 2} ${hem - 22} Q100 ${hem - 14} ${100 + ww - 2} ${hem - 22}" stroke="${tcD}" stroke-width="1" fill="none" opacity=".25"/>`;

  /* ---- 手臂 ---- */
  const arm = () => {
    const sx = 100 - sw + 3, ex = 100 - sw - 3, hx = 100 - sw - 4;
    let a = `<path d="M${sx} 104 Q${ex} 132 ${hx} 160" stroke="${skinD}" stroke-width="12.5" fill="none" stroke-linecap="round"/><path d="M${sx} 104 Q${ex} 132 ${hx} 160" stroke="${skin}" stroke-width="9.5" fill="none" stroke-linecap="round"/><circle cx="${hx}" cy="163" r="6.2" ${SK}/>`;
    const sl = long ? `M${sx} 104 Q${ex} 130 ${hx + 0.5} 151` : `M${sx} 104 Q${sx - 3} 114 ${sx - 5} 122`;
    const w = T === 2 || T === 4 ? 16 : 14.5;
    a += `<path d="${sl}" stroke="${shade(tc, -85)}" stroke-width="${w + 2.6}" fill="none" stroke-linecap="round"/><path d="${sl}" stroke="${tc}" stroke-width="${w}" fill="none" stroke-linecap="round"/>`;
    if (long && (T === 2 || T === 4)) a += `<path d="M${hx - 7} 150 h14" stroke="${tcD}" stroke-width="2.2" stroke-linecap="round"/>`;
    return a;
  };
  const arms = arm() + mir(arm());

  /* ---- 濾鏡（水彩暈染＋紙紋）---- */
  const fx = size >= 100;
  const filt = fx ? `<filter id="${id}f" filterUnits="userSpaceOnUse" x="0" y="0" width="200" height="260"><feTurbulence type="fractalNoise" baseFrequency="0.03" numOctaves="2" seed="4" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="1.7" result="d"/><feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed="9" result="g"/><feColorMatrix in="g" type="matrix" values="0 0 0 0 .25  0 0 0 0 .17  0 0 0 0 .1  .38 0 0 0 -.1" result="ga"/><feComposite in="ga" in2="d" operator="in" result="gr"/><feMerge><feMergeNode in="d"/><feMergeNode in="gr"/></feMerge></filter>` : '';

  /* ---- 道具與角色徽章 ---- */
  const small = size < 100, Wn = p.worn || {};
  const em = (x, y, sz, ch) => `<text x="${x}" y="${y + sz * 0.35}" font-size="${sz}" text-anchor="middle">${ch}</text>`;
  let ov = '';
  Object.keys(PIC_SHOP).forEach(slot => {
    const it = SHOP.find(i => i.id === Wn[slot]); if (!it) return;
    let [x, y, z] = PIC_SHOP[slot];
    if (slot === 'hat') [x, y] = hp(100, 22); else if (slot === 'glasses') [x, y] = hp(100, 57);
    ov += em(x, y, z, it.icon);
  });
  const role = ROLES.find(r => r.id === roleId);
  if (role) {
    if (roleId === 'leader' && !Wn.hat) { const [x, y] = hp(100, 10); ov += em(x, y, small ? 30 : 34, '👑'); }
    const [cx, cy, r] = small ? [130, hp(100, 52)[1] + 30, 10] : [154, 232, 17];
    ov += `<circle cx="${cx}" cy="${cy}" r="${r}" fill="#fff8e6" stroke="#e2c98e" stroke-width="2"/>` + em(cx, cy, r * 1.15, role.icon);
  }
  const hy = hp(100, 52)[1];
  const vb = small ? `65 ${(hy - 46).toFixed(1)} 70 91` : '0 0 200 260';
  return `<svg viewBox="${vb}" width="${size}" height="${size * 1.3}" role="img" aria-label="頭像"><defs>${filt}</defs>
  ${small ? '' : '<ellipse cx="100" cy="250" rx="54" ry="5" fill="#000" opacity=".1"/>'}
  <g ${fx ? `filter="url(#${id}f)"` : ''}><g transform="${bodyT}"><g transform="${headT}">${back}</g>${legs}${lower}${skirt}${shoe(lc + 2 + 4)}${mir(shoe(lc + 2 + 4))}${top}${arms}<g transform="${headT}">${head}</g></g></g>${ov}</svg>`;
}

const _avatarPic = window.avatar;
window.avatar = function (p, roleId, size = 160) {
  if (p && p.look) return avLook(p, roleId, size);
  return _avatarPic(p, roleId, size);
};

/* ============ 外觀選擇介面（建立身分／更換造型共用）============ */
function lookUI(d) {
  const mix = !!d.look, L = d.look || {};
  const sw = (arr, k) => `<div class="lsw">${arr.map((c, i) => `<button class="sw ${L[k] === i ? 'on' : ''}" style="background:${c}" onclick="setL('${k}',${i})" aria-label="${k}${i + 1}"></button>`).join('')}</div>`;
  const op = (arr, cur, fn, k) => `<div class="opts">${arr.map((t, i) => `<button class="opt ${cur === i ? 'on' : ''}" onclick="${fn}('${k}',${i})">${t}</button>`).join('')}</div>`;
  const panel = mix ? `
    <div class="lsec"><label>性別</label>${op(CK.gen, d.gender, 'setD', 'gender')}</div>
    <div class="lsec"><label>年紀</label>${op(AGES, d.age, 'setD', 'age')}</div>
    <div class="lsec"><label>身形</label>${op(BODIES, d.body, 'setD', 'body')}</div>
    <div class="lsec"><label>膚色</label>${sw(CK.skins, 'skin')}</div>
    <div class="lsec"><label>髮型</label>${op(CK.hs, L.hs, 'setL', 'hs')}</div>
    <div class="lsec"><label>髮色</label>${sw(CK.hairs, 'hc')}</div>
    <div class="lsec"><label>眼睛顏色</label>${sw(CK.eyes, 'eye')}</div>
    <div class="lsec"><label>上衣</label>${op(CK.top, L.top, 'setL', 'top')}</div>
    <div class="lsec"><label>${L.top === 5 ? '洋裝顏色' : '上衣顏色'}</label>${sw(CK.tops, 'tc')}</div>
    <div class="lsec"><label>${L.top === 5 ? '腰帶顏色' : '下身'}</label>${L.top === 5 ? '' : op(CK.bot, L.bot, 'setL', 'bot')}${sw(CK.bots, 'bc')}</div>`
    : `<div class="lsec"><label>選擇角色（共 ${PICS.length} 位）</label>${picGrid(d.pic, 'setPic')}</div>`;
  return { tabs: `<div class="ltabs"><button class="opt ${mix ? 'on' : ''}" onclick="setMode('mix')">✨ 自訂搭配</button><button class="opt ${mix ? '' : 'on'}" onclick="setMode('pic')">🎭 經典角色（${PICS.length} 位）</button></div>`, panel, preview: avatar(d, null, 230) };
}
function setL(k, v) { draft.look[k] = v; render(); }
function setD(k, v) { draft[k] = v; render(); }
function setMode(m) {
  if (m === 'mix') { if (!draft.look) { draft.look = randomLook(); draft.pic = null; } }
  else if (draft.pic == null) { applyPic(draft, Math.floor(Math.random() * PICS.length)); draft.look = null; }
  render();
}
function setPic(i) { applyPic(draft, i); draft.look = null; render(); }
function randomDraft() {
  return { name: '', gender: Math.floor(Math.random() * 3), age: Math.floor(Math.random() * 4), body: Math.floor(Math.random() * 4), look: randomLook(), pic: null };
}
function rand() {
  const n = draft.name, cc = draft.classCode; const d = randomDraft();
  if (draft.look) draft = Object.assign(draft, { gender: d.gender, age: d.age, body: d.body, look: d.look });
  else applyPic(draft, Math.floor(Math.random() * PICS.length));
  draft.name = n; draft.classCode = cc; render();
}
function viewCreate() {
  if (!draft.look && draft.pic == null) draft.look = randomLook();
  const u = lookUI(draft);
  return `<div class="card parch createcard"><h2>📄 建立你的國民身分</h2><p class="muted">外貌是你自己決定的，沒有標準答案。可以自己搭配，也可以直接選一位角色。之後完成任務還能獲得角色裝備！</p>
  <div class="creator"><div class="preview"><div class="cscene">${u.preview}</div></div>
  <div>
    <div class="field"><label>姓名（暱稱也可以）</label><input type="text" id="nm" maxlength="10" value="${esc(draft.name)}" oninput="draft.name=this.value" placeholder="例如：小幸福"></div>
    ${online() ? `<div class="field"><label>班級代碼（老師會告訴你，也可以之後再填）</label><input type="text" maxlength="20" value="${esc(draft.classCode || '')}" oninput="draft.classCode=this.value" placeholder="例如：高一3班"></div>` : ''}
    ${u.tabs}${u.panel}
    <div class="row"><button class="btn ghost" onclick="rand()">🎲 隨機</button><button class="btn orange" onclick="createCitizen()">出發！前往幸福哲學國 →</button></div>
  </div></div></div>`;
}

/* 更換造型（個人檔案）*/
function openLook() {
  const p = me(); closeModal();
  draft = { gender: p.gender, age: p.age, body: p.body, pic: p.pic == null ? null : p.pic, look: p.look ? Object.assign({}, p.look) : null, name: p.name };
  if (!draft.look && draft.pic == null) draft.look = randomLook();
  go('look');
}
function viewLook() {
  const u = lookUI(draft);
  return `<div class="card parch createcard"><h2>🎭 更換造型</h2><p class="muted">改好之後按「儲存」。</p>
  <div class="creator"><div class="preview"><div class="cscene">${u.preview}</div></div><div>${u.tabs}${u.panel}
  <div class="row"><button class="btn ghost" onclick="go('map')">取消</button><button class="btn orange" onclick="saveLook()">💾 儲存造型</button></div></div></div></div>`;
}
function saveLook() {
  const p = me();
  p.gender = draft.gender; p.age = draft.age; p.body = draft.body; p.pic = draft.pic; p.look = draft.look;
  save(); go('map'); toast('造型已更新！');
}
const _showProfile2 = window.showProfile;
window.showProfile = function () {
  _showProfile2();
  const b = document.querySelector('#overlay .box .opt[onclick="pickLook()"]');
  if (b) b.setAttribute('onclick', 'openLook()');
};
