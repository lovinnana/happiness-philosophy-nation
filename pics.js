/* 幸福哲學國 ─ 水彩人物（24 位可選角色）：取代程式繪製的 Q 版國民 */
(function () {
  const st = document.createElement('style');
  st.textContent = `
.pgrid{display:grid;grid-template-columns:repeat(6,1fr);gap:8px}
.pk{border:2px solid #e7d3a1;background:linear-gradient(180deg,#e8f6fc,#fffaf0);border-radius:14px;padding:4px 2px 0;cursor:pointer;line-height:0;transition:transform .15s,box-shadow .15s}
.pk img{width:100%;height:128px;object-fit:contain;object-position:center bottom}
.pk:hover{transform:translateY(-3px);box-shadow:0 6px 12px rgba(120,90,30,.25)}
.pk.on{border-color:#ff9a3c;background:linear-gradient(180deg,#fff2d2,#ffe2a8);box-shadow:0 0 0 3px rgba(255,154,60,.35)}
.pk .nm{display:block;font-size:11px;line-height:1.5;color:#6b4a14;font-weight:700;padding:2px 0 3px}
.creator .preview .cscene{display:flex;align-items:flex-end;justify-content:center}
@media(max-width:700px){.pgrid{grid-template-columns:repeat(4,1fr)}}
`;
  document.head.appendChild(st);
})();

/* [名字, 性別(0女1男2非二元), 年紀(0青少年1青年2中年3長者), 身形(0纖細1標準2壯碩3圓潤)] ─ 檔名 chars/c01.png … c24.png */
const PICS = [
  ['雙馬尾', 0, 0, 1], ['橘衫大叔', 1, 2, 2], ['綠毛衣', 0, 2, 3], ['金髮背心', 1, 0, 1], ['藍衫爺爺', 1, 3, 2], ['紫髮開衫', 0, 1, 0],
  ['紫洋裝', 0, 0, 0], ['藍衫青年', 1, 1, 1], ['黃毛衣', 2, 2, 3], ['光頭粉衫', 2, 1, 0], ['綠帽T', 1, 0, 1], ['銀髮奶奶', 0, 3, 1],
  ['粉衫阿嬤', 0, 3, 1], ['綠開衫', 0, 0, 0], ['藍衫大叔', 1, 2, 2], ['揮手少年', 1, 1, 1], ['橘外套', 1, 0, 3], ['長捲髮', 0, 1, 1],
  ['背心爺爺', 1, 3, 2], ['藍洋裝', 0, 0, 0], ['藍襯衫', 1, 0, 1], ['鵝黃開衫', 0, 0, 1], ['綠襯衫', 1, 1, 1], ['粉毛衣', 0, 1, 1]
];
const picSrc = i => 'chars/c' + String(i + 1).padStart(2, '0') + '.png';
const PIC_SHOP = { hat: [100, 20, 34], glasses: [100, 44, 28], skirt: [62, 176, 30], bag: [152, 154, 34], phone: [148, 178, 24] };

const _avatarOld = window.avatar;
window.avatar = function (p, roleId, size = 160) {
  if (p == null || p.pic == null || !PICS[p.pic]) return _avatarOld(p, roleId, size);
  const small = size < 100, W = p.worn || {}, em = (x, y, s, ch) => `<text x="${x}" y="${y + s * 0.35}" font-size="${s}" text-anchor="middle">${ch}</text>`;
  let ov = '';
  Object.keys(PIC_SHOP).forEach(slot => {
    const it = SHOP.find(i => i.id === W[slot]); if (!it) return;
    const [x, y, s] = PIC_SHOP[slot]; ov += em(x, y, s, it.icon);
  });
  const role = ROLES.find(r => r.id === roleId);
  if (role) {
    if (roleId === 'leader' && !W.hat) ov += em(100, 8, small ? 30 : 34, '👑');
    const [cx, cy, r] = small ? [130, 80, 10] : [154, 232, 17];
    ov += `<circle cx="${cx}" cy="${cy}" r="${r}" fill="#fff8e6" stroke="#e2c98e" stroke-width="2"/>` + em(cx, cy, r * 1.15, role.icon);
  }
  const vb = small ? '65 0 70 91' : '0 0 200 260';
  return `<svg viewBox="${vb}" width="${size}" height="${size * 1.3}" role="img" aria-label="頭像">
    ${small ? '' : '<ellipse cx="100" cy="253" rx="52" ry="5" fill="#000" opacity=".1"/>'}
    <image href="${picSrc(p.pic)}" x="13.3" y="0" width="173.4" height="260" preserveAspectRatio="xMidYMax meet"/>${ov}</svg>`;
};

function applyPic(d, i) { const m = PICS[i]; d.pic = i; d.gender = m[1]; d.age = m[2]; d.body = m[3]; }
function randomDraft() {
  const r = a => Math.floor(Math.random() * a.length);
  const d = { name: '', gender: 0, age: 0, body: 1, skin: r(SKINS), hairStyle: r(HAIR_STYLES), hairColor: r(HAIR_COLORS), shirt: r(SHIRTS), eye: r(EYES) };
  applyPic(d, r(PICS)); return d;
}
function setPic(i) { applyPic(draft, i); render(); }
function rand() { const n = draft.name, cc = draft.classCode; draft = randomDraft(); draft.name = n; draft.classCode = cc; render(); }
const picGrid = (cur, fn) => `<div class="pgrid">${PICS.map((m, i) => `<button class="pk ${cur === i ? 'on' : ''}" onclick="${fn}(${i})" aria-label="${m[0]}"><img src="${picSrc(i)}" alt="${m[0]}" loading="lazy"><span class="nm">${m[0]}</span></button>`).join('')}</div>`;

function viewCreate() {
  if (draft.pic == null) applyPic(draft, Math.floor(Math.random() * PICS.length));
  return `<div class="card parch createcard"><h2>📄 建立你的國民身分</h2><p class="muted">選一位喜歡的角色代表你。外貌是你自己決定的，沒有標準答案。之後完成任務還能獲得角色裝備！</p>
  <div class="creator"><div class="preview"><div class="cscene">${avatar(draft, null, 230)}</div></div>
  <div>
    <div class="field"><label>姓名（暱稱也可以）</label><input type="text" id="nm" maxlength="10" value="${esc(draft.name)}" oninput="draft.name=this.value" placeholder="例如：小幸福"></div>
    ${online() ? `<div class="field"><label>班級代碼（老師會告訴你，也可以之後再填）</label><input type="text" maxlength="20" value="${esc(draft.classCode || '')}" oninput="draft.classCode=this.value" placeholder="例如：高一3班"></div>` : ''}
    <div class="field"><label>選擇角色（共 ${PICS.length} 位）</label>${picGrid(draft.pic, 'setPic')}</div>
    <div class="row"><button class="btn ghost" onclick="rand()">🎲 隨機</button><button class="btn orange" onclick="createCitizen()">出發！前往幸福哲學國 →</button></div>
  </div></div></div>`;
}

/* 個人檔案：換角色 */
const _showProfileOld = window.showProfile;
window.showProfile = function () {
  _showProfileOld();
  const h = document.querySelector('#overlay .box h2');
  if (h) h.insertAdjacentHTML('afterend', `<button class="opt" style="margin:4px 0" onclick="pickLook()">🎭 換角色</button>`);
};
function pickLook() {
  const p = me();
  $('overlay').innerHTML = `<div class="modal" onclick="if(event.target===this)closeModal()"><div class="box" style="max-width:720px"><h2>🎭 選擇你的角色</h2>${picGrid(p.pic, 'chooseLook')}
  <div class="row" style="justify-content:center;margin-top:12px"><button class="btn ghost" onclick="closeModal()">取消</button></div></div></div>`;
}
function chooseLook(i) { applyPic(me(), i); save(); closeModal(); render(); toast('已換成新角色！'); }
