/* 幸福哲學國 ─ 老師後台：登入班級、建立／編輯／刪除自訂主題與議題、管理發表牆
   學生端：依班級代碼載入老師建立的議題（CUSTOM），和內建的會所一樣可以使用。 */
let CUSTOM = [];
let customAt = 0;
const MASCOTS = [['c1', '🦉 貓頭鷹'], ['c2', '🐢 烏龜'], ['c3', '🤖 機器人'], ['c4', '🍙 飯糰'], ['c5', '🌈 彩虹'], ['c6', '🌸 櫻花'], ['c7', '⏰ 小鬧鐘']];
const PALETTE = ['#f4a259', '#e76f51', '#2a9d8f', '#4a90d9', '#7d5ba6', '#e66a9a', '#7bc67b', '#c9a227'];

/* ---------- 把老師填的資料補成完整的「會所」物件 ---------- */
function normTopic(t) {
  const q = t.question || t.topic, tp = t.topic;
  const c = {
    id: t.id, custom: true, mascot: t.mascot || 'c1', name: t.name, topic: tp, icon: t.icon || '📌', color: t.color || '#7d5ba6', question: q,
    chief: { name: t.chief.name, emoji: '', title: t.chief.title || t.name + '所長', welcome: t.chief.welcome || `歡迎來到${t.name}！我是${t.chief.name}。今天的議題是「${tp}」，我不會直接給你答案，但我會問你很多很多問題。準備好了嗎？` },
    note: t.note || '', scenes: t.scenes || [], core: t.core || q, tasks: t.tasks || [],
    views: (t.views && t.views.length ? t.views : [{ tag: '想一想', points: [q] }]).map((v, i) => ({ tag: v.tag, color: ['#e76f51', '#2a9d8f', '#7d5ba6'][i % 3], points: v.points })),
    hints: t.hints && t.hints.length ? t.hints : ['先分清楚：你說的是「事實」，還是「感覺」？', '誰會同意你？誰會反對你？他們各自最在乎什麼？', '這件事跟你的生活，有什麼具體的關係？'],
    follow: t.follow && t.follow.length ? t.follow : ['你的理由背後，最在乎的價值是什麼？', '有人可能反對你，他最有力的理由會是什麼？', '能不能想一個折衷方案，讓雙方都保留一部分？', '十年後回頭看今天的想法，你會改變嗎？為什麼？'],
    keywords: t.keywords || [],
    roleQ: {
      self: `站在你自己的立場，關於「${tp}」，如果現在就要表態，你會怎麼說？最不想放棄的是什麼？`,
      citizen: `身為一般公民，面對「${tp}」，你會怎麼做？身邊的人會怎麼影響你？`,
      rep: `如果你是民意代表，關於「${tp}」，你要不要推動制度改變？可能的好處與代價是什麼？`,
      judge: `如果你是國民法官，遇到與「${tp}」有關的爭議，你會用什麼原則來判斷？`,
      leader: `如果你是領導者，要怎麼讓不同立場的人，在「${tp}」上都願意坐下來談？`
    }
  };
  return c;
}
async function refreshCustom(force) {
  if (!teamOnline()) { if (CUSTOM.length) { CUSTOM = []; } return; }
  if (!force && Date.now() - customAt < 15000) return;
  customAt = Date.now();
  try {
    const r = await api(`/api/topics?class=${enc(me().classCode)}`);
    const next = r.topics.map(normTopic);
    if (JSON.stringify(next) !== JSON.stringify(CUSTOM)) { CUSTOM = next; if (ui.view === 'island' || ui.view === 'map' || ui.view === 'board') render(); }
  } catch (e) { /* 離線時沿用舊資料 */ }
}

/* ---------- 老師後台 ---------- */
let TS = { class: '', token: '', topics: [], edit: null, tab: 'topics', posts: null, msg: '', open: {}, chat: {} };
try { const x = JSON.parse(sessionStorage.getItem('hpn.teacher') || 'null'); if (x && x.token) TS.class = x.class, TS.token = x.token; } catch (e) {}
const tsave = () => { try { sessionStorage.setItem('hpn.teacher', JSON.stringify({ class: TS.class, token: TS.token })); } catch (e) {} };

function viewTeacher() {
  if (!online()) return `<div class="card"><h2>👩‍🏫 老師後台</h2><p>老師後台需要線上服務，目前這個網站尚未啟用線上服務。</p><button class="btn ghost" onclick="go('${DB.current ? 'map' : 'start'}')">回首頁</button></div>`;
  if (!TS.token) return `<div class="card" style="max-width:560px;margin:0 auto"><h2>👩‍🏫 老師後台</h2><p class="muted">登入後可以為你的班級建立自己的主題與議題，學生輸入同一個班級代碼，就會在議題島看到。</p>
    <div class="field"><label>班級代碼</label><input type="text" id="tcls" maxlength="20" value="${esc(TS.class)}" placeholder="例如：高一3班"></div>
    <div class="field"><label>老師密碼（至少 4 個字元）</label><input type="password" id="tpw" maxlength="60" onkeydown="if(event.key==='Enter')teacherLoginUI()"></div>
    <label class="muted" style="display:block;margin:6px 0"><input type="checkbox" id="tnew"> 我是第一次使用，建立這個班級（密碼就是現在輸入的）</label>
    <div class="row"><button class="btn orange" onclick="teacherLoginUI()">登入</button><button class="btn ghost" onclick="go('${DB.current ? 'map' : 'start'}')">回首頁</button></div><div class="muted" id="tmsg">${esc(TS.msg)}</div></div>`;
  const head = `<div class="row" style="justify-content:space-between"><h2>👩‍🏫 老師後台・班級 ${esc(TS.class)}</h2><div class="row"><button class="opt ${TS.tab === 'topics' ? 'on' : ''}" onclick="tTab('topics')">📚 議題管理</button><button class="opt ${TS.tab === 'teams' ? 'on' : ''}" onclick="tTab('teams')">👥 組隊情形與對話</button><button class="opt ${TS.tab === 'posts' ? 'on' : ''}" onclick="tTab('posts')">📢 學生發表</button><button class="opt ${TS.tab === 'accts' ? 'on' : ''}" onclick="tTab('accts')">🔑 學生帳號</button><button class="btn ghost" onclick="teacherLogout()">登出</button></div></div>`;
  return `<div class="card">${head}<div class="muted" id="tmsg">${esc(TS.msg)}</div><div id="tbody">${TS.tab === 'teams' ? tTeamsHTML() : TS.tab === 'accts' ? tAcctHTML() : TS.tab === 'posts' ? tPostsHTML() : TS.edit ? tEditorHTML() : tListHTML()}</div></div>`;
}
function tMsg(m) { TS.msg = m; const e = $('tmsg'); if (e) e.textContent = m; }
async function teacherLoginUI() {
  const cl = ($('tcls').value || '').trim().toUpperCase(), pw = $('tpw').value, create = $('tnew').checked;
  try { const r = await api('/api/teacher/login', { class: cl, pass: pw, create }); TS.class = r.class; TS.token = r.token; TS.msg = r.created ? '✅ 已建立班級，請牢記你的密碼！' : ''; tsave(); await loadTeacherTopics(); render(); }
  catch (e) { tMsg('⚠️ ' + e.message); }
}
function teacherLogout() { TS = { class: TS.class, token: '', topics: [], edit: null, tab: 'topics', posts: null, msg: '', open: {}, chat: {} }; tsave(); render(); }
async function loadTeacherTopics() { try { TS.topics = (await api(`/api/topics?class=${enc(TS.class)}`)).topics; } catch (e) { tMsg('⚠️ ' + e.message); } }
async function tTab(t) { TS.tab = t; TS.edit = null; if (t === 'teams') { TS.teams = null; render(); await loadTeacherTopics(); await loadTeacherTeams(); } else if (t === 'posts') { TS.posts = null; render(); await loadTeacherPosts(); } else if (t === 'accts') { TS.accts = null; render(); await loadTeacherAccts(); } else { await loadTeacherTopics(); render(); } }
function tAuthErr(e) { if (e.status === 401) { TS.token = ''; tsave(); TS.msg = '登入已過期，請重新登入'; render(); } else tMsg('⚠️ ' + e.message); }

function tListHTML() {
  return `<p class="muted">這裡建立的議題，會出現在學生「幸福議題島」的「老師的新議題」區。每個議題都有自己的所長、議題由來、小隊任務，所長也會用「挑戰＋引導」的方式和學生對話。</p>
  <div class="row"><button class="btn orange" onclick="tNew()">➕ 新增議題</button>${BUILTIN_PICK()}</div>
  ${TS.topics.length ? TS.topics.map(t => `<div class="teamcard"><div><b>${esc(t.icon)} ${esc(t.name)}</b>：${esc(t.topic)}<div class="muted">所長 ${esc(t.chief.name)}・${t.scenes.length} 則由來・${t.tasks.length} 項任務</div></div><div class="row"><button class="btn" onclick="tEdit('${t.id}')">編輯</button><button class="btn ghost" onclick="tDelete('${t.id}')">刪除</button></div></div>`).join('') : '<div class="muted" style="padding:16px;text-align:center">還沒有自訂議題。按「新增議題」開始，或先用內建會所當範本。</div>'}`;
}
function BUILTIN_PICK() { return `<select id="tpl" onchange="tFromBuiltin(this.value)"><option value="">📋 用內建會所當範本…</option>${CLUBS.map(c => `<option value="${c.id}">${c.icon} ${esc(c.name)}：${esc(c.topic)}</option>`).join('')}</select>`; }
function blankTopic() { return { name: '', topic: '', icon: '📌', color: PALETTE[TS.topics.length % PALETTE.length], mascot: 'c1', question: '', core: '', chief: { name: '', title: '', welcome: '' }, scenes: [{ year: '', icon: '📖', title: '', text: '' }], views: [{ tag: '', points: [] }, { tag: '', points: [] }], tasks: [], hints: [], follow: [], keywords: [], note: '' }; }
function tNew() { TS.edit = blankTopic(); render(); window.scrollTo(0, 0); }
function tEdit(id) { TS.edit = JSON.parse(JSON.stringify(TS.topics.find(t => t.id === id))); while (TS.edit.views.length < 2) TS.edit.views.push({ tag: '', points: [] }); render(); window.scrollTo(0, 0); }
function tFromBuiltin(id) {
  const c = CLUBS.find(x => x.id === id); if (!c) return;
  const t = blankTopic(), keep = ['name', 'topic', 'icon', 'color', 'question', 'core', 'scenes', 'tasks', 'hints', 'follow', 'keywords', 'note'];
  keep.forEach(k => { t[k] = JSON.parse(JSON.stringify(c[k] === undefined ? t[k] : c[k])); });
  t.name += '（複製）'; t.mascot = c.id; t.chief = { name: c.chief.name, title: c.chief.title, welcome: c.chief.welcome };
  t.views = c.views.filter(v => v.tag !== '追問').slice(0, 2).map(v => ({ tag: v.tag, points: v.points.slice() }));
  while (t.views.length < 2) t.views.push({ tag: '', points: [] });
  TS.edit = t; render(); window.scrollTo(0, 0);
}
async function tDelete(id) {
  const t = TS.topics.find(x => x.id === id);
  if (!await ask(`確定刪除「${t.name}」嗎？\n這個議題底下學生組的小隊、對話與發表都會一起刪除，無法復原。`)) return;
  try { await api('/api/teacher/topic/delete', { class: TS.class, token: TS.token, id }); await loadTeacherTopics(); tMsg('已刪除'); render(); } catch (e) { tAuthErr(e); }
}

/* ---------- 編輯器 ---------- */
const L = a => (a || []).join('\n');
const lines = v => String(v || '').split('\n').map(x => x.trim()).filter(Boolean);
function tEditorHTML() {
  const t = TS.edit;
  const f = (label, key, ph = '', max = 60, hint = '') => `<div class="field"><label>${label}</label><input type="text" maxlength="${max}" value="${esc(t[key] || '')}" placeholder="${esc(ph)}" oninput="TS.edit.${key}=this.value">${hint ? `<div class="muted">${hint}</div>` : ''}</div>`;
  const ta = (label, get, set, rows, ph, hint) => `<div class="field"><label>${label}</label><textarea rows="${rows}" placeholder="${esc(ph || '')}" oninput="${set}">${esc(get)}</textarea>${hint ? `<div class="muted">${hint}</div>` : ''}</div>`;
  return `<div class="row" style="justify-content:space-between"><h3>${t.id ? '✏️ 編輯議題' : '➕ 新增議題'}</h3><button class="btn ghost" onclick="tCancel()">← 回到列表</button></div>
  <div class="teambox"><b>① 基本資料</b>
    ${f('會所名稱', 'name', '例如：自由會所', 12)}${f('議題標題', 'topic', '例如：手機該不該在校園使用', 40)}
    ${ta('核心問題（學生會看到，也是所長一直追問的主軸）', t.question, 'TS.edit.question=this.value', 2, '例如：學校應該禁止學生在校園使用手機嗎？', '好的核心問題：沒有標準答案、不同立場都有道理、和學生生活有關。')}
    <div class="row"><div class="field"><label>圖示（一個表情符號）</label><input type="text" maxlength="4" style="width:80px" value="${esc(t.icon)}" oninput="TS.edit.icon=this.value"></div>
    <div class="field"><label>代表色</label><div class="opts">${PALETTE.map(c => `<button class="sw ${t.color === c ? 'on' : ''}" style="background:${c}" onclick="TS.edit.color='${c}';tRe()"></button>`).join('')}</div></div></div></div>
  <div class="teambox"><b>② 所長</b>
    <div class="field"><label>所長造型</label><div class="opts">${MASCOTS.map(([k, n]) => `<button class="opt ${t.mascot === k ? 'on' : ''}" onclick="TS.edit.mascot='${k}';tRe()">${n}</button>`).join('')}</div></div>
    <div class="field"><label>所長名字</label><input type="text" maxlength="10" placeholder="例如：自所長" value="${esc(t.chief.name)}" oninput="TS.edit.chief.name=this.value"></div>
    <div class="field"><label>所長稱號（可留空）</label><input type="text" maxlength="20" value="${esc(t.chief.title)}" oninput="TS.edit.chief.title=this.value"></div>
    ${ta('迎賓歡迎詞（可留空，會自動產生）', t.chief.welcome, 'TS.edit.chief.welcome=this.value', 3, '')}</div>
  <div class="teambox"><b>③ 議題由來（學生會一頁一頁看）</b><div class="muted">用時間軸說明這個議題怎麼來的：事件、研究、爭論。至少 1 則。</div>
    ${t.scenes.map((s, i) => `<div class="teamcard" style="display:block"><div class="row"><input type="text" style="width:130px" maxlength="20" placeholder="時間（如 2019 年）" value="${esc(s.year)}" oninput="TS.edit.scenes[${i}].year=this.value"><input type="text" style="width:60px" maxlength="4" value="${esc(s.icon)}" oninput="TS.edit.scenes[${i}].icon=this.value"><input type="text" style="flex:1;min-width:140px" maxlength="40" placeholder="標題" value="${esc(s.title)}" oninput="TS.edit.scenes[${i}].title=this.value"><button class="btn ghost" onclick="tSceneDel(${i})">🗑️</button></div>
    <textarea rows="3" maxlength="400" placeholder="這一幕發生了什麼事？（400 字內）" oninput="TS.edit.scenes[${i}].text=this.value">${esc(s.text)}</textarea></div>`).join('')}
    <button class="btn ghost" onclick="tSceneAdd()">➕ 新增一則</button></div>
  <div class="teambox"><b>④ 各方立場（讓學生看見不同觀點）</b>
    ${t.views.map((v, i) => `<div class="field"><label>立場 ${i + 1} 的名稱（例如：贊成禁止／反對禁止）</label><input type="text" maxlength="10" value="${esc(v.tag)}" oninput="TS.edit.views[${i}].tag=this.value"><textarea rows="3" placeholder="這個立場的理由，一行一個" oninput="TS.edit.views[${i}].points=lines(this.value)">${esc(L(v.points))}</textarea></div>`).join('')}
    <div class="muted">⚔️ 所長挑戰學生時，會拿「另一個立場」的理由來反駁他，所以請把兩邊最有力的理由都寫進去。</div></div>
  <div class="teambox"><b>⑤ 小隊任務與所長的引導</b>
    ${ta('小隊任務卡（一行一項，建議 5 項）', L(t.tasks), 'TS.edit.tasks=lines(this.value)', 6, '每人寫下…\n訪問一位…\n列出三個…')}
    ${ta('引導提示（所長會輪流拿來引導學生往下想，一行一則）', L(t.hints), 'TS.edit.hints=lines(this.value)', 4, '試著分開想：這是「事實」還是「感覺」？', '留空會使用通用的引導題。')}
    ${ta('所長的追問題（一行一則）', L(t.follow), 'TS.edit.follow=lines(this.value)', 4, '有人可能反對你，他最有力的理由是什麼？', '留空會使用通用追問。')}
    ${ta('關鍵字回應（進階，可留空。格式：關鍵字1,關鍵字2=所長的追問）', (t.keywords || []).map(k => k.k.join(',') + '=' + k.r).join('\n'), 'TS.edit.keywords=tKw(this.value)', 3, '手機,通訊=你提到手機，手機對你來說是工具、還是陪伴？')}
    ${ta('給學生的備註（可留空）', t.note, 'TS.edit.note=this.value', 2, '')}</div>
  <div class="row" style="margin-top:12px"><button class="btn orange" onclick="tSave()">💾 儲存議題</button><button class="btn ghost" onclick="tCancel()">取消</button></div>`;
}
function tKw(v) { return lines(v).map(l => { const i = l.indexOf('='); return i < 1 ? null : { k: l.slice(0, i).split(/[,，、]/).map(x => x.trim()).filter(Boolean), r: l.slice(i + 1).trim() }; }).filter(x => x && x.k.length && x.r); }
function tRe() { const y = window.scrollY; render(); window.scrollTo(0, y); }
function tSceneAdd() { TS.edit.scenes.push({ year: '', icon: '📖', title: '', text: '' }); tRe(); }
function tSceneDel(i) { TS.edit.scenes.splice(i, 1); if (!TS.edit.scenes.length) TS.edit.scenes.push({ year: '', icon: '📖', title: '', text: '' }); tRe(); }
function tCancel() { TS.edit = null; render(); }
async function tSave() {
  const t = JSON.parse(JSON.stringify(TS.edit)); t.views = t.views.filter(v => v.tag && v.points.length);
  if (!t.name.trim() || !t.topic.trim() || !t.question.trim() || !t.chief.name.trim()) return toast('請填寫：會所名稱、議題標題、核心問題、所長名字');
  try { await api('/api/teacher/topic', { class: TS.class, token: TS.token, topic: t }); TS.edit = null; await loadTeacherTopics(); tMsg('✅ 已儲存！學生重新整理議題島就會看到。'); render(); window.scrollTo(0, 0); }
  catch (e) { tAuthErr(e); }
}

/* ---------- 學生發表管理 ---------- */
function tPostsHTML() {
  if (!TS.posts) return '<div class="muted">載入中……</div>';
  if (!TS.posts.length) return '<div class="muted" style="padding:16px;text-align:center">還沒有小隊發表。</div>';
  return TS.posts.map(po => { const c = clubById(po.club) || (TS.topics.find(x => x.id === po.club) && normTopic(TS.topics.find(x => x.id === po.club))) || CLUBS[0];
    return `<div class="postcard"><div class="row" style="justify-content:space-between"><b>${esc(c.icon)} ${esc(c.name)}・🛡️ ${esc(po.team_name)}</b><span class="muted">👑 ${esc(po.author)}</span></div><div style="white-space:pre-wrap;margin:6px 0">${esc(po.text)}</div><button class="btn ghost" onclick="tDelPost(${po.id})">🗑️ 刪除這則發表</button></div>`; }).join('');
}
async function loadTeacherPosts() { try { TS.posts = (await api(`/api/posts?class=${enc(TS.class)}&club=`)).posts; await loadTeacherTopics(); const b = $('tbody'); if (b && TS.tab === 'posts') b.innerHTML = tPostsHTML(); } catch (e) { tMsg('⚠️ ' + e.message); } }
async function tDelPost(id) { if (!await ask('確定刪除這則發表嗎？')) return; try { await api('/api/teacher/post/delete', { class: TS.class, token: TS.token, id }); await loadTeacherPosts(); } catch (e) { tAuthErr(e); } }

/* ---------- 組隊情形與各隊對話 ---------- */
TS.open = {}; TS.chat = {};
async function loadTeacherTeams() {
  try { TS.teams = await api('/api/teacher/teams', { class: TS.class, token: TS.token }); TS.teamsAt = Date.now(); }
  catch (e) { TS.teams = { teams: [] }; tAuthErr(e); }
  const b = $('tbody'); if (b && TS.tab === 'teams') b.innerHTML = tTeamsHTML();
}
const tTime = t => t ? new Date(t).toLocaleString('zh-TW', { month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit' }) : '—';
function tTeamsHTML() {
  if (!TS.teams) return '<div class="muted">載入中……</div>';
  const R = TS.teams, all = R.teams || [], per = R.perClub || 2, max = R.max || 5, min = R.min || 3;
  const clubs = [...CLUBS, ...TS.topics.map(normTopic)];
  const total = all.reduce((a, t) => a + t.members.length, 0);
  const ST = { forming: ['組隊中', '#f4a259'], captain: ['已選隊長', '#4a90d9'], published: ['已發表', '#2a9d8f'] };
  const head = `<div class="row" style="justify-content:space-between;margin:8px 0"><div class="muted">全班共 <b>${all.length}</b> 個小隊、<b>${total}</b> 位同學已組隊。每隊 ${min}～${max} 人（${min} 人以上即可請所長選隊長；選出隊長後，沒額滿仍可加入），每個議題最多 ${per} 隊。<br>更新時間：${tTime(TS.teamsAt)}</div><button class="btn ghost" onclick="loadTeacherTeams()">🔄 重新整理</button></div>`;
  return head + clubs.map(c => {
    const ts = all.filter(t => t.club === c.id), full = ts.length >= per;
    return `<div class="teambox" style="border-left:6px solid ${c.color || '#7d5ba6'}"><div class="row" style="justify-content:space-between"><b>${esc(c.icon)} ${esc(c.name)}：${esc(c.topic)}</b><span class="badge" style="${full ? 'background:#ffe0e0' : ''}">${ts.length}/${per} 隊${full ? '・已額滿' : ''}・${ts.reduce((a, t) => a + t.members.length, 0)} 人</span></div>
      ${ts.length ? ts.map(t => { const st = ST[t.status] || ST.forming, open = TS.open[t.id];
        return `<div class="teamcard" style="display:block"><div class="row" style="justify-content:space-between"><div><b>🛡️ ${esc(t.name)}</b> <span class="badge">${t.members.length}/${max} 人</span> <span class="badge" style="background:${st[1]}22;color:${st[1]}">${st[0]}</span>${t.members.length < min ? ' <span class="badge" style="background:#fff3cd">還差 ' + (min - t.members.length) + ' 人</span>' : ''}
          <div class="muted">隊員：${t.members.map(m => esc(m) + (m === t.captain ? ' 👑' : '')).join('、') || '—'}</div>
          <div class="muted">💬 同學發言 ${t.student} 則・所長回話 ${t.chief} 則・最後活動 ${tTime(t.last)}</div></div>
          <button class="btn ${open ? 'ghost' : ''}" onclick="tToggleChat('${t.id}')">${open ? '收起對話' : '📜 查看對話'}</button></div>
          ${open ? '<div id="tchat-' + t.id + '">' + tChatHTML(t.id) + '</div>' : ''}</div>`; }).join('') : '<div class="muted" style="padding:6px 0">還沒有小隊。</div>'}</div>`;
  }).join('');
}
function tChatHTML(id) {
  const d = TS.chat[id]; if (!d) return '<div class="muted">載入對話中……</div>';
  if (!d.msgs.length) return '<div class="muted">還沒有對話。</div>';
  const TY = { confuse: '💭 困惑', opinion: '💡 意見', consensus: '🤝 小組共識' };
  return `<div style="max-height:460px;overflow:auto;background:#fafaff;border-radius:12px;padding:10px;margin-top:8px">${d.msgs.map(m => {
    if (m.kind === 'sys') return `<div class="muted" style="text-align:center;font-size:13px;margin:6px 0">${esc(m.text)}</div>`;
    const me = m.kind === 'me';
    return `<div style="margin:8px 0;${me ? '' : 'padding-left:18px'}"><div class="muted" style="font-size:12px">${me ? '🧑‍🎓 ' : '🦉 '}<b>${esc(m.name)}</b>${me && m.mtype ? '・' + (TY[m.mtype] || '') : ''}${me && m.lens && m.lens !== 'self' ? '・' + esc((ROLES.find(r => r.id === m.lens) || {}).name || m.lens) + '視角' : ''}・${tTime(m.created)}</div><div style="white-space:pre-wrap;background:${me ? '#fff' : '#eef6ff'};border-radius:10px;padding:8px 10px">${esc(m.text)}</div></div>`;
  }).join('')}${d.post ? `<div style="margin-top:10px;padding:10px;border-radius:10px;background:#e8f8f3"><b>📢 隊長 ${esc(d.post.author)} 的發表</b><div style="white-space:pre-wrap">${esc(d.post.text)}</div></div>` : ''}</div>`;
}
async function tToggleChat(id) {
  TS.open[id] = !TS.open[id];
  const b = $('tbody'); if (b) b.innerHTML = tTeamsHTML();
  if (!TS.open[id]) return;
  try { TS.chat[id] = await api('/api/teacher/team', { class: TS.class, token: TS.token, id }); } catch (e) { TS.open[id] = false; tAuthErr(e); }
  const el = $('tchat-' + id); if (el) el.innerHTML = tChatHTML(id);
}
