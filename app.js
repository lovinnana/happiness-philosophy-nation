/* 幸福哲學國 ─ 主程式 */
const STORE = 'happyNation.v1';
let DB = { profiles: {}, current: null };
try { const r = localStorage.getItem(STORE); if (r) DB = JSON.parse(r); } catch (e) {}
const save = () => { try { localStorage.setItem(STORE, JSON.stringify(DB)); } catch (e) {} };
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const $ = id => document.getElementById(id);
const me = () => DB.profiles[DB.current];
const clubById = id => CLUBS.find(c => c.id === id);

/* ---------- 外觀選項 ---------- */
const GENDERS = ['女生', '男生', '非二元', '不想說'];
const AGES = ['青少年', '青年', '中年', '長者'];
const BODIES = ['纖細', '標準', '壯碩', '圓潤'];
const SKINS = ['#ffe0c7', '#f6c7a0', '#e2a77a', '#c68642', '#9a6236', '#6b4226'];
const HAIR_STYLES = ['短髮', '長髮', '包包頭', '捲髮', '光頭'];
const HAIR_COLORS = ['#2b1d14', '#5a3a22', '#a9702c', '#d9a441', '#c94f4f', '#5b6ee1'];
const SHIRTS = ['#4aa3df', '#ef767a', '#7bc67b', '#f4b942', '#9b7ede', '#4a5568'];

function randomDraft() {
  const r = a => Math.floor(Math.random() * a.length);
  return { name: '', gender: 0, age: r(AGES), body: r(BODIES), skin: r(SKINS), hairStyle: r(HAIR_STYLES), hairColor: r(HAIR_COLORS), shirt: r(SHIRTS) };
}

/* ---------- 頭像（SVG） ---------- */
function avatar(p, roleId, size = 160) {
  const skin = SKINS[p.skin], skinD = shade(skin, -18);
  const old = AGES[p.age] === '長者';
  const hair = old ? '#d9d9d9' : HAIR_COLORS[p.hairColor];
  const shirt = SHIRTS[p.shirt];
  const bw = [56, 70, 86, 102][p.body];
  const x1 = 100 - bw / 2, x2 = 100 + bw / 2;
  const hs = HAIR_STYLES[p.hairStyle];
  const youth = AGES[p.age] === '青少年', mid = AGES[p.age] === '中年';
  const ry = youth ? 38 : 40, rx = youth ? 35 : 36;
  let back = '', front = '', over = '', capeBack = '';
  if (roleId === 'leader') capeBack = `<path d="M${x1 - 14} 116 Q100 100 ${x2 + 14} 116 L${x2 + 26} 226 Q100 240 ${x1 - 26} 226Z" fill="#c0392b"/>`;
  if (hs === '長髮') back = `<path d="M62 72 Q58 28 100 26 Q142 28 138 72 L148 164 Q100 176 52 164Z" fill="${hair}"/>`;
  const cap = `<path d="M63 74 Q60 26 100 26 Q140 26 137 74 Q124 48 100 50 Q76 48 63 74Z" fill="${hair}"/>`;
  if (hs === '短髮' || hs === '長髮') front = cap;
  if (hs === '包包頭') front = cap + `<circle cx="100" cy="22" r="14" fill="${hair}"/>`;
  if (hs === '捲髮') front = cap + [[68, 40], [84, 30], [100, 27], [116, 30], [132, 40], [64, 58], [136, 58]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="12" fill="${hair}"/>`).join('');
  if (hs === '光頭') front = `<path d="M66 62 Q100 36 134 62 Q100 48 66 62Z" fill="${hair}" opacity=".35"/>`;
  const wr = old ? `<path d="M82 62 q6 -4 12 0 M106 62 q6 -4 12 0 M84 70 q-3 3 0 6 M116 70 q3 3 0 6" stroke="${skinD}" stroke-width="1.6" fill="none" stroke-linecap="round"/>` : mid ? `<path d="M86 94 q-4 3 -2 7 M114 94 q4 3 2 7" stroke="${skinD}" stroke-width="1.5" fill="none" stroke-linecap="round"/>` : '';
  const blush = youth ? `<circle cx="80" cy="86" r="6" fill="#ff9aa2" opacity=".35"/><circle cx="120" cy="86" r="6" fill="#ff9aa2" opacity=".35"/>` : `<circle cx="80" cy="86" r="5" fill="#ff9aa2" opacity=".22"/><circle cx="120" cy="86" r="5" fill="#ff9aa2" opacity=".22"/>`;
  if (roleId === 'citizen') over = `<path d="M${x1 + 6} 112 L${x2 - 2} 190 L${x2 - 16} 196 L${x1 - 4} 124Z" fill="#fff" opacity=".9"/><path d="M${x1 + 10} 112 L${x2 - 6} 190 L${x2 - 12} 192 L${x1 + 2} 118Z" fill="#4aa3df"/><text x="${x1 + 8}" y="146" font-size="16">⭐</text>`;
  if (roleId === 'rep') over = `<path d="M${x1 + 6} 112 L${x2 - 2} 190 L${x2 - 16} 196 L${x1 - 4} 124Z" fill="#d64545"/><rect x="${x2 - 26}" y="136" width="22" height="16" rx="3" fill="#fff"/><text x="${x2 - 25}" y="149" font-size="13">🗳️</text>`;
  if (roleId === 'judge') over = `<path d="M${x1 - 2} 110 H${x2 + 2} V204 H${x1 - 2}Z" fill="#23262d"/><path d="M90 110 L100 146 L110 110Z" fill="#fff"/><text x="94" y="176" font-size="14">⚖️</text>`;
  if (roleId === 'leader') over = `<path d="M72 28 L80 8 L90 24 L100 4 L110 24 L120 8 L128 28Z" fill="#ffc933" stroke="#e0a800" stroke-width="2"/><circle cx="100" cy="9" r="3" fill="#e63946"/>`;
  const W = p.worn || {}, it = s => SHOP.find(i => i.id === W[s]);
  let hat = '', glasses = '', skirt = '', bagBack = '', bagFront = '', phone = '';
  const h = it('hat'), g = it('glasses'), sk = it('skirt'), bg = it('bag'), ph = it('phone');
  if (h) { const c = h.color, d = shade(c, -35);
    if (h.id === 'hat1') hat = `<path d="M64 58 Q64 22 100 22 Q136 22 136 58Z" fill="${c}"/><rect x="62" y="54" width="76" height="7" rx="3" fill="${d}"/><path d="M104 56 h46 q4 0 4 5 h-50z" fill="${d}"/>`;
    else if (h.id === 'hat2') hat = `<path d="M64 56 Q64 18 100 18 Q136 18 136 56Z" fill="${c}"/><rect x="62" y="50" width="76" height="12" rx="6" fill="${d}"/><circle cx="100" cy="14" r="7" fill="#fff"/>`;
    else hat = `<ellipse cx="108" cy="34" rx="36" ry="13" fill="${c}"/><ellipse cx="100" cy="42" rx="34" ry="6" fill="${d}"/><rect x="104" y="16" width="5" height="9" rx="2" fill="${d}"/>`; }
  if (g) { const c = g.color;
    if (g.id === 'gl1') glasses = `<g fill="rgba(255,255,255,.25)" stroke="${c}" stroke-width="2.4"><circle cx="88" cy="76" r="10"/><circle cx="112" cy="76" r="10"/><path d="M98 76 h4 M78 76 L66 72 M122 76 L134 72"/></g>`;
    else if (g.id === 'gl2') glasses = `<g fill="${c}"><rect x="76" y="68" width="22" height="14" rx="6"/><rect x="102" y="68" width="22" height="14" rx="6"/><rect x="96" y="71" width="8" height="3"/></g>`;
    else glasses = `<g fill="${c}" opacity=".9"><circle cx="88" cy="76" r="10"/><circle cx="112" cy="76" r="10"/></g><g stroke="${c}" stroke-width="2"><path d="M98 76 h4"/></g><text x="82" y="82" font-size="14">💗</text><text x="106" y="82" font-size="14">💗</text>`; }
  if (sk) { const c = sk.color, d = shade(c, -30), wide = sk.id === 'sk2' ? 22 : 12;
    skirt = `<path d="M${x1 + 2} 172 H${x2 - 2} L${x2 + wide} 216 H${x1 - wide}Z" fill="${c}"/><path d="M${x1 + 2} 172 H${x2 - 2} V180 H${x1 + 2}Z" fill="${d}"/>` + (sk.id === 'sk1' ? [-.3, -.1, .1, .3].map(k => `<path d="M${100 + bw * k} 182 L${100 + bw * k * 1.5} 216" stroke="${d}" stroke-width="1.5"/>`).join('') : `<path d="M${x1 - wide} 216 q${(bw + 2 * wide) / 8} 8 ${(bw + 2 * wide) / 4} 0 t${(bw + 2 * wide) / 4} 0 t${(bw + 2 * wide) / 4} 0 t${(bw + 2 * wide) / 4} 0" fill="${d}"/>`); }
  if (bg) { const c = bg.color, d = shade(c, -35);
    if (bg.id === 'bg1') { bagBack = `<rect x="${x1 - 10}" y="118" width="${bw + 20}" height="64" rx="16" fill="${c}"/>`; bagFront = `<path d="M${x1 + 8} 112 V170 M${x2 - 8} 112 V170" stroke="${d}" stroke-width="5" stroke-linecap="round"/>`; }
    else bagFront = `<path d="M${x1 + 6} 112 L${x2 - 4} 182" stroke="${d}" stroke-width="5" stroke-linecap="round"/><rect x="${x2 - 24}" y="168" width="30" height="24" rx="6" fill="${c}"/><rect x="${x2 - 24}" y="168" width="30" height="8" rx="4" fill="${d}"/>`; }
  if (ph) phone = `<g transform="rotate(-12 ${x2 + 5} 184)"><rect x="${x2 - 2}" y="166" width="14" height="24" rx="3" fill="${ph.color}"/><rect x="${x2}" y="169" width="10" height="17" rx="1.5" fill="#8fd3ff"/></g><circle cx="${x2 + 5}" cy="190" r="6" fill="${skin}"/>`;
  return `<svg viewBox="0 0 200 260" width="${size}" height="${size * 1.3}" role="img" aria-label="頭像">
  ${capeBack}${back}${bagBack}
  <rect x="${100 - bw * .38}" y="192" width="${bw * .34}" height="50" rx="8" fill="#3b4a6b"/><rect x="${100 + bw * .04}" y="192" width="${bw * .34}" height="50" rx="8" fill="#3b4a6b"/>
  <ellipse cx="${100 - bw * .21}" cy="246" rx="${bw * .22}" ry="8" fill="#2d3748"/><ellipse cx="${100 + bw * .21}" cy="246" rx="${bw * .22}" ry="8" fill="#2d3748"/>
  <rect x="${x1 - 14}" y="120" width="18" height="64" rx="9" fill="${shirt}"/><rect x="${x2 - 4}" y="120" width="18" height="64" rx="9" fill="${shirt}"/>
  <circle cx="${x1 - 5}" cy="188" r="9" fill="${skin}"/><circle cx="${x2 + 5}" cy="188" r="9" fill="${skin}"/>
  <rect x="${x1}" y="110" width="${bw}" height="90" rx="24" fill="${shirt}"/>
  <rect x="91" y="98" width="18" height="18" rx="6" fill="${skinD}"/>
  ${skirt}${over && roleId !== 'leader' ? over : ''}${bagFront}
  <circle cx="${100 - rx}" cy="76" r="7" fill="${skin}"/><circle cx="${100 + rx}" cy="76" r="7" fill="${skin}"/>
  <ellipse cx="100" cy="72" rx="${rx}" ry="${ry}" fill="${skin}"/>
  ${blush}${wr}
  <circle cx="88" cy="76" r="4" fill="#2d2d2d"/><circle cx="112" cy="76" r="4" fill="#2d2d2d"/><circle cx="89.5" cy="74.5" r="1.4" fill="#fff"/><circle cx="113.5" cy="74.5" r="1.4" fill="#fff"/>
  <path d="M91 91 Q100 99 109 91" stroke="#8a3b3b" stroke-width="2.4" fill="none" stroke-linecap="round"/>
  ${glasses}${front}${hat}${roleId === 'leader' && !hat ? over : ''}${phone}
  </svg>`;
}
function shade(hex, d) {
  const n = parseInt(hex.slice(1), 16); let r = n >> 16, g = (n >> 8) & 255, b = n & 255;
  const f = v => Math.max(0, Math.min(255, v + d));
  return '#' + [f(r), f(g), f(b)].map(v => v.toString(16).padStart(2, '0')).join('');
}

/* ---------- 進度 / 裝備 ---------- */
const clubState = id => {
  const p = me(); p.clubs = p.clubs || {};
  return p.clubs[id] || (p.clubs[id] = { reach: 0, storyDone: false, team: null, msgs: [], done: false });
};
const doneCount = () => CLUBS.filter(c => me().clubs && me().clubs[c.id] && me().clubs[c.id].done).length;
const unlocked = () => ROLES.filter(r => doneCount() >= r.need);
const roleOf = p => ROLES.find(r => r.id === p.role);

/* ---------- UI 狀態 ---------- */
let tryOn = {}, shopTab = 'hat';
let ui = { view: DB.current && DB.profiles[DB.current] ? 'map' : 'start', clubId: null, step: 0 };
let draft = randomDraft();
let scene = 0, autoTimer = null, typer = null, lens = 'self', msgType = 'opinion', typing = false;

function go(view, extra = {}) { stopAuto(); stopTyper(); scene = 0; lens = 'self'; typing = false; tryOn = {}; ui = Object.assign({ view, clubId: null, step: 0 }, extra); render(); window.scrollTo(0, 0); }
function toast(t) {
  const el = document.createElement('div'); el.className = 'toast'; el.textContent = t; document.body.appendChild(el);
  setTimeout(() => el.remove(), Math.max(2600, t.length * 130));
}
function stopAuto() { if (autoTimer) { clearInterval(autoTimer); autoTimer = null; } }
function stopTyper() { if (typer) { clearInterval(typer); typer = null; } }

/* ---------- 版面 ---------- */
function renderTop() {
  const p = DB.current && me();
  if (!p || ui.view === 'start' || ui.view === 'create') {
    $('topbar').innerHTML = `<button class="logo" onclick="go('${p ? 'map' : 'start'}')">🏝️ 幸福哲學國</button>`; return;
  }
  const c = ui.clubId ? clubById(ui.clubId) : null;
  let crumbs = `<button onclick="go('map')">國度地圖</button>`;
  if (ui.view === 'island' || c) crumbs += ` › <button onclick="go('island')">幸福議題島</button>`;
  if (c) crumbs += ` › <span>${esc(c.name)}</span>`;
  if (ui.view === 'shop') crumbs += ` › <span>幸福交易所</span>`;
  const r = roleOf(p);
  $('topbar').innerHTML = `<button class="logo" onclick="go('map')">🏝️ 幸福哲學國</button><div class="crumbs">${crumbs}</div><div class="spacer"></div>
  <span class="chip gold">💰 ${p.gold || 0}</span>
  <button class="chip btn" onclick="showProfile()"><span style="display:inline-block;width:26px;height:30px;overflow:hidden;border-radius:50%;background:#dff3fb">${avatar(p, p.role, 26).replace('<svg ', '<svg style="margin-top:-2px" ')}</span>${esc(p.name)}${r ? ' · ' + r.icon + r.name : ''}</button>`;
}
function render() {
  renderTop(); $('overlay').innerHTML = '';
  const v = { start: viewStart, create: viewCreate, map: viewMap, island: viewIsland, club: viewClub, shop: viewShop }[ui.view];
  $('app').innerHTML = v();
  if (ui.view === 'club') afterClub();
}

/* ---------- 開始畫面 ---------- */
function viewStart() {
  const ps = Object.values(DB.profiles);
  return `<div class="hero"><div style="font-size:70px">🏝️🌈🕊️</div><h1>幸福哲學國</h1><div class="sub">每個島都是一門幸福的功課，你是這個國度的新國民。</div></div>
  <div class="card" style="max-width:640px;margin:14px auto;text-align:center">
    ${ps.length ? `<h3>回到國度</h3><div class="profiles">${ps.map(p => `<div class="pcard" onclick="login('${p.id}')">${avatar(p, p.role, 80)}<b>${esc(p.name)}</b><div class="muted">💰 ${p.gold || 0}</div></div>`).join('')}</div><hr style="border:0;border-top:1px solid var(--line)">` : ''}
    <p>${ps.length ? '或是' : ''}成為新國民：</p>
    <button class="btn orange" onclick="newCitizen()">✨ 建立我的國民身分</button>
  </div>`;
}
function login(id) { DB.current = id; save(); go('map'); }
function newCitizen() { draft = randomDraft(); go('create'); }

/* ---------- 建立國民 ---------- */
function viewCreate() {
  const sw = (arr, k) => arr.map((c, i) => `<button class="sw ${draft[k] === i ? 'on' : ''}" style="background:${c}" onclick="setD('${k}',${i})" aria-label="${k}${i + 1}"></button>`).join('');
  const op = (arr, k) => arr.map((t, i) => `<button class="opt ${draft[k] === i ? 'on' : ''}" onclick="setD('${k}',${i})">${t}</button>`).join('');
  return `<div class="card"><h2>📝 建立你的國民身分</h2><p class="muted">外貌是你自己決定的，沒有標準答案。之後完成任務還能獲得角色裝備！</p>
  <div class="creator"><div class="preview">${avatar(draft, null, 210)}</div>
  <div>
    <div class="field"><label>姓名（暱稱也可以）</label><input type="text" id="nm" maxlength="10" value="${esc(draft.name)}" oninput="draft.name=this.value" placeholder="例如：小幸福"></div>
    <div class="field"><label>性別</label><div class="opts">${op(GENDERS, 'gender')}</div></div>
    <div class="field"><label>年紀</label><div class="opts">${op(AGES, 'age')}</div></div>
    <div class="field"><label>身形</label><div class="opts">${op(BODIES, 'body')}</div></div>
    <div class="field"><label>膚色</label><div class="opts">${sw(SKINS, 'skin')}</div></div>
    <div class="field"><label>髮型</label><div class="opts">${op(HAIR_STYLES, 'hairStyle')}</div></div>
    <div class="field"><label>髮色${AGES[draft.age] === '長者' ? '（長者自帶銀白色）' : ''}</label><div class="opts">${sw(HAIR_COLORS, 'hairColor')}</div></div>
    <div class="field"><label>衣服顏色</label><div class="opts">${sw(SHIRTS, 'shirt')}</div></div>
    <div class="row"><button class="btn ghost" onclick="rand()">🎲 隨機</button><button class="btn orange" onclick="createCitizen()">出發！前往幸福哲學國 →</button></div>
  </div></div></div>`;
}
function setD(k, v) { draft[k] = v; render(); }
function rand() { const n = draft.name, g = draft.gender; draft = randomDraft(); draft.name = n; draft.gender = g; render(); }
function createCitizen() {
  const name = (draft.name || '').trim();
  if (!name) { toast('請先幫自己取個名字喔'); $('nm').focus(); return; }
  const id = 'p' + Date.now();
  DB.profiles[id] = Object.assign({ id, gold: 0, role: null, clubs: {}, created: Date.now() }, draft, { name });
  DB.current = id; save(); go('map'); toast('歡迎你，' + name + ' 國民！');
}

/* ---------- 地圖 ---------- */
function viewMap() {
  const p = me(), n = doneCount();
  return `<div class="status">
    <div class="card" style="display:flex;gap:12px;align-items:center"><div style="width:70px;height:84px;overflow:hidden;border-radius:14px;background:#dff3fb">${avatar(p, p.role, 70)}</div><div><b>${esc(p.name)}</b><div class="muted">${GENDERS[p.gender]}・${AGES[p.age]}</div><div class="muted">${roleOf(p) ? roleOf(p).icon + roleOf(p).name : '尚未獲得職業裝備'}</div></div></div>
    <div class="card"><b>💰 金幣 ${p.gold || 0}</b><div class="muted">每完成一個會所 +${GOLD_PER_CLUB}，可到「幸福交易所」換裝備</div></div>
    <div class="card"><b>議題島進度 ${n}/${CLUBS.length}</b><div class="muted">下一個裝備：${nextRole(n)}</div></div></div>
  <div class="mapwrap">${worldSVG(p)}</div>
  <div class="row" style="justify-content:center;margin-top:12px">${ISLANDS.map(i => `<button class="opt" onclick="travel('${i.id}')">${i.locked ? '🚧' : '📍'} ${i.name}</button>`).join('')}</div>`;
}
function nextRole(n) { const r = ROLES.find(r => n < r.need); return r ? `${r.icon}${r.name}（再完成 ${r.need - n} 個會所）` : '全部取得 🎉'; }

/* ---------- 議題島 ---------- */
function viewIsland() {
  const n = doneCount();
  return `<div class="row" style="justify-content:space-between;margin-bottom:10px"><div class="muted">六個會所各有一位所長。點選會所的房子進入：先看議題由來，再組隊討論，最後把想法告訴所長。</div><span class="chip gold">已完成 ${n}/${CLUBS.length}</span></div>
  <div class="mapwrap">${issueIslandSVG(me())}</div>
  <h3 style="margin-top:18px">會所清單</h3><div class="clubs">${CLUBS.map((c, i) => {
    const s = me().clubs[c.id], st = s && s.done ? '<span class="badge done">✅ 已完成</span>' : s && (s.reach > 0 || s.msgs.length) ? '<span class="badge doing">⏳ 進行中</span>' : '<span class="badge">🆕 尚未拜訪</span>';
    return `<button class="club" onclick="go('club',{clubId:'${c.id}'})"><div class="roof" style="background:${c.color}">${c.icon} ${esc(c.name)}</div>
      <div class="body"><div class="cface" style="background:${c.color}33">${c.chief.emoji}</div><div><b>${i + 1}. ${esc(c.topic)}</b><div class="muted">${esc(c.chief.name)}</div>${st}</div></div></button>`;
  }).join('')}</div>`;
}

/* ---------- 會所 ---------- */
const STEPS = ['① 迎賓', '② 議題由來', '③ 組隊討論', '④ 和所長對話'];
function viewClub() {
  const c = clubById(ui.clubId), s = clubState(c.id);
  const steps = STEPS.map((t, i) => `<button class="step ${ui.step === i ? 'on' : i < s.reach ? 'ok' : ''}" ${i > s.reach ? 'disabled' : ''} onclick="gotoStep(${i})">${t}</button>`).join('');
  return `<div class="room"><div class="card chiefbox" style="background:linear-gradient(#fff,${c.color}22)">
      <div class="chiefav" style="background:${c.color}55">${c.chief.emoji}</div><b>${esc(c.chief.name)}</b><div class="muted">${esc(c.chief.title)}</div>
      <hr style="border:0;border-top:1px solid var(--line)"><div class="muted">${c.icon} 議題</div><div style="font-size:14.5px"><b>${esc(c.question)}</b></div></div>
    <div><div class="steps">${steps}</div><div class="card" id="stage">${stage(c, s)}</div></div></div>`;
}
function gotoStep(i) { stopAuto(); stopTyper(); ui.step = i; render(); }
function stage(c, s) { return [stage0, stage1, stage2, stage3][ui.step](c, s); }

function stage0(c, s) {
  const p = me(), r = roleOf(p);
  const full = `歡迎你，${p.name}${r ? '（' + r.name + '）' : ''}！ ${c.chief.welcome}` + (c.note ? `\n\n📌 討論守則：${c.note}` : '') + `\n\n今天的議題是：「${c.question}」\n準備好了就繼續，先看看這個議題是怎麼一路演變過來的吧！`;
  return `<h2>👋 所長歡迎你</h2><div class="bubble" id="bubble" style="white-space:pre-wrap"></div><div class="row" style="margin-top:14px"><button class="btn" onclick="nextFrom(0)">看議題由來 →</button><button class="btn ghost" onclick="skipType()">⏩ 顯示全文</button></div><div data-full="${esc(full)}" id="fulltxt" class="hidden"></div>`;
}
function nextFrom(i) { const s = clubState(ui.clubId); s.reach = Math.max(s.reach, i + 1); save(); scene = 0; gotoStep(i + 1); }

function stage1(c, s) {
  const sc = c.scenes[scene], last = scene === c.scenes.length - 1;
  if (last && !s.storyDone) { s.storyDone = true; save(); }
  return `<h2>🎬 議題由來：${esc(c.topic)}</h2>
  <div class="scene"><div class="big">${sc.icon}</div><div><span class="yr">${esc(sc.year)}</span><h3>${esc(sc.title)}</h3><div style="font-size:17px">${esc(sc.text)}</div></div></div>
  <div class="dots">${c.scenes.map((_, i) => `<button class="dot ${i === scene ? 'on' : i < scene || s.storyDone ? 'seen' : ''}" onclick="setScene(${i})" aria-label="第${i + 1}幕"></button>`).join('')}</div>
  <div class="row" style="justify-content:center"><button class="btn ghost" onclick="setScene(scene-1)" ${scene === 0 ? 'disabled' : ''}>◀ 上一幕</button>
  <button class="btn ghost" onclick="toggleAuto()">${autoTimer ? '⏸ 暫停' : '▶ 自動播放'}</button>
  <button class="btn" onclick="setScene(scene+1)" ${last ? 'disabled' : ''}>下一幕 ▶</button></div>
  ${s.storyDone ? `<hr style="border:0;border-top:1px solid var(--line);margin:18px 0"><h3>⚖️ 各方觀點</h3><div class="views">${c.views.map(v => `<div class="view" style="--vc:${v.color}"><span class="tag">${esc(v.tag)}</span><ul>${v.points.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>`).join('')}</div>
  <div class="core">🎯 核心問題：${esc(c.core)}</div><div class="row" style="margin-top:14px"><button class="btn orange" onclick="nextFrom(1)">下一步：組隊討論 →</button></div>` : `<p class="muted" style="text-align:center;margin-top:14px">看完最後一幕，就能看到各方觀點與核心問題。</p>`}`;
}
function setScene(i) { const c = clubById(ui.clubId); scene = Math.max(0, Math.min(c.scenes.length - 1, i)); if (scene === c.scenes.length - 1) stopAuto(); rerenderStage(); }
function toggleAuto() {
  if (autoTimer) { stopAuto(); } else {
    const c = clubById(ui.clubId);
    if (scene >= c.scenes.length - 1) scene = 0;
    autoTimer = setInterval(() => { if (scene < c.scenes.length - 1) setScene(scene + 1); else stopAuto(); }, 6500);
  }
  rerenderStage();
}
function rerenderStage() { const c = clubById(ui.clubId); $('stage').innerHTML = stage(c, clubState(c.id)); renderTopSteps(); }
function renderTopSteps() { const c = clubById(ui.clubId), s = clubState(c.id); document.querySelectorAll('.step').forEach((b, i) => { b.disabled = i > s.reach; b.className = 'step ' + (ui.step === i ? 'on' : i < s.reach ? 'ok' : ''); }); }

function stage2(c, s) {
  const p = me(), t = s.team || { name: '', members: [p.name, '', '', ''] };
  const m = t.members.slice(); while (m.length < TEAM_MAX) m.push('');
  return `<h2>🤝 組隊討論（${TEAM_MIN}～${TEAM_MAX} 人）</h2><p class="muted">跟旁邊的同學組成一隊，一起面對這個議題。</p>
  <div class="field"><label>小隊名稱</label><input type="text" id="tn" maxlength="14" value="${esc(t.name)}" placeholder="例如：天平守護隊"></div>
  <div class="field"><label>隊員（第 1 位是你自己）</label>${m.map((x, i) => `<div class="member"><span class="no">${i + 1}</span><input type="text" id="m${i}" maxlength="10" value="${esc(i === 0 ? p.name : x)}" ${i === 0 ? 'readonly' : ''} placeholder="${i < TEAM_MIN ? '必填' : '選填'}"></div>`).join('')}</div>
  <div class="row"><button class="btn" onclick="saveTeam()">${s.team ? '更新小隊' : '成立小隊'}</button></div>
  ${s.team ? `<hr style="border:0;border-top:1px solid var(--line);margin:18px 0"><h3>📋 小隊任務卡：先在組內面對面討論</h3>${c.tasks.map((x, i) => `<div class="task"><b>${i + 1}</b><div>${esc(x)}</div></div>`).join('')}
  <div class="core">🎯 ${esc(c.core)}</div><div class="row" style="margin-top:14px"><button class="btn orange" onclick="nextFrom(2)">討論完了，去找所長 →</button></div>` : ''}`;
}
function saveTeam() {
  const c = clubById(ui.clubId), s = clubState(c.id);
  const name = $('tn').value.trim(); const members = [0, 1, 2, 3].map(i => $('m' + i).value.trim());
  const filled = members.filter(Boolean);
  if (!name) return toast('請幫小隊取個名字');
  if (filled.length < TEAM_MIN) return toast(`至少要 ${TEAM_MIN} 位隊員喔`);
  s.team = { name, members }; save(); toast('🎉 小隊成立：' + name); rerenderStage();
}

function stage3(c, s) {
  const mine = s.msgs.filter(m => m.who === 'me').length;
  const avail = [{ id: 'self', name: '我自己', icon: '🙂' }].concat(unlocked());
  if (!avail.find(r => r.id === lens)) lens = 'self';
  const chk = [['看完議題由來', s.storyDone], ['完成組隊', !!s.team], [`留下至少 ${MIN_MSGS} 則想法 (${Math.min(mine, MIN_MSGS)}/${MIN_MSGS})`, mine >= MIN_MSGS]];
  const ready = chk.every(x => x[1]);
  const types = [['confuse', '💭 我的困惑'], ['opinion', '💡 我的意見'], ['consensus', '🤝 小組共識']];
  return `<h2>💬 和${esc(c.chief.name)}對話</h2><p class="muted">把你的困惑或意見寫下來，所長會回應並追問。你也可以換成不同的「角色視角」來思考。</p>
  <div class="row" style="margin-bottom:6px"><span class="muted">我要用什麼視角：</span>${avail.map(r => `<button class="opt ${lens === r.id ? 'on' : ''}" onclick="setLens('${r.id}')">${r.icon} ${r.name}</button>`).join('')}</div>
  ${unlocked().length < ROLES.length ? `<div class="muted" style="margin-bottom:6px">🔒 完成更多會所，可以解鎖更多角色視角。</div>` : ''}
  <div class="chat" id="chat">${s.msgs.length ? s.msgs.map(m => msgHTML(m, c)).join('') : `<div class="msg chief"><small>${esc(c.chief.name)}</small>${esc(c.roleQ[lens] || c.core)}</div>`}${typing ? `<div class="typing">${esc(c.chief.name)}思考中……</div>` : ''}</div>
  <div class="row" style="margin:10px 0 6px">${types.map(([k, t]) => `<button class="opt ${msgType === k ? 'on' : ''}" onclick="setType('${k}')">${t}</button>`).join('')}</div>
  <textarea id="inp" rows="3" maxlength="500" placeholder="在這裡寫下你的想法…（Ctrl+Enter 送出）" onkeydown="if(event.key==='Enter'&&(event.ctrlKey||event.metaKey))sendMsg()"></textarea>
  <div class="row" style="margin-top:8px"><button class="btn" onclick="sendMsg()">送出給所長</button><button class="btn ghost" onclick="exportNotes()">⬇️ 匯出我的紀錄</button></div>
  <hr style="border:0;border-top:1px solid var(--line);margin:16px 0"><div class="check">${chk.map(([t, ok]) => `<span class="${ok ? 'ok' : ''}">${ok ? '✅' : '⬜'} ${t}</span>`).join('')}</div>
  ${s.done ? `<span class="badge done">✅ 這個會所已完成（金幣已領取）</span>` : `<button class="btn orange" ${ready ? '' : 'disabled'} onclick="finishClub()">🏆 完成會所任務，領取 ${GOLD_PER_CLUB} 金幣</button>`}`;
}
function msgHTML(m, c) {
  if (m.who === 'me') return `<div class="msg me"><small>${m.type ? { confuse: '💭 困惑', opinion: '💡 意見', consensus: '🤝 小組共識' }[m.type] : ''}${m.lens && m.lens !== 'self' ? '・' + (ROLES.find(r => r.id === m.lens) || {}).name + '視角' : ''}</small>${esc(m.text)}</div>`;
  return `<div class="msg chief"><small>${esc(c.chief.name)}</small>${esc(m.text)}</div>`;
}
function setLens(id) { lens = id; keepDraft(); }
function setType(k) { msgType = k; keepDraft(); }
function keepDraft() { const v = $('inp') ? $('inp').value : ''; rerenderStage(); $('inp').value = v; scrollChat(); }
function scrollChat() { const ch = $('chat'); if (ch) ch.scrollTop = ch.scrollHeight; }

function sendMsg() {
  const c = clubById(ui.clubId), s = clubState(c.id), t = $('inp').value.trim();
  if (typing) return;
  if (t.length < 4) return toast('多寫一點點吧（至少 4 個字）');
  const n = s.msgs.filter(m => m.who === 'me').length;
  s.msgs.push({ who: 'me', text: t, type: msgType, lens, t: Date.now() }); save();
  typing = true; rerenderStage(); scrollChat();
  const reply = chiefReply(c, msgType, lens, t, n);
  setTimeout(() => { s.msgs.push({ who: 'chief', text: reply, t: Date.now() }); save(); typing = false; if (ui.view === 'club' && ui.step === 3 && ui.clubId === c.id) { rerenderStage(); scrollChat(); } }, 900);
}
function chiefReply(c, type, role, text, n) {
  const snip = text.length > 18 ? text.slice(0, 18) + '…' : text;
  const kw = c.keywords.find(k => k.k.some(w => text.includes(w)));
  const out = [];
  if (type === 'confuse') { out.push(`謝謝你把困惑說出來——「${snip}」很值得討論。`); out.push(c.hints[n % c.hints.length]); if (kw) out.push(kw.r); }
  else if (type === 'consensus') { out.push(`小組有共識很棒！我讀到：「${snip}」。`); out.push('不過也請你們想想：有沒有組員其實不完全同意，只是沒說出口？'); if (kw) out.push(kw.r); }
  else { out.push(`我聽見你的想法：「${snip}」。`); out.push(kw ? kw.r : '你很清楚表達了立場，接下來要練習的是「說出理由」。'); }
  const useRole = role !== 'self' && n % 2 === 0;
  const roleName = (ROLES.find(r => r.id === role) || {}).name;
  out.push(useRole ? `🎭 換個角度，以【${roleName}】的身分想想：\n${c.roleQ[role]}` : '🤔 ' + c.follow[n % c.follow.length]);
  return out.join('\n\n');
}

function finishClub() {
  const c = clubById(ui.clubId), s = clubState(c.id), p = me();
  if (s.done) return;
  const before = unlocked().map(r => r.id);
  s.done = true; p.gold = (p.gold || 0) + GOLD_PER_CLUB;
  const newly = unlocked().filter(r => !before.includes(r.id));
  if (newly.length) p.role = newly[newly.length - 1].id;
  save(); renderTop();
  $('overlay').innerHTML = `<div class="modal" onclick="if(event.target===this)closeModal()"><div class="box"><div class="coin">🪙</div><h2>任務完成！</h2><p>${esc(c.chief.name)}說：「謝謝你認真思考，${esc(p.name)}！」</p><div class="chip gold" style="font-size:20px">💰 +${GOLD_PER_CLUB} 金幣（共 ${p.gold}）</div>
  ${newly.length ? `<h3 style="margin-top:16px">🎁 獲得新裝備</h3><div style="display:inline-block;background:#dff3fb;border-radius:18px;padding:6px">${avatar(p, p.role, 110)}</div><p><b>${newly.map(r => r.icon + r.name).join('、')}</b><br><span class="muted">${esc(newly[newly.length - 1].desc)}</span></p>` : ''}
  <div class="row" style="justify-content:center;margin-top:12px"><button class="btn ghost" onclick="closeModal()">留在這裡</button><button class="btn orange" onclick="go('island')">回議題島 →</button></div></div></div>`;
  rerenderStage();
}
function closeModal() { $('overlay').innerHTML = ''; }

/* ---------- 打字機 ---------- */
function afterClub() {
  if (ui.step === 0 && $('fulltxt')) {
    const full = $('fulltxt').dataset.full, b = $('bubble'); let i = 0; stopTyper();
    typer = setInterval(() => { i += 2; b.textContent = full.slice(0, i); if (i >= full.length) stopTyper(); }, 28);
  }
  if (ui.step === 3) scrollChat();
}
function skipType() { stopTyper(); $('bubble').textContent = $('fulltxt').dataset.full; }

/* ---------- 幸福交易所 ---------- */
function viewShop() {
  const p = me(); p.items = p.items || []; p.worn = p.worn || {};
  const view = Object.assign({}, p, { worn: Object.assign({}, p.worn, tryOn) });
  const tabs = Object.entries(SLOTS).map(([k, t]) => `<button class="opt ${shopTab === k ? 'on' : ''}" onclick="shopTab='${k}';render()">${t}</button>`).join('');
  const cards = SHOP.filter(i => i.slot === shopTab).map(i => {
    const own = p.items.includes(i.id), on = p.worn[i.slot] === i.id, tr = tryOn[i.slot] === i.id;
    const act = own ? `<button class="btn ${on ? 'ghost' : ''}" onclick="wear('${i.id}')">${on ? '脫下' : '穿上'}</button>`
      : `<button class="btn ghost" onclick="tryItem('${i.id}')">${tr ? '取消試穿' : '👀 試穿'}</button><button class="btn orange" ${(p.gold || 0) < i.price ? 'disabled' : ''} onclick="buy('${i.id}')">購買</button>`;
    return `<div class="rolecard ${on || tr ? 'on' : ''}" style="text-align:center"><div style="font-size:44px">${i.icon}</div><b>${esc(i.name)}</b><div class="muted">${own ? '✅ 已擁有' + (on ? '・穿戴中' : '') : '💰 ' + i.price}</div><div class="row" style="justify-content:center;margin-top:6px">${act}</div></div>`;
  }).join('');
  return `<div class="room"><div class="card chiefbox" style="background:linear-gradient(#fff,#ff8a4c22)">
    <div class="chiefav" style="background:#ff8a4c44;font-size:70px">${SHOPKEEPER.emoji}</div><b>${SHOPKEEPER.name}</b><div class="muted">幸福交易所老闆</div>
    <div style="display:inline-block;background:#dff3fb;border-radius:18px;padding:6px;margin-top:8px">${avatar(view, view.role, 140)}</div>
    <div class="chip gold" style="margin-top:6px">💰 ${p.gold || 0}</div></div>
    <div><div class="card"><h2>🏪 幸福交易所</h2><div class="bubble" style="font-size:15px;min-height:0">${esc(SHOPKEEPER.welcome)}</div>
    <div class="row" style="margin:14px 0">${tabs}</div><div class="views">${cards}</div>
    ${(p.gold || 0) < 60 ? '<p class="muted">金幣不夠嗎？到幸福議題島完成會所任務，每個可得 ' + GOLD_PER_CLUB + ' 金幣。</p>' : ''}</div></div></div>`;
}
function tryItem(id) { const i = SHOP.find(x => x.id === id); if (tryOn[i.slot] === id) delete tryOn[i.slot]; else tryOn[i.slot] = id; render(); }
function wear(id) { const p = me(), i = SHOP.find(x => x.id === id); if (p.worn[i.slot] === id) delete p.worn[i.slot]; else p.worn[i.slot] = id; delete tryOn[i.slot]; save(); render(); }
function buy(id) {
  const p = me(), i = SHOP.find(x => x.id === id);
  if ((p.gold || 0) < i.price) return toast('金幣不夠喔');
  p.gold -= i.price; p.items.push(id); p.worn[i.slot] = id; delete tryOn[i.slot]; save(); render();
  toast(`🛍️ 買了「${i.name}」！狐老闆說：${SHOP_THOUGHTS[Math.floor(Math.random() * SHOP_THOUGHTS.length)]}`);
}

/* ---------- 個人檔案 / 匯出 ---------- */
function showProfile() {
  const p = me(), n = doneCount();
  $('overlay').innerHTML = `<div class="modal" onclick="if(event.target===this)closeModal()"><div class="box">
    <div style="display:inline-block;background:#dff3fb;border-radius:20px;padding:6px">${avatar(p, p.role, 130)}</div>
    <h2>${esc(p.name)}</h2><div class="muted">${GENDERS[p.gender]}・${AGES[p.age]}・${BODIES[p.body]}　💰 ${p.gold || 0}　議題島 ${n}/${CLUBS.length}</div>
    <h3 style="margin-top:14px">職業裝備（點選可穿戴）</h3><div class="rolebox">
      <div class="rolecard ${!p.role ? 'on' : ''}" onclick="equip(null)" style="cursor:pointer">🙂 <b>一般國民</b><div class="muted">不穿戴任何裝備</div></div>
      ${ROLES.map(r => { const ok = n >= r.need; return `<div class="rolecard ${p.role === r.id ? 'on' : ''} ${ok ? '' : 'lock'}" ${ok ? `onclick="equip('${r.id}')" style="cursor:pointer"` : ''}>${r.icon} <b>${r.name}</b><div class="muted">${ok ? esc(r.desc) : '🔒 完成 ' + r.need + ' 個會所解鎖'}</div></div>`; }).join('')}</div>
    <div class="row" style="justify-content:center;margin-top:16px"><button class="btn ghost" onclick="exportAll()">⬇️ 匯出全部紀錄</button><button class="btn ghost" onclick="logout()">換人登入</button><button class="btn" onclick="closeModal()">關閉</button></div></div></div>`;
}
function equip(id) { me().role = id; save(); renderTop(); showProfile(); if (ui.view === 'map') $('app').innerHTML = viewMap(); }
function logout() { DB.current = null; save(); go('start'); }

function notesText(clubs) {
  const p = me();
  let t = `【幸福哲學國・討論紀錄】\n國民：${p.name}　角色：${roleOf(p) ? roleOf(p).name : '一般國民'}　金幣：${p.gold || 0}\n匯出時間：${new Date().toLocaleString()}\n\n`;
  clubs.forEach(c => {
    const s = (p.clubs || {})[c.id]; if (!s || (!s.msgs.length && !s.team)) return;
    t += `══ ${c.name}：${c.question}\n`;
    if (s.team) t += `小隊：${s.team.name}（${s.team.members.filter(Boolean).join('、')}）\n`;
    s.msgs.forEach(m => { t += (m.who === 'me' ? `[我${m.type ? '・' + { confuse: '困惑', opinion: '意見', consensus: '小組共識' }[m.type] : ''}${m.lens && m.lens !== 'self' ? '・' + (ROLES.find(r => r.id === m.lens) || {}).name + '視角' : ''}] ` : `[${c.chief.name}] `) + m.text + '\n'; });
    t += `狀態：${s.done ? '已完成' : '進行中'}\n\n`;
  });
  return t;
}
function download(name, text) {
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['﻿' + text], { type: 'text/plain;charset=utf-8' })); a.download = name; document.body.appendChild(a); a.click(); a.remove();
}
function exportNotes() { const c = clubById(ui.clubId); download(`${me().name}_${c.name}.txt`, notesText([c])); }
function exportAll() { download(`${me().name}_幸福哲學國紀錄.txt`, notesText(CLUBS)); }

render();
