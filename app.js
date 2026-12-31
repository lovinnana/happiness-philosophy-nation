/* 幸福哲學國 ─ 主程式 */
const STORE = 'happyNation.v1';
let DB = { profiles: {}, current: null };
try { const r = localStorage.getItem(STORE); if (r) DB = JSON.parse(r); } catch (e) {}
const save = () => {
  const p = DB.current && DB.profiles[DB.current]; if (p) p._t = Date.now();   // 記下最後修改時間，給雲端同步用
  try { localStorage.setItem(STORE, JSON.stringify(DB)); } catch (e) {}
  if (p && typeof cloudSave === 'function') cloudSave();
};
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const $ = id => document.getElementById(id);
const me = () => DB.profiles[DB.current];
const allClubs = () => CLUBS.concat(typeof CUSTOM !== 'undefined' ? CUSTOM : []);
const clubById = id => allClubs().find(c => c.id === id);
const mk = c => c.mascot || c.id;

/* ---------- 外觀選項 ---------- */
const GENDERS = ['女生', '男生', '非二元', '不想說'];
const AGES = ['青少年', '青年', '中年', '長者'];
const BODIES = ['纖細', '標準', '壯碩', '圓潤'];
const SKINS = ['#ffe0c7', '#f6c7a0', '#e2a77a', '#c68642', '#9a6236', '#6b4226'];
const HAIR_STYLES = ['短髮', '長髮', '包包頭', '捲髮', '光頭', '雙馬尾'];
const HAIR_COLORS = ['#2b1d14', '#5a3a22', '#a9702c', '#d9a441', '#c94f4f', '#5b6ee1'];
const SHIRTS = ['#4aa3df', '#ef767a', '#7bc67b', '#f4b942', '#9b7ede', '#4a5568'];

function randomDraft() {
  const r = a => Math.floor(Math.random() * a.length);
  return { name: '', gender: 0, age: r(AGES), body: r(BODIES), skin: r(SKINS), hairStyle: r(HAIR_STYLES), hairColor: r(HAIR_COLORS), shirt: r(SHIRTS), eye: r(EYES) };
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
const doneCount = () => allClubs().filter(c => me().clubs && me().clubs[c.id] && me().clubs[c.id].done).length;
const unlocked = () => ROLES.filter(r => doneCount() >= r.need);
const roleOf = p => ROLES.find(r => r.id === p.role);

/* ---------- UI 狀態 ---------- */
let tryOn = {}, shopTab = 'hat';
DB.current = null;   // 每次打開網頁都從有圖片的首頁開始，點自己的角色即可回到國度
let ui = { view: 'start', clubId: null, step: 0 };
let draft = randomDraft();
let scene = 0, autoTimer = null, typer = null, lens = 'self', msgType = 'opinion', typing = false;

function go(view, extra = {}) { if (view === 'island') customAt = 0; stopAuto(); stopTyper(); stopPoll(); resetT(); scene = 0; lens = 'self'; typing = false; tryOn = {}; ui = Object.assign({ view, clubId: null, step: 0 }, extra); render(); window.scrollTo(0, 0); }
function toast(t) {
  const el = document.createElement('div'); el.className = 'toast'; el.textContent = t; document.body.appendChild(el);
  setTimeout(() => el.remove(), Math.max(2600, t.length * 130));
}
function stopAuto() { if (autoTimer) { clearInterval(autoTimer); autoTimer = null; } }
function stopTyper() { if (typer) { clearInterval(typer); typer = null; } }

/* ---------- 版面 ---------- */
function renderTop() {
  const p = DB.current && me();
  if (ui.view === 'start') { $('topbar').innerHTML = ''; return; }   // 首頁已有大標題，左上角不再重複
  if (!p || ui.view === 'create' || ui.view === 'teacher') {
    $('topbar').innerHTML = `<button class="logo" onclick="go('${p ? 'map' : 'start'}')">幸福哲學國</button>`; return;
  }
  const c = ui.clubId ? clubById(ui.clubId) : null;
  let crumbs = `<button onclick="go('map')">國度地圖</button>`;
  if (ui.view === 'island' || c) crumbs += ` › <button onclick="go('island')">幸福議題島</button>`;
  if (c) crumbs += ` › <span>${esc(c.name)}</span>`;
  if (ui.view === 'teacher') crumbs += ` › <span>老師後台</span>`;
  if (ui.view === 'board') crumbs += ` › <span>全島發表牆</span>`;
  if (['play', 'cats', 'riddle'].includes(ui.view)) crumbs += ' › ' + (ui.view === 'play' ? '<span>娛樂休閒島</span>' : '<button onclick="go(\'play\')">娛樂休閒島</button> › <span>' + (ui.view === 'cats' ? '找貓咪' : '哲學小猜謎') + '</span>');
  if (ui.view === 'shop') crumbs += ` › <span>幸福交易所</span>`;
  if (ui.view === 'present') crumbs += ` › <span>發表會所</span>`;
  const r = roleOf(p);
  $('topbar').innerHTML = `<button class="logo" onclick="logout()">幸福哲學國</button><button class="chip btn" onclick="logout()">🏠 回初始頁面</button><div class="crumbs">${crumbs}</div><div class="spacer"></div>
  <span class="chip gold">💰 ${p.gold || 0}</span>
  <button class="chip btn" onclick="showProfile()"><span style="display:inline-block;width:26px;height:30px;overflow:hidden;border-radius:50%;background:#dff3fb">${avatar(p, p.role, 26).replace('<svg ', '<svg style="margin-top:-2px" ')}</span>${esc(p.name)}${r ? ' · ' + r.icon + r.name : ''}</button>`;
}
function render() {
  renderTop(); $('overlay').innerHTML = ''; document.body.classList.toggle('mapview', ui.view === 'map' || ui.view === 'island');
  const v = { start: viewStart, create: viewCreate, map: viewMap, island: viewIsland, club: viewClub, shop: viewShop, board: viewBoard, teacher: viewTeacher, play: viewPlay, cats: viewCats, riddle: viewRiddle, present: viewPresent }[ui.view];
  $('app').innerHTML = v();
  if (ui.view === 'club') afterClub();
  if (ui.view === 'board') startBoardPoll();
  if (['island', 'map', 'board', 'club'].includes(ui.view)) refreshCustom();
}

/* ---------- 開始畫面 ---------- */
function viewStart() {
  const ps = Object.values(DB.profiles);
  return `<div class="rays"></div><div class="hero"><img class="hero-art" src="hero.jpg" alt="幸福哲學國城堡與彩虹"><div class="ttlrow"><span class="spk">✨</span><h1>幸福哲學國</h1><span class="spk">🌸</span></div><div class="sub">✨ 很久很久以前，有一個國度，每座島都藏著一門幸福的功課…… ✨</div></div>
  <div class="card parch">
    ${ps.length ? `<h3>回到國度</h3><div class="profiles">${ps.map(p => `<div class="pcard" onclick="login('${p.id}')">${avatar(p, p.role, 80)}<b>${esc(p.name)}</b><div class="muted">💰 ${p.gold || 0}</div></div>`).join('')}</div><hr style="border:0;border-top:1px solid var(--line)">` : ''}
    <p>${ps.length ? '或是' : ''}成為新國民：</p>
    <button class="btn orange" onclick="newCitizen()">🗝️ 建立我的國民身分</button>
    ${online() ? `<div style="margin-top:14px"><button class="opt teacherbtn" onclick="go('teacher')">🏫 老師後台</button></div>` : ''}
  </div>`;
}
function login(id) { DB.current = id; save(); go('map'); }
function newCitizen() { draft = randomDraft(); go('create'); }

/* ---------- 建立國民 ---------- */
function viewCreate() {
  const sw = (arr, k) => arr.map((c, i) => `<button class="sw ${draft[k] === i ? 'on' : ''}" style="background:${c}" onclick="setD('${k}',${i})" aria-label="${k}${i + 1}"></button>`).join('');
  const op = (arr, k) => arr.map((t, i) => `<button class="opt ${draft[k] === i ? 'on' : ''}" onclick="setD('${k}',${i})">${t}</button>`).join('');
  return `<div class="card parch createcard"><h2>📄 建立你的國民身分</h2><p class="muted">外貌是你自己決定的，沒有標準答案。之後完成任務還能獲得角色裝備！</p>
  <div class="creator"><div class="preview"><div class="cscene">${avatar(draft, null, 230)}</div></div>
  <div>
    <div class="field"><label>姓名（暱稱也可以）</label><input type="text" id="nm" maxlength="10" value="${esc(draft.name)}" oninput="draft.name=this.value" placeholder="例如：小幸福"></div>
    ${online() ? `<div class="field"><label>班級代碼（老師會告訴你，也可以之後再填）</label><input type="text" maxlength="20" value="${esc(draft.classCode || '')}" oninput="draft.classCode=this.value" placeholder="例如：高一3班"></div>` : ''}
    <div class="field"><label>性別</label><div class="opts">${op(GENDERS, 'gender')}</div></div>
    <div class="field"><label>年紀</label><div class="opts">${op(AGES, 'age')}</div></div>
    <div class="field"><label>身形</label><div class="opts">${op(BODIES, 'body')}</div></div>
    <div class="field"><label>膚色</label><div class="opts">${sw(SKINS, 'skin')}</div></div>
    <div class="field"><label>髮型</label><div class="opts">${op(HAIR_STYLES, 'hairStyle')}</div></div>
    <div class="field"><label>髮色${AGES[draft.age] === '長者' ? '（長者自帶銀白色）' : ''}</label><div class="opts">${sw(HAIR_COLORS, 'hairColor')}</div></div>
    <div class="field"><label>眼睛顏色</label><div class="opts">${sw(EYES, 'eye')}</div></div>
    <div class="field"><label>衣服顏色</label><div class="opts">${sw(SHIRTS, 'shirt')}</div></div>
    <div class="row"><button class="btn ghost" onclick="rand()">🎲 隨機</button><button class="btn orange" onclick="createCitizen()">出發！前往幸福哲學國 →</button></div>
  </div></div></div>`;
}
function setD(k, v) { draft[k] = v; render(); }
function rand() { const n = draft.name, g = draft.gender, cc = draft.classCode; draft = randomDraft(); draft.name = n; draft.gender = g; draft.classCode = cc; render(); }
function createCitizen() {
  const name = (draft.name || '').trim();
  if (!name) { toast('請先幫自己取個名字喔'); $('nm').focus(); return; }
  const id = 'p' + Date.now() + Math.random().toString(36).slice(2, 6);
  DB.profiles[id] = Object.assign({ id, gold: 0, role: null, clubs: {}, created: Date.now() }, draft, { name, classCode: (draft.classCode || '').trim().toUpperCase().slice(0, 20) });
  DB.current = id; save(); go('map'); toast('歡迎你，' + name + ' 國民！');
}

/* ---------- 地圖 ---------- */
function viewMap() {
  const p = me(), n = doneCount();
  return `<div class="status">
    <div class="card" style="display:flex;gap:12px;align-items:center"><div style="width:70px;height:84px;overflow:hidden;border-radius:14px;background:#dff3fb">${avatar(p, p.role, 70)}</div><div><b>${esc(p.name)}</b><div class="muted">${GENDERS[p.gender]}・${AGES[p.age]}</div><div class="muted">${roleOf(p) ? roleOf(p).icon + roleOf(p).name : '尚未獲得職業裝備'}</div></div></div>
    <div class="card"><b>💰 金幣 ${p.gold || 0}</b><div class="muted">每完成一個會所 +${GOLD_PER_CLUB}，可到「幸福交易所」換美食</div></div>
    <div class="card"><b>議題島進度 ${n}/${allClubs().length}</b><div class="muted">下一個裝備：${nextRole(n)}</div></div></div>
  <div class="mapwrap">${worldSVG(p)}</div>
  <div class="row" style="justify-content:center;margin-top:12px">${ISLANDS.map(i => `<button class="opt" onclick="travel('${i.id}')">${i.locked ? '🚧' : '📍'} ${i.name}</button>`).join('')}</div>`;
}
function nextRole(n) { const r = ROLES.find(r => n < r.need); return r ? `${r.icon}${r.name}（再完成 ${r.need - n} 個會所）` : '全部取得 🎉'; }

/* ---------- 議題島 ---------- */
function viewIsland() {
  const n = doneCount();
  return `<div class="row" style="justify-content:space-between;margin-bottom:10px"><div class="muted">七個會所各有一位所長。點選會所的房子進入：先看議題由來，再組隊討論，最後把想法告訴所長。</div>${online() ? `<button class="btn orange" onclick="go('board')">📢 全島發表牆</button>` : ''}<span class="chip gold">已完成 ${n}/${allClubs().length}</span></div>
  <div class="mapwrap">${issueIslandSVG(me())}</div>
  <h3 style="margin-top:18px">會所清單</h3><div class="clubs">${CLUBS.map((c, i) => {
    const s = me().clubs[c.id], st = s && s.done ? '<span class="badge done">✅ 已完成</span>' : s && (s.reach > 0 || s.msgs.length) ? '<span class="badge doing">⏳ 進行中</span>' : '<span class="badge">🆕 尚未拜訪</span>';
    return `<button class="club" onclick="go('club',{clubId:'${c.id}'})"><div class="roof" style="background:${c.color}">${c.icon} ${esc(c.name)}</div>
      <div class="body"><div class="cface" style="background:${c.color}33">${mascot(mk(c), 52)}</div><div><b>${i + 1}. ${esc(c.topic)}</b><div class="muted">${esc(c.chief.name)}</div>${st}</div></div></button>`;
  }).join('')}</div>${customClubsHTML()}`;
}
function customClubsHTML() {
  if (!CUSTOM.length) return '';
  return `<h3 style="margin-top:22px">📮 老師的新議題</h3><div class="clubs">${CUSTOM.map(c => {
    const s = me().clubs[c.id], st = s && s.done ? '<span class="badge done">✅ 已完成</span>' : s && (s.reach > 0 || s.msgs.length) ? '<span class="badge doing">⏳ 進行中</span>' : '<span class="badge">🆕 尚未拜訪</span>';
    return `<button class="club" onclick="go('club',{clubId:'${c.id}'})"><div class="roof" style="background:${c.color}">${esc(c.icon)} ${esc(c.name)}</div><div class="body"><div class="cface" style="background:${c.color}33">${mascot(mk(c), 52)}</div><div><b>${esc(c.topic)}</b><div class="muted">${esc(c.chief.name)}</div>${st}</div></div></button>`;
  }).join('')}</div>`;
}

/* ---------- 會所 ---------- */
const STEPS = ['① 迎賓', '② 議題由來', '③ 組隊討論', '④ 和所長對話'];
function viewClub() {
  const c = clubById(ui.clubId), s = clubState(c.id);
  const steps = STEPS.map((t, i) => `<button class="step ${ui.step === i ? 'on' : i < s.reach ? 'ok' : ''}" ${i > s.reach ? 'disabled' : ''} onclick="gotoStep(${i})">${t}</button>`).join('');
  return `<div class="room"><div class="card chiefbox" style="background:linear-gradient(#fff,${c.color}22)">
      <div class="chiefav" style="background:radial-gradient(circle at 35% 30%,#fff,${c.color}66)">${mascot(mk(c), 120)}</div><b>${esc(c.chief.name)}</b><div class="muted">${esc(c.chief.title)}</div>
      <hr style="border:0;border-top:1px solid var(--line)"><div class="muted">${c.icon} 議題</div><div style="font-size:14.5px"><b>${esc(c.question)}</b></div></div>
    <div><div class="steps">${steps}</div><div class="card" id="stage">${stage(c, s)}</div></div></div>`;
}
function gotoStep(i) { stopAuto(); stopTyper(); stopPoll(); ui.step = i; render(); }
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
  ${sceneArt(c, sc, scene)}<div class="stext"><span class="yr">${esc(sc.icon)} ${esc(sc.year)}</span><h3>${esc(sc.title)}</h3><div class="body">${esc(sc.text)}</div></div>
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

function stage2Local(c, s) {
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

function stage3Local(c, s) {
  const mine = s.msgs.filter(m => m.who === 'me').length;
  const avail = [{ id: 'self', name: '我自己', icon: '🙂' }].concat(unlocked());
  if (!avail.find(r => r.id === lens)) lens = 'self';
  const chk = [['看完議題由來', s.storyDone], ['完成組隊', !!s.team], [`留下至少 ${MIN_MSGS} 則想法 (${Math.min(mine, MIN_MSGS)}/${MIN_MSGS})`, mine >= MIN_MSGS]];
  const ready = chk.every(x => x[1]);
  const types = [['confuse', '💭 我的困惑'], ['opinion', '💡 我的意見'], ['consensus', '🤝 小組共識']];
  return `<h2>💬 和${esc(c.chief.name)}對話</h2><p class="muted">把你的困惑或意見寫下來。所長不會直接給答案，而是會<b>挑戰你的想法</b>、引導你想得更深。你也可以換不同的「角色視角」。</p>
  <div class="row" style="margin-bottom:6px"><span class="muted">我要用什麼視角：</span>${avail.map(r => `<button class="opt ${lens === r.id ? 'on' : ''}" onclick="setLens('${r.id}')">${r.icon} ${r.name}</button>`).join('')}</div>
  ${unlocked().length < ROLES.length ? `<div class="muted" style="margin-bottom:6px">🔒 完成更多會所，可以解鎖更多角色視角。</div>` : ''}
  <div class="chat" id="chat">${s.msgs.length ? s.msgs.map(m => msgHTML(m, c)).join('') : `<div class="msg chief"><small>${esc(c.chief.name)}</small>${esc(c.roleQ[lens] || c.core)}</div>`}${typing ? `<div class="typing">${esc(c.chief.name)}思考中……</div>` : ''}</div>
  <div class="row" style="margin:10px 0 6px">${types.map(([k, t]) => `<button class="opt ${msgType === k ? 'on' : ''}" onclick="setType('${k}')">${t}</button>`).join('')}</div>
  <textarea id="inp" rows="3" maxlength="500" placeholder="在這裡寫下你的想法…（Ctrl+Enter 送出）" onkeydown="if(event.key==='Enter'&&(event.ctrlKey||event.metaKey))sendMsg()"></textarea>
  <div class="row" style="margin-top:8px"><button class="btn" onclick="sendMsg()">送出給所長</button><button class="btn ghost" onclick="exportNotes()">⬇️ 匯出我的紀錄</button></div>
  <hr style="border:0;border-top:1px solid var(--line);margin:16px 0"><div class="check">${chk.map(([t, ok]) => `<span class="${ok ? 'ok' : ''}">${ok ? '✅' : '⬜'} ${t}</span>`).join('')}</div>
  ${s.done ? `<span class="badge done">✅ 這個會所已完成（金幣已領取）</span> <button class="btn orange" onclick="goPresent('${c.id}')">🎤 前往發表會所，製作簡報</button>` : `<button class="btn orange" ${ready ? '' : 'disabled'} onclick="finishClub()">🏆 完成會所任務，領取 ${GOLD_PER_CLUB} 金幣</button> <button class="btn ghost" onclick="goPresent('${c.id}')">🎤 直接前往發表會所</button>`}`;
}
function msgHTML(m, c) {
  if (m.who === 'me') return `<div class="msg me"><small>${m.type ? { confuse: '💭 困惑', opinion: '💡 意見', consensus: '🤝 小組共識' }[m.type] : ''}${m.lens && m.lens !== 'self' ? '・' + (ROLES.find(r => r.id === m.lens) || {}).name + '視角' : ''}</small>${esc(m.text)}</div>`;
  return `<div class="msg chief"><small>${esc(c.chief.name)}</small>${esc(m.text)}</div>`;
}
function setLens(id) { lens = id; keepDraft(); }
function setType(k) { msgType = k; keepDraft(); }
function keepDraft() { const v = $('inp') ? $('inp').value : ''; rerenderStage(); $('inp').value = v; scrollChat(); }
function scrollChat() { const ch = $('chat'); if (ch) ch.scrollTop = ch.scrollHeight; }

function sendMsgLocal() {
  const c = clubById(ui.clubId), s = clubState(c.id), t = $('inp').value.trim();
  if (typing) return;
  if (t.length < 4) return toast('多寫一點點吧（至少 4 個字）');
  const n = s.msgs.filter(m => m.who === 'me').length;
  s.msgs.push({ who: 'me', text: t, type: msgType, lens, t: Date.now() }); save();
  typing = true; rerenderStage(); scrollChat();
  const hist = s.msgs.slice(0, -1), t0 = Date.now();
  aiChiefReply(c, msgType, lens, t, n, hist).then(reply => setTimeout(() => { s.msgs.push({ who: 'chief', text: reply, t: Date.now() }); save(); typing = false; if (ui.view === 'club' && ui.step === 3 && ui.clubId === c.id) { rerenderStage(); scrollChat(); } }, Math.max(0, 900 - (Date.now() - t0))));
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
  <div class="row" style="justify-content:center;margin-top:12px"><button class="btn ghost" onclick="closeModal()">留在這裡</button><button class="btn ghost" onclick="go('island')">回議題島</button><button class="btn orange" onclick="goPresent('${c.id}')">🎤 前往發表會所 →</button></div></div></div>`;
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
  startTeamPoll();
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
    <div class="chiefav" style="background:radial-gradient(circle at 35% 30%,#fff,#ffb86e88)">${mascot('shop', 120)}</div><b>${SHOPKEEPER.name}</b><div class="muted">幸福交易所老闆</div>
    <div style="display:inline-block;background:#dff3fb;border-radius:18px;padding:6px;margin-top:8px">${avatar(view, view.role, 170)}</div>
    <div class="chip gold" style="margin-top:6px">💰 ${p.gold || 0}</div></div>
    <div><div class="card"><h2>🏪 幸福交易所</h2><div class="bubble" style="font-size:15px;min-height:0">${esc(SHOPKEEPER.welcome)}</div>
    <div class="row" style="margin:14px 0">${tabs}</div><div class="items">${cards}</div>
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
    ${online() ? `<div style="margin-top:10px"><div class="muted">班級代碼：<b>${esc(p.classCode || '尚未設定')}</b></div>
      <div class="row" style="justify-content:center;margin-top:6px"><input type="text" id="pcc" maxlength="20" value="${esc(p.classCode || '')}" placeholder="輸入新的班級代碼" style="max-width:180px" onkeydown="if(event.key==='Enter')saveProfileClass()"><button class="btn orange" onclick="saveProfileClass()">儲存班級代碼</button></div></div>` : ''}
    <h3 style="margin-top:14px">職業裝備（點選可穿戴）</h3><div class="rolebox">
      <div class="rolecard ${!p.role ? 'on' : ''}" onclick="equip(null)" style="cursor:pointer">🙂 <b>一般國民</b><div class="muted">不穿戴任何裝備</div></div>
      ${ROLES.map(r => { const ok = n >= r.need; return `<div class="rolecard ${p.role === r.id ? 'on' : ''} ${ok ? '' : 'lock'}" ${ok ? `onclick="equip('${r.id}')" style="cursor:pointer"` : ''}>${r.icon} <b>${r.name}</b><div class="muted">${ok ? esc(r.desc) : '🔒 完成 ' + r.need + ' 個會所解鎖'}</div></div>`; }).join('')}</div>
    <div class="row" style="justify-content:center;margin-top:16px"><button class="btn ghost" onclick="exportAll()">⬇️ 匯出全部紀錄</button><button class="btn ghost" onclick="logout()">換人登入</button><button class="btn" onclick="closeModal()">關閉</button></div></div></div>`;
}
function saveProfileClass() {
  const p = me(), v = ($('pcc') ? $('pcc').value : '').trim().toUpperCase().slice(0, 20);
  if (!v) return toast('請輸入班級代碼');
  if (v === p.classCode) return toast('班級代碼沒有變喔');
  if (p.classCode) Object.values(p.clubs || {}).forEach(s => { s.teamId = null; });   // 換班：離開原本的小隊
  p.classCode = v; save(); if (typeof resetT === 'function') resetT();
  toast('已更換班級代碼：' + v); showProfile(); render();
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
    s.msgs.forEach(m => { t += (m.who === 'mate' ? `[${m.name}${m.type ? '・' + { confuse: '困惑', opinion: '意見', consensus: '小組共識' }[m.type] : ''}] ` : m.who === 'me' ? `[我${m.type ? '・' + { confuse: '困惑', opinion: '意見', consensus: '小組共識' }[m.type] : ''}${m.lens && m.lens !== 'self' ? '・' + (ROLES.find(r => r.id === m.lens) || {}).name + '視角' : ''}] ` : `[${c.chief.name}] `) + m.text + '\n'; });
    t += `狀態：${s.done ? '已完成' : '進行中'}\n\n`;
  });
  return t;
}
function download(name, text) {
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['﻿' + text], { type: 'text/plain;charset=utf-8' })); a.download = name; document.body.appendChild(a); a.click(); a.remove();
}
function exportNotes() { const c = clubById(ui.clubId); download(`${me().name}_${c.name}.txt`, notesText([c])); }
function exportAll() { download(`${me().name}_幸福哲學國紀錄.txt`, notesText(allClubs())); }

// 等所有程式（含發表會所 present.js 等）都載入後再畫第一個畫面
if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", () => render()); else setTimeout(() => render(), 0);
