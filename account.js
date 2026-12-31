/* 幸福哲學國 ─ 國民帳號：手機號碼當帳號、密碼自己設定（不限格式）
   角色存在雲端（Cloudflare），換手機、換電腦都能用同一個角色；別人沒有密碼就不能進入你的角色。 */
(function () {
  const st = document.createElement('style');
  st.textContent = `
.loginbox{max-width:360px;margin:0 auto;text-align:left}
.loginbox .field{margin-bottom:10px}
.loginbox input[type=tel],.loginbox input[type=password],.loginbox input[type=text]{width:100%;box-sizing:border-box}
.pwrow{display:flex;gap:6px}.pwrow input{flex:1}
.pwrow .eye{flex:none;border:1px solid var(--line);background:#fff;border-radius:10px;padding:0 10px;cursor:pointer;font-size:16px}
.remember{display:flex;gap:6px;align-items:center;font-size:14px;color:#6b5a3a;margin:4px 0 10px}
.acctbox{background:#fff8e6;border:1px dashed #e0c27a;border-radius:14px;padding:12px;margin-bottom:12px;text-align:left}
.legacy .pcard{position:relative}.legacy .pcard .tag{position:absolute;top:4px;right:4px;font-size:11px;background:#ffe08a;border-radius:8px;padding:1px 6px}
.atbl{width:100%;border-collapse:collapse;font-size:14px}.atbl th,.atbl td{border-bottom:1px solid var(--line);padding:6px;text-align:left}.atbl th{background:#fff4d6}
`;
  document.head.appendChild(st);
})();

DB.auth = DB.auth || {};          // { 角色id: { phone, token, synced } }
const cleanPhone = v => String(v || '').replace(/[\s\-()+]/g, '');
const okPhone = v => /^\d{8,15}$/.test(cleanPhone(v));
const maskPhone = v => { v = String(v || ''); return v.length >= 7 ? v.slice(0, 4) + '***' + v.slice(-3) : v; };
const rawSave = () => { try { localStorage.setItem(STORE, JSON.stringify(DB)); } catch (e) {} };
const pwInput = (id, ph, ac, enter) => `<div class="pwrow"><input type="password" id="${id}" maxlength="60" placeholder="${ph}" autocomplete="${ac}" ${enter ? `onkeydown="if(event.key==='Enter')${enter}"` : ''}><button type="button" class="eye" onclick="const i=$('${id}');i.type=i.type==='password'?'text':'password'" aria-label="顯示密碼">👁</button></div>`;

/* ---------- 雲端同步 ---------- */
let syncT = null, expiredWarned = false;
function cloudSave() {
  const p = me(); if (!p || !DB.auth[p.id] || !online()) return;
  clearTimeout(syncT); syncT = setTimeout(() => cloudPush(p.id), 1500);
}
async function cloudPush(id, keepalive) {
  const p = DB.profiles[id], a = DB.auth[id];
  if (!p || !a || !online()) return false;
  if (a.synced && a.synced === p._t) return true;
  const t = p._t;
  try {
    const body = JSON.stringify({ phone: a.phone, token: a.token, profile: p });
    if (keepalive && body.length < 60000) { fetch(API_BASE + '/api/account/save', { method: 'POST', headers: { 'Content-Type': 'text/plain' }, body, keepalive: true }).catch(() => {}); return false; }
    await api('/api/account/save', { phone: a.phone, token: a.token, profile: p });
    if (DB.auth[id]) { DB.auth[id].synced = t; rawSave(); }
    return true;
  } catch (e) {
    if (e.status === 401 && !expiredWarned) { expiredWarned = true; toast('⚠️ 登入已過期，請回首頁重新登入，進度才會存到雲端'); }
    else if (e.status === 413) toast('⚠️ ' + e.message);
    return false;
  }
}
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden' && DB.current) { clearTimeout(syncT); cloudPush(DB.current, true); } });

/* ---------- 首頁：用手機號碼登入 ---------- */
const _viewStartOld = viewStart;
viewStart = function () {
  if (!online()) return _viewStartOld();
  const rem = DB.remember && DB.profiles[DB.remember] && DB.auth[DB.remember] ? DB.profiles[DB.remember] : null;
  const legacy = Object.values(DB.profiles).filter(p => !DB.auth[p.id]);
  return `<div class="rays"></div><div class="hero"><img class="hero-art" src="hero.jpg" alt="幸福哲學國城堡與彩虹"><div class="ttlrow"><span class="spk">✨</span><h1>幸福哲學國</h1><span class="spk">🌸</span></div><div class="sub">✨ 很久很久以前，有一個國度，每座島都藏著一門幸福的功課…… ✨</div></div>
  <div class="card parch">
    <h3>回到國度</h3>
    ${rem ? `<div class="profiles"><div class="pcard" onclick="enterRemembered()">${avatar(rem, rem.role, 80)}<b>${esc(rem.name)}</b><div class="muted">💰 ${rem.gold || 0}</div></div></div>
      <p class="muted" style="margin-top:4px">這台裝置記住了 ${esc(rem.name)}。不是你嗎？<button class="opt" onclick="forgetRemembered()">忘記這個角色</button></p>
      <hr style="border:0;border-top:1px solid var(--line)">` : ''}
    <div class="loginbox">
      <div class="field"><label>📱 手機號碼</label><input type="tel" id="lphone" inputmode="numeric" maxlength="20" placeholder="例如：0912345678" autocomplete="username" onkeydown="if(event.key==='Enter')$('lpass').focus()"></div>
      <div class="field"><label>🔑 密碼</label>${pwInput('lpass', '你自己設定的密碼', 'current-password', 'acctLogin()')}</div>
      <label class="remember"><input type="checkbox" id="lrem"> 這是我自己的手機／電腦，記住我</label>
      <button class="btn" style="width:100%" onclick="acctLogin()" id="lbtn">登入 →</button>
      <p class="muted" style="font-size:13px">忘記密碼？請老師在「老師後台 → 🔑 學生帳號」幫你重設。</p>
    </div>
    <hr style="border:0;border-top:1px solid var(--line)">
    <p>第一次來？成為新國民：</p>
    <button class="btn orange" onclick="newCitizen()">🗝️ 建立我的國民身分</button>
    ${legacy.length ? `<hr style="border:0;border-top:1px solid var(--line)"><h3>📦 這台裝置上的舊角色</h3><p class="muted">這些是還沒設定帳號的角色。點你自己的角色，設定手機號碼和密碼，以後就只有你能進去。</p>
      <div class="profiles legacy">${legacy.map(p => `<div class="pcard" onclick="bindLegacy('${p.id}')"><span class="tag">未設定</span>${avatar(p, p.role, 80)}<b>${esc(p.name)}</b><div class="muted">💰 ${p.gold || 0}</div></div>`).join('')}</div>` : ''}
    <div style="margin-top:14px"><button class="opt teacherbtn" onclick="go('teacher')">🏫 老師後台</button></div>
  </div>`;
};
function enterRemembered() { DB.current = DB.remember; rawSave(); go('map'); }
async function forgetRemembered() {
  const id = DB.remember; DB.remember = null; rawSave();
  if (id && await cloudPush(id)) { delete DB.profiles[id]; delete DB.auth[id]; rawSave(); }
  render();
}
function useProfile(p, auth, remember) {
  DB.profiles[p.id] = p; DB.auth[p.id] = auth;
  if (remember) DB.remember = p.id; else if (DB.remember === p.id) DB.remember = null;
  DB.current = p.id; expiredWarned = false; rawSave();
}
async function acctLogin() {
  const phone = cleanPhone($('lphone').value), pass = $('lpass').value, remember = $('lrem').checked;
  if (!okPhone(phone)) { toast('請輸入正確的手機號碼（只要數字）'); $('lphone').focus(); return; }
  if (!pass) { toast('請輸入密碼'); $('lpass').focus(); return; }
  const b = $('lbtn'); b.disabled = true; b.textContent = '登入中……';
  try {
    const r = await api('/api/account/login', { phone, pass });
    let p = r.profile; const local = DB.profiles[p.id];
    const useLocal = local && (local._t || 0) > (p._t || 0);   // 這台裝置有還沒上傳的新進度
    if (useLocal) p = local;
    useProfile(p, { phone: r.phone, token: r.token, synced: useLocal ? 0 : p._t }, remember);
    if (useLocal) cloudPush(p.id);
    go('map'); toast('歡迎回來，' + p.name + '！');
  } catch (e) { toast(e.message); b.disabled = false; b.textContent = '登入 →'; }
}

/* ---------- 建立國民：加上手機號碼與密碼 ---------- */
const _viewCreateOld = viewCreate;
viewCreate = function () {
  const html = _viewCreateOld();
  if (!online()) return html;
  const acct = `<div class="acctbox"><b>🔐 我的帳號</b><div class="muted" style="font-size:13px">以後用「手機號碼＋密碼」登入，換手機、換電腦都能找回這個角色，別人也進不去。</div>
    <div class="field" style="margin-top:8px"><label>📱 手機號碼（當作帳號）</label><input type="tel" id="cphone" inputmode="numeric" maxlength="20" value="${esc(draft.phone || '')}" oninput="draft.phone=this.value" placeholder="例如：0912345678" autocomplete="username"></div>
    <div class="field"><label>🔑 密碼（自己設定，什麼格式都可以，記得就好）</label><div class="pwrow"><input type="password" id="cpass" maxlength="60" value="${esc(draft.pass || '')}" oninput="draft.pass=this.value" placeholder="自己設定一個密碼" autocomplete="new-password"><button type="button" class="eye" onclick="const i=$('cpass');i.type=i.type==='password'?'text':'password'" aria-label="顯示密碼">👁</button></div></div>
    <label class="remember"><input type="checkbox" id="crem" ${draft.remember ? 'checked' : ''} onchange="draft.remember=this.checked"> 這是我自己的手機／電腦，記住我</label></div>`;
  return html.replace('<div class="field"><label>姓名', acct + '<div class="field"><label>姓名');
};
const _randOld = rand;
rand = function () { const k = { phone: draft.phone, pass: draft.pass, remember: draft.remember }; _randOld(); Object.assign(draft, k); render(); };
const _createOld = createCitizen;
createCitizen = async function () {
  if (!online()) return _createOld();
  const name = (draft.name || '').trim(), phone = cleanPhone(draft.phone), pass = draft.pass || '';
  if (!okPhone(phone)) { toast('請輸入手機號碼當作帳號（只要數字）'); $('cphone').focus(); return; }
  if (!pass) { toast('請自己設定一個密碼'); $('cpass').focus(); return; }
  if (!name) { toast('請先幫自己取個名字喔'); $('nm').focus(); return; }
  const id = 'p' + Date.now() + Math.random().toString(36).slice(2, 6);
  const d = Object.assign({}, draft); delete d.phone; delete d.pass; delete d.remember;
  const p = Object.assign({ id, gold: 0, role: null, clubs: {}, created: Date.now() }, d, { name, classCode: (draft.classCode || '').trim().toUpperCase().slice(0, 20), _t: Date.now() });
  try {
    const r = await api('/api/account/register', { phone, pass, profile: p });
    useProfile(p, { phone: r.phone, token: r.token, synced: p._t }, !!draft.remember);
    draft = randomDraft(); go('map'); toast('歡迎你，' + name + ' 國民！以後用手機號碼和密碼登入喔');
  } catch (e) { toast(e.message); }
};

/* ---------- 舊角色補設定帳號 ---------- */
function bindLegacy(id) {
  const p = DB.profiles[id]; if (!p) return;
  $('overlay').innerHTML = `<div class="modal" onclick="if(event.target===this)closeModal()"><div class="box">
    <div style="display:inline-block;background:#dff3fb;border-radius:18px;padding:6px">${avatar(p, p.role, 100)}</div>
    <h2>幫「${esc(p.name)}」設定帳號</h2><p class="muted">設定好之後，這個角色和所有進度會存到雲端，以後用手機號碼和密碼登入。</p>
    <div class="loginbox">
      <div class="field"><label>📱 手機號碼</label><input type="tel" id="bphone" inputmode="numeric" maxlength="20" placeholder="例如：0912345678" autocomplete="username"></div>
      <div class="field"><label>🔑 密碼（自己設定）</label>${pwInput('bpass', '自己設定一個密碼', 'new-password', "doBindLegacy('" + id + "')")}</div>
      <label class="remember"><input type="checkbox" id="brem"> 這是我自己的手機／電腦，記住我</label>
    </div>
    <div class="row" style="justify-content:center"><button class="btn orange" id="bbtn" onclick="doBindLegacy('${id}')">設定並進入 →</button><button class="btn ghost" onclick="closeModal()">取消</button></div></div></div>`;
  setTimeout(() => $('bphone') && $('bphone').focus(), 50);
}
async function doBindLegacy(id) {
  const p = DB.profiles[id], phone = cleanPhone($('bphone').value), pass = $('bpass').value, remember = $('brem').checked;
  if (!okPhone(phone)) return toast('請輸入正確的手機號碼（只要數字）');
  if (!pass) return toast('請自己設定一個密碼');
  $('bbtn').disabled = true;
  try {
    p._t = p._t || Date.now();
    const r = await api('/api/account/register', { phone, pass, profile: p });
    useProfile(p, { phone: r.phone, token: r.token, synced: p._t }, remember);
    go('map'); toast('設定完成！以後用手機號碼和密碼登入');
  } catch (e) { toast(e.message); if ($('bbtn')) $('bbtn').disabled = false; }
}

/* ---------- 登出：沒勾「記住我」的話，離開後這台裝置就不留你的角色 ---------- */
logout = async function (forget) {
  const id = DB.current;
  if (forget === true && DB.remember === id) DB.remember = null;
  clearTimeout(syncT); DB.current = null; rawSave(); go('start');
  if (id && DB.auth[id] && DB.remember !== id) {
    if (await cloudPush(id)) { delete DB.profiles[id]; delete DB.auth[id]; rawSave(); }
    else toast('⚠️ 進度還沒存到雲端（網路不穩？），下次在這台裝置登入時會再上傳');
  }
};

/* ---------- 個人檔案：顯示帳號、改密碼 ---------- */
const _acShowProfileOld = showProfile;
showProfile = function () {
  _acShowProfileOld();
  const p = me(), a = DB.auth[p.id], box = document.querySelector('#overlay .box'); if (!box) return;
  box.querySelectorAll('button').forEach(b => { if (b.textContent === '換人登入') { b.textContent = '登出'; b.setAttribute('onclick', 'logout(true)'); } });
  if (!a) return;
  const div = document.createElement('div'); div.style.marginTop = '10px';
  div.innerHTML = `<div class="muted">📱 帳號：<b>${esc(maskPhone(a.phone))}</b>　${a.synced === p._t ? '☁️ 進度已存到雲端' : '☁️ 同步中……'}</div>
    <div id="pwbox"><button class="opt" style="margin-top:6px" onclick="showPwForm()">🔑 更改密碼</button></div>`;
  const h3 = box.querySelector('h3'); box.insertBefore(div, h3);
};
function showPwForm() {
  $('pwbox').innerHTML = `<div class="loginbox" style="margin-top:8px"><div class="field">${pwInput('pwold', '舊密碼', 'current-password')}</div><div class="field">${pwInput('pwnew', '新密碼（什麼格式都可以）', 'new-password', 'changePw()')}</div>
    <button class="btn orange" onclick="changePw()">儲存新密碼</button></div>`;
}
async function changePw() {
  const p = me(), a = DB.auth[p.id], old = $('pwold').value, pass = $('pwnew').value;
  if (!old || !pass) return toast('請輸入舊密碼和新密碼');
  try { const r = await api('/api/account/password', { phone: a.phone, token: a.token, old, pass }); a.token = r.token; rawSave(); toast('✅ 密碼已更新'); $('pwbox').innerHTML = '<div class="muted">✅ 密碼已更新</div>'; }
  catch (e) { toast(e.message); }
}

/* ---------- 老師後台：學生帳號（看名單、重設密碼） ---------- */
async function loadTeacherAccts() {
  try { TS.accts = (await api('/api/teacher/students', { class: TS.class, token: TS.token })).students; }
  catch (e) { TS.accts = []; tAuthErr(e); }
  const b = $('tbody'); if (b && TS.tab === 'accts') b.innerHTML = tAcctHTML();
}
function tAcctHTML() {
  if (!TS.accts) return '<div class="muted">載入中……</div>';
  const head = `<div class="row" style="justify-content:space-between;margin:8px 0"><div class="muted">班級代碼 <b>${esc(TS.class)}</b> 共有 <b>${TS.accts.length}</b> 位同學設定了帳號（帳號＝手機號碼）。學生忘記密碼時，按「重設密碼」幫他設一個新的，再告訴他。</div><button class="btn ghost" onclick="loadTeacherAccts()">🔄 重新整理</button></div>`;
  if (!TS.accts.length) return head + '<p class="muted">還沒有同學用這個班級代碼建立帳號。</p>';
  return head + `<table class="atbl"><tr><th>姓名</th><th>手機號碼</th><th>完成會所</th><th>金幣</th><th>最後更新</th><th></th></tr>${TS.accts.map(s => `<tr><td>${esc(s.name)}</td><td>${esc(s.phone)}</td><td>${s.done}</td><td>${s.gold}</td><td>${tTime(s.updated)}</td><td><button class="opt" onclick="tResetPw('${esc(s.phone)}','${esc(s.name).replace(/'/g, '')}')">🔑 重設密碼</button></td></tr>`).join('')}</table>`;
}
function tResetPw(phone, name) {
  $('overlay').innerHTML = `<div class="modal" onclick="if(event.target===this)closeModal()"><div class="box"><h2>🔑 重設 ${esc(name)} 的密碼</h2><p class="muted">手機號碼：${esc(phone)}</p>
    <div class="loginbox"><div class="field"><input type="text" id="tnewpw" maxlength="60" placeholder="新密碼（例如：1234）" onkeydown="if(event.key==='Enter')doResetPw('${phone}')"></div></div>
    <div class="row" style="justify-content:center"><button class="btn orange" onclick="doResetPw('${phone}')">重設</button><button class="btn ghost" onclick="closeModal()">取消</button></div></div></div>`;
  setTimeout(() => $('tnewpw') && $('tnewpw').focus(), 50);
}
async function doResetPw(phone) {
  const pass = $('tnewpw').value; if (!pass) return toast('請輸入新密碼');
  try { await api('/api/teacher/resetpw', { class: TS.class, token: TS.token, phone, pass }); closeModal(); toast('✅ 已重設密碼，請告訴學生新的密碼'); }
  catch (e) { toast(e.message); tAuthErr(e); }
}
