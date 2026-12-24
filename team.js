/* 幸福哲學國 ─ 小隊協作（跨手機）：班級代碼、組隊、共同聊天、自薦隊長、發表牆
   需要 data.js 裡設定 API_BASE；沒設定時自動退回單機版。 */
const online = () => typeof API_BASE === 'string' && !!API_BASE;
const teamOnline = () => online() && !!(me() && me().classCode);
const sid = () => me().id;
const enc = encodeURIComponent;

let T = { list: null, data: null, lastId: 0, msgs: [], err: '', sig: {} };
let pollT = null, picking = false;
let board = { posts: null, club: '', err: '' };
function resetT() { T = { list: null, data: null, lastId: 0, msgs: [], err: '', sig: {} }; picking = false; }
function stopPoll() { if (pollT) { clearInterval(pollT); pollT = null; } }

async function api(path, body) {
  const opt = body ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) } : {};
  let r;
  try { r = await fetch(API_BASE + path, opt); } catch (e) { const er = new Error('連不上伺服器，請檢查網路'); er.status = 0; throw er; }
  const j = await r.json().catch(() => ({}));
  if (!r.ok) { const er = new Error(j.error || '連線失敗'); er.status = r.status; er.data = j; throw er; }
  return j;
}
const who = () => ({ student: sid(), sname: me().name });

/* ---------- 班級代碼 ---------- */
function classCodeForm(msg) {
  return `<h2>🏷️ 班級代碼</h2><p>${esc(msg)}</p><div class="row"><input type="text" id="cc" maxlength="20" placeholder="例如：高一3班" style="max-width:260px" onkeydown="if(event.key==='Enter')saveClassCode()"><button class="btn orange" onclick="saveClassCode()">確定</button></div><p class="muted">同一班的同學要輸入「一模一樣」的代碼（英文字母不分大小寫），才會看到彼此。</p>`;
}
function saveClassCode() {
  const el = $('cc'); const v = (el ? el.value : '').trim().toUpperCase().slice(0, 20);
  if (!v) return toast('請輸入班級代碼');
  me().classCode = v; save(); resetT(); toast('已設定班級代碼：' + v); render();
}
function changeClass() {
  toast('請輸入新的班級代碼（會離開原本的小隊）');
  me().classCode = ''; Object.values(me().clubs || {}).forEach(s => { s.teamId = null; }); save(); resetT(); render();
}

/* ---------- 輪詢 ---------- */
function startTeamPoll() {
  stopPoll();
  if (ui.view !== 'club' || !teamOnline() || ui.step < 2) return;
  tick(); pollT = setInterval(tick, ui.step === 2 ? 4000 : 2500);
}
let ticking = false;
async function tick() {
  if (ticking || ui.view !== 'club') return;
  ticking = true;
  const c = clubById(ui.clubId), s = clubState(c.id);
  try {
    if (!s.teamId) {
      const r = await api(`/api/teams?class=${enc(me().classCode)}&club=${c.id}`); T.list = r.teams; T.err = '';
      if (ui.step === 2) drawTeamArea();
    } else {
      const r = await api(`/api/team/${s.teamId}?since=${T.lastId}`);
      T.data = r; T.err = '';
      if (r.msgs.length) { T.msgs = T.msgs.concat(r.msgs); T.lastId = T.msgs[T.msgs.length - 1].id; }
      syncLocal(s);
      if (ui.step === 2) drawTeamArea(); else if (ui.step === 3) drawChatArea(r.msgs.length > 0);
    }
  } catch (e) {
    if (e.status === 404 && s.teamId) { s.teamId = null; save(); resetT(); toast('這個小隊已經不存在了'); render(); }
    else { T.err = e.message; const el = $('neterr'); if (el) el.textContent = '⚠️ ' + e.message + '（自動重試中）'; }
  } finally { ticking = false; }
}
function syncLocal(s) {
  if (!T.data) return;
  s.team = { name: T.data.team.name, members: T.data.members.map(m => m.name) };
  s.msgs = T.msgs.filter(m => m.kind !== 'sys').map(m => ({ who: m.kind === 'chief' ? 'chief' : (m.student === sid() ? 'me' : 'mate'), name: m.name, text: m.text, type: m.mtype, lens: m.lens }));
  save();
}

/* ---------- 步驟 3：組隊 ---------- */
function stage2(c, s) {
  if (!online()) return stage2Local(c, s);
  const p = me();
  if (!p.classCode) return classCodeForm('先輸入老師給你的班級代碼，才能和不同手機的同學組隊喔！');
  const head = `<h2>🤝 組隊討論（${TEAM_MIN}～${TEAM_MAX} 人）</h2><div class="muted">班級代碼：<b>${esc(p.classCode)}</b>　<button class="opt" onclick="changeClass()">更換</button></div><div id="neterr" class="muted"></div>`;
  if (!s.teamId) {
    return head + `<p>跟同學組成一隊吧！可以<b>加入</b>已經成立的小隊，或<b>成立</b>新的小隊（隊名不能重複）。</p>
    <h3>🔎 本班「${esc(c.name)}」的小隊</h3><div id="teamlist">${teamListHTML()}</div>
    <hr style="border:0;border-top:1px solid var(--line);margin:16px 0"><div id="newteam">${newTeamHTML()}</div>`;
  }
  return head + `<div id="teamroster">${teamRosterHTML(c)}</div>`;
}
const teamsFull = () => !!T.list && T.list.length >= TEAMS_PER_CLUB;
function newTeamHTML() {
  if (teamsFull()) return `<h3>🚫 不能再成立新的小隊</h3><p class="muted">這個議題已經有 ${TEAMS_PER_CLUB} 個小隊了，請加入上面還有空位的小隊（每隊最多 ${TEAM_MAX} 人），或到其他議題的會所組隊。</p>`;
  return `<h3>➕ 成立新的小隊</h3><p class="muted">每個議題最多 ${TEAMS_PER_CLUB} 個小隊（目前 ${T.list ? T.list.length : 0} 隊）。</p>
    <div class="row"><input type="text" id="tn" maxlength="14" placeholder="例如：天平守護隊" style="max-width:260px" onkeydown="if(event.key==='Enter')createTeamOnline()"><button class="btn orange" onclick="createTeamOnline()">成立小隊</button></div>`;
}
function teamListHTML() {
  if (!T.list) return '<div class="muted">載入中……</div>';
  if (!T.list.length) return '<div class="muted">還沒有小隊，成為第一個成立的吧！</div>';
  return T.list.map(t => {
    const n = t.members.length, full = n >= TEAM_MAX, locked = !!t.captain;
    return `<div class="teamcard"><div><b>🛡️ ${esc(t.name)}</b> <span class="badge">${n}/${TEAM_MAX} 人</span>${locked ? ' <span class="badge">已鎖定</span>' : ''}<div class="muted">${t.members.map(esc).join('、')}</div></div>
    <button class="btn ${full || locked ? 'ghost' : ''}" ${full || locked ? 'disabled' : ''} onclick="joinTeamOnline('${t.id}')">${full ? '額滿' : locked ? '已鎖定' : '加入'}</button></div>`;
  }).join('');
}
function rosterChips(d) {
  return d.members.map(m => {
    const cap = d.team.captain === m.student, you = m.student === sid();
    return `<span class="mchip ${cap ? 'cap' : ''}">${cap ? '👑 ' : m.volunteer ? '🙋 ' : ''}${esc(m.name)}${you ? '（你）' : ''}</span>`;
  }).join('');
}
function teamRosterHTML(c) {
  const d = T.data; if (!d) return '<div class="muted">載入小隊中……</div>';
  const n = d.members.length, need = Math.max(0, TEAM_MIN - n);
  return `<div class="teambox"><h3>🛡️ 小隊「${esc(d.team.name)}」 <span class="badge">${n}/${TEAM_MAX} 人</span></h3><div>${rosterChips(d)}</div>
    ${need ? `<p class="muted">還需要 ${need} 位隊員。請同學輸入班級代碼 <b>${esc(me().classCode)}</b>，到「${esc(c.name)} → ③ 組隊討論」選擇「${esc(d.team.name)}」加入。</p>` : '<p class="muted">✅ 人數夠了！可以準備跟所長對話。</p>'}
    ${d.team.captain ? '' : '<button class="btn ghost" onclick="leaveTeamOnline()">離開小隊</button>'}</div>
  <h3 style="margin-top:16px">📋 小隊任務卡：先跟組員討論</h3>${c.tasks.map((x, i) => `<div class="task"><b>${i + 1}</b><div>${esc(x)}</div></div>`).join('')}
  <div class="core">🎯 ${esc(c.core)}</div><div class="row" style="margin-top:14px"><button class="btn orange" onclick="nextFrom(2)">去找所長，一起對話 →</button></div>`;
}
function drawTeamArea() {
  const c = clubById(ui.clubId);
  if ($('teamlist')) { $('teamlist').innerHTML = teamListHTML(); const nf = String(teamsFull()) + (T.list ? T.list.length : '-'); if ($('newteam') && nf !== T.sig.newteam) { const v = $('tn') ? $('tn').value : ''; T.sig.newteam = nf; $('newteam').innerHTML = newTeamHTML(); if ($('tn')) $('tn').value = v; } }
  else if ($('teamroster')) { const sig = JSON.stringify(T.data && [T.data.members, T.data.team.captain]); if (sig !== T.sig.roster) { T.sig.roster = sig; $('teamroster').innerHTML = teamRosterHTML(c); } }
}
async function createTeamOnline() {
  const c = clubById(ui.clubId), s = clubState(c.id), name = ($('tn').value || '').trim();
  if (!name) return toast('請幫小隊取個名字');
  try { const r = await api('/api/team/create', { class: me().classCode, club: c.id, name, ...who() }); enterTeam(s, r.teamId); toast('🎉 小隊成立：' + name); }
  catch (e) { if (e.data && e.data.teamId) enterTeam(s, e.data.teamId); else toast(e.message); }
}
async function joinTeamOnline(id) {
  const c = clubById(ui.clubId), s = clubState(c.id);
  try { const r = await api('/api/team/join', { team: id, ...who() }); enterTeam(s, r.teamId); toast('已加入小隊！'); }
  catch (e) { if (e.data && e.data.teamId) enterTeam(s, e.data.teamId); else { toast(e.message); tick(); } }
}
function enterTeam(s, id) { s.teamId = id; save(); resetT(); stopPoll(); render(); }
async function leaveTeamOnline() {
  if (!await ask('確定要離開這個小隊嗎？')) return;
  const c = clubById(ui.clubId), s = clubState(c.id);
  try { await api('/api/team/leave', { team: s.teamId, student: sid() }); s.teamId = null; s.team = null; s.msgs = []; save(); resetT(); stopPoll(); render(); }
  catch (e) { toast(e.message); }
}

/* ---------- 步驟 4：和所長對話（小隊共用） ---------- */
const MTYPES = { confuse: '💭 困惑', opinion: '💡 意見', consensus: '🤝 小組共識' };
function mineCount() { return T.msgs.filter(m => m.kind === 'me' && m.student === sid()).length; }
function stage3(c, s) {
  if (!online()) return stage3Local(c, s);
  if (!me().classCode || !s.teamId) return `<h2>💬 和${esc(c.chief.name)}對話</h2><p>要先加入小隊，才能和同學一起跟所長對話喔！</p><button class="btn" onclick="gotoStep(2)">去組隊 →</button>`;
  const avail = [{ id: 'self', name: '我自己', icon: '🙂' }].concat(unlocked());
  if (!avail.find(r => r.id === lens)) lens = 'self';
  T.sig = {};
  return `<h2>💬 和${esc(c.chief.name)}對話</h2><p class="muted">小隊的同學都在這裡！大家的發言會即時出現在每個人的手機上，所長會挑戰你們的想法、引導大家往下想。</p><div id="neterr" class="muted"></div>
  <div id="teamhead">${teamHeadHTML(c)}</div>
  <div class="row" style="margin:10px 0 6px"><span class="muted">我要用什麼視角：</span>${avail.map(r => `<button class="opt ${lens === r.id ? 'on' : ''}" onclick="setLens('${r.id}')">${r.icon} ${r.name}</button>`).join('')}</div>
  <div class="chat" id="chat">${chatHTML(c)}</div>
  <div class="row" style="margin:10px 0 6px">${Object.entries(MTYPES).map(([k, t]) => `<button class="opt ${msgType === k ? 'on' : ''}" onclick="setType('${k}')">${t}</button>`).join('')}</div>
  <textarea id="inp" rows="3" maxlength="500" placeholder="在這裡寫下你的想法…（Ctrl+Enter 送出）" onkeydown="if(event.key==='Enter'&&(event.ctrlKey||event.metaKey))sendMsg()"></textarea>
  <div class="row" style="margin-top:8px"><button class="btn" onclick="sendMsg()">送出給小隊與所長</button><button class="btn ghost" onclick="exportNotes()">⬇️ 匯出紀錄</button></div>
  <div id="capbox" class="capbox">${capHTML(c)}</div>
  <hr style="border:0;border-top:1px solid var(--line);margin:16px 0"><div id="checkbox">${checkHTML(c, s)}</div>`;
}
function teamHeadHTML(c) {
  const d = T.data; if (!d) return '<div class="muted">載入小隊中……</div>';
  const mine = d.members.find(m => m.student === sid()) || {}, n = d.members.length, vols = d.members.filter(m => m.volunteer).length;
  let ctl = '';
  if (d.team.captain) ctl = `<div class="muted">👑 本小隊隊長：<b>${esc((d.members.find(m => m.student === d.team.captain) || {}).name || '')}</b>（小隊已鎖定）</div>`;
  else ctl = `<div class="row"><button class="opt ${mine.volunteer ? 'on' : ''}" onclick="toggleVolunteer(${mine.volunteer ? 0 : 1})">${mine.volunteer ? '✋ 取消自薦' : '🙋 我想當隊長'}</button>
    <button class="btn orange" ${n >= TEAM_MIN && !picking ? '' : 'disabled'} onclick="pickCaptain()">${picking ? '🥁 所長思考中……' : '👑 請' + esc(c.chief.name) + '選隊長'}</button></div>
    <div class="muted">${n < TEAM_MIN ? `至少 ${TEAM_MIN} 位隊員到齊才能選隊長（目前 ${n} 位）。` : vols ? `已有 ${vols} 位自薦，任何一位隊員都可以請所長決定。` : '想當隊長的可以按「我想當隊長」；如果都沒人想當，也可以直接請所長從大家中選一位。'}</div>`;
  return `<div class="teambox"><b>🛡️ ${esc(d.team.name)}</b> <span class="badge">${n}/${TEAM_MAX} 人</span><div style="margin:6px 0">${rosterChips(d)}</div>${ctl}</div>`;
}
function chatHTML(c) {
  const out = T.msgs.map(m => {
    if (m.kind === 'sys') return `<div class="msg sys">${esc(m.text)}</div>`;
    if (m.kind === 'chief') return `<div class="msg chief"><small>${esc(m.name || c.chief.name)}</small>${esc(m.text)}</div>`;
    const mine = m.student === sid(), cap = T.data && T.data.team.captain === m.student;
    const tag = (m.mtype ? MTYPES[m.mtype] : '') + (m.lens && m.lens !== 'self' ? '・' + ((ROLES.find(r => r.id === m.lens) || {}).name || '') + '視角' : '');
    return `<div class="msg ${mine ? 'me' : 'mate'}"><small>${cap ? '👑 ' : ''}${esc(m.name)}${mine ? '（你）' : ''}${tag ? '・' + tag : ''}</small>${esc(m.text)}</div>`;
  }).join('');
  return (out || `<div class="msg chief"><small>${esc(c.chief.name)}</small>${esc(c.roleQ.self || c.core)}</div>`) + (typing ? `<div class="typing">${esc(c.chief.name)}思考中……</div>` : '');
}
function capHTML(c) {
  const d = T.data; if (!d) return '';
  const cap = d.team.captain, isCap = cap === sid(), post = d.post;
  const board = `<button class="btn ghost" onclick="go('board')">📢 看全島發表牆</button>`;
  if (!cap) return `<div class="muted">📢 選出隊長後，由隊長整理小隊結論，發表給全島的同學看。</div>`;
  if (isCap) return `<h3>📢 隊長發表區</h3><div class="muted">你是隊長！等大家討論得差不多，把小隊的結論整理好貼出來，全島同學都看得到。${post ? '（你已發表過，可以修改後再次發表）' : ''}</div>
    <textarea id="pub" rows="6" maxlength="1500" placeholder="例如：我們小隊認為…… 理由是…… 我們也想問大家……">${post ? esc(post.text) : ''}</textarea>
    <div class="row" style="margin-top:8px"><button class="opt" onclick="draftPub()">🪄 幫我整理大家的發言</button><button class="btn orange" onclick="publishPost()">📢 ${post ? '更新發表' : '發表給全島看'}</button>${board}</div>`;
  const capName = (d.members.find(m => m.student === cap) || {}).name || '';
  return `<h3>📢 隊長發表區</h3><div class="muted">👑 隊長是「${esc(capName)}」，會代表小隊發表。你可以繼續在上面補充意見，幫隊長整理想法！</div>
    ${post ? `<div class="postcard"><b>✅ 小隊已發表</b><div style="white-space:pre-wrap">${esc(post.text)}</div></div>` : ''}<div class="row" style="margin-top:8px">${board}</div>`;
}
function checkHTML(c, s) {
  const d = T.data, mine = mineCount();
  const chk = [['看完議題由來', s.storyDone], [`小隊到齊（${d ? d.members.length : 0}/${TEAM_MIN} 人以上）`, !!d && d.members.length >= TEAM_MIN], [`留下至少 ${MIN_MSGS} 則想法 (${Math.min(mine, MIN_MSGS)}/${MIN_MSGS})`, mine >= MIN_MSGS]];
  const ready = chk.every(x => x[1]);
  return `<div class="check">${chk.map(([t, ok]) => `<span class="${ok ? 'ok' : ''}">${ok ? '✅' : '⬜'} ${t}</span>`).join('')}</div>
  ${s.done ? `<span class="badge done">✅ 這個會所已完成（金幣已領取）</span> <button class="btn orange" onclick="goPresent('${c.id}')">🎤 前往發表會所，製作簡報</button>` : `<button class="btn orange" ${ready ? '' : 'disabled'} onclick="finishClub()">🏆 完成會所任務，領取 ${GOLD_PER_CLUB} 金幣</button> <button class="btn ghost" onclick="goPresent('${c.id}')">🎤 直接前往發表會所</button>`}`;
}
function drawChatArea(newMsgs) {
  if (ui.step !== 3 || !$('chat')) return;
  const c = clubById(ui.clubId), s = clubState(c.id), d = T.data; if (!d) return;
  const sigs = {
    head: JSON.stringify([d.members, d.team.captain, picking]),
    cap: JSON.stringify([d.team.captain, d.post && d.post.created, d.post ? 1 : 0]),
    chk: JSON.stringify([d.members.length, mineCount(), s.done, s.storyDone])
  };
  if (sigs.head !== T.sig.head) { T.sig.head = sigs.head; $('teamhead').innerHTML = teamHeadHTML(c); }
  if (sigs.cap !== T.sig.cap) { T.sig.cap = sigs.cap; $('capbox').innerHTML = capHTML(c); }
  if (sigs.chk !== T.sig.chk) { T.sig.chk = sigs.chk; $('checkbox').innerHTML = checkHTML(c, s); }
  if (newMsgs || T.sig.typing !== typing) { T.sig.typing = typing; const ch = $('chat'), atBottom = ch.scrollHeight - ch.scrollTop - ch.clientHeight < 60; ch.innerHTML = chatHTML(c); if (atBottom || newMsgs) ch.scrollTop = ch.scrollHeight; }
}
function keepDraft() { const v = $('inp') ? $('inp').value : '', p = $('pub') ? $('pub').value : ''; rerenderStage(); if ($('inp')) $('inp').value = v; if ($('pub')) $('pub').value = p; scrollChat(); }

async function sendMsg() {
  if (!teamOnline()) return sendMsgLocal();
  const c = clubById(ui.clubId), s = clubState(c.id), el = $('inp'), t = el.value.trim();
  if (typing) return;
  if (t.length < 4) return toast('多寫一點點吧（至少 4 個字）');
  const n = mineCount(), type = msgType, ln = lens;
  try {
    await api(`/api/team/${s.teamId}/msg`, { student: sid(), text: t, mtype: type, lens: ln });
    el.value = ''; typing = true; await tick(); drawChatArea(true);
    const t0 = Date.now(), hist = (T.msgs || []).filter(m => m.kind === 'me' || m.kind === 'chief').slice(-7, -1);
    const reply = await aiChiefReply(c, type, ln, t, n, hist);
    setTimeout(async () => {
      try { await api(`/api/team/${s.teamId}/chief`, { student: sid(), chief: c.chief.name, text: reply }); } catch (e) {}
      typing = false; await tick(); drawChatArea(true);
    }, Math.max(0, 900 - (Date.now() - t0)));
  } catch (e) { toast(e.message); }
}
async function toggleVolunteer(on) { const s = clubState(ui.clubId); try { await api(`/api/team/${s.teamId}/volunteer`, { student: sid(), on: !!on }); await tick(); drawChatArea(false); } catch (e) { toast(e.message); } }
async function pickCaptain() {
  const c = clubById(ui.clubId), s = clubState(c.id); if (picking) return;
  picking = true; drawChatArea(false);
  await new Promise(r => setTimeout(r, 1400));
  try { const r = await api(`/api/team/${s.teamId}/pick`, { student: sid(), chief: c.chief.name }); toast('👑 隊長是：' + r.name); }
  catch (e) { toast(e.message); }
  picking = false; await tick(); drawChatArea(true);
}
async function draftPub() {
  const c = clubById(ui.clubId), box = $('pub');
  const mine = T.msgs.filter(m => m.kind === 'me').slice(-10);
  if (!mine.length) return toast('大家還沒有發言喔，先討論一下吧！');
  if (box.value.trim() && !await ask('目前的內容會被取代，確定嗎？')) return;
  box.value = `【${c.name}・小隊討論整理】\n` + mine.map(m => `• ${m.name}：${m.text.length > 90 ? m.text.slice(0, 90) + '…' : m.text}`).join('\n') + '\n\n【我們小隊的結論】\n';
  box.focus();
}
async function publishPost() {
  const s = clubState(ui.clubId), t = ($('pub').value || '').trim();
  if (t.length < 10) return toast('請把討論結果寫完整一點（至少 10 個字）');
  try { await api(`/api/team/${s.teamId}/publish`, { student: sid(), text: t }); toast('📢 已發表到全島發表牆！'); T.sig.cap = null; await tick(); drawChatArea(true); }
  catch (e) { toast(e.message); }
}

/* ---------- 全島發表牆 ---------- */
function viewBoard() {
  const p = me();
  if (!online()) return `<div class="card"><h2>📢 全島發表牆</h2><p>線上功能還沒啟用。</p></div>`;
  if (!p.classCode) return `<div class="card">${classCodeForm('先輸入班級代碼，才能看到你們班的發表牆。')}</div>`;
  const tabs = [['', '全部']].concat(allClubs().map(c => [c.id, c.icon + ' ' + c.name])).map(([k, t]) => `<button class="opt ${board.club === k ? 'on' : ''}" onclick="setBoard('${k}')">${t}</button>`).join('');
  return `<div class="card"><div class="row" style="justify-content:space-between"><h2>📢 全島發表牆</h2><button class="btn ghost" onclick="loadBoard()">🔄 重新整理</button></div>
  <p class="muted">各小隊隊長發表的討論結果。班級代碼：<b>${esc(p.classCode)}</b>　看看其他小隊怎麼想，也可以和自己的想法比一比！</p>
  <div class="row" style="margin:8px 0">${tabs}</div><div id="neterr" class="muted"></div><div id="boardlist">${boardHTML()}</div></div>`;
}
function boardHTML() {
  if (!board.posts) return '<div class="muted">載入中……</div>';
  if (!board.posts.length) return '<div class="muted" style="padding:20px;text-align:center">🕊️ 還沒有小隊發表。第一個站出來的小隊，就是今天的先鋒！</div>';
  return board.posts.map(po => { const c = clubById(po.club) || CLUBS[0];
    return `<div class="postcard" style="border-color:${c.color}"><div class="row" style="justify-content:space-between"><b>${c.icon} ${esc(c.name)}・🛡️ ${esc(po.team_name)}</b><span class="muted">👑 隊長 ${esc(po.author)}・${new Date(po.created).toLocaleString('zh-TW', { hour12: false, month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit' })}</span></div><div class="muted" style="margin:2px 0 6px">${esc(c.topic)}</div><div style="white-space:pre-wrap">${esc(po.text)}</div></div>`; }).join('');
}
async function loadBoard() {
  try { const r = await api(`/api/posts?class=${enc(me().classCode)}&club=${board.club}`); board.posts = r.posts; if ($('boardlist') && ui.view === 'board') $('boardlist').innerHTML = boardHTML(); const el = $('neterr'); if (el) el.textContent = ''; }
  catch (e) { const el = $('neterr'); if (el) el.textContent = '⚠️ ' + e.message; }
}
function setBoard(k) { board.club = k; board.posts = null; render(); }
function startBoardPoll() { stopPoll(); if (!teamOnline()) return; loadBoard(); pollT = setInterval(loadBoard, 8000); }
