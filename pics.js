/* 幸福哲學國 ─ 水彩人物（46 位可選角色）：取代程式繪製的 Q 版國民 */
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

/* [名字, 性別(0女1男2非二元), 年紀(0青少年1青年2中年3長者), 身形(0纖細1標準2壯碩3圓潤)] ─ 檔名 chars/c01.png … c46.png */
const PICS = [
  ['雙馬尾', 0, 0, 1], ['橘衫大叔', 1, 2, 2], ['綠毛衣', 0, 2, 3], ['金髮背心', 1, 0, 1], ['藍衫爺爺', 1, 3, 2], ['紫髮開衫', 0, 1, 0],
  ['紫洋裝', 0, 0, 0], ['藍衫青年', 1, 1, 1], ['黃毛衣', 2, 2, 3], ['光頭粉衫', 2, 1, 0], ['綠帽T', 1, 0, 1], ['銀髮奶奶', 0, 3, 1],
  ['粉衫阿嬤', 0, 3, 1], ['綠開衫', 0, 0, 0], ['藍衫大叔', 1, 2, 2], ['揮手少年', 1, 1, 1], ['橘外套', 1, 0, 3], ['長捲髮', 0, 1, 1],
  ['背心爺爺', 1, 3, 2], ['藍洋裝', 0, 0, 0], ['藍襯衫', 1, 0, 1], ['鵝黃開衫', 0, 0, 1], ['綠襯衫', 1, 1, 1], ['粉毛衣', 0, 1, 1],
  ['綠開衫爸爸', 1, 2, 1], ['紅毛衣老師', 0, 2, 1], ['藍背心爺爺', 1, 3, 2], ['圍巾奶奶', 0, 3, 1], ['紫衫寫字板', 0, 1, 1], ['紫衫抱書', 0, 1, 1], ['紫衫指點', 0, 1, 1], ['紫衫粉紗裙', 0, 1, 1], ['背包老師', 1, 1, 1], ['粉衫馬尾', 0, 1, 1], ['哨子教練', 1, 1, 1], ['工作證姐姐', 0, 2, 1], ['灰背心男孩', 1, 0, 1], ['粉帽T女孩', 0, 0, 1], ['棒球外套男孩', 1, 0, 1], ['水手服女孩', 0, 0, 0], ['黃開衫男孩', 1, 0, 0], ['吊帶褲女孩', 0, 0, 1], ['牛仔外套男孩', 1, 0, 1], ['包包頭女孩', 0, 0, 1], ['黃Polo男孩', 1, 0, 3], ['麻花辮女孩', 0, 0, 0]
];
/* 已隱藏（不再出現在選單，但舊資料仍能顯示）：紫衫寫字板、抱書、指點 */
const PIC_HIDE = new Set([28, 29, 30]);
const picSrc = i => 'chars/c' + String(i + 1).padStart(2, '0') + '.png';
const PIC_SHOP = { hat: [100, 20, 34], glasses: [100, 44, 28], skirt: [62, 176, 30], bag: [152, 154, 34], phone: [148, 178, 24] };
/* 各角色的臉／身體位置（圖片 360×540 座標）：[頭中心x, 腰中心x, 腰寬, 肩中心x, 肩寬] */
const PIC_GEO = [[179, 178, 199, 177, 189], [178, 183, 192, 175, 70], [187, 178, 151, 188, 104], [198, 190, 161, 196, 83], [181, 184, 233, 181, 88], [175, 180, 175, 184, 136], [184, 183, 151, 177, 120], [173, 171, 189, 177, 65], [178, 176, 187, 185, 105], [189, 186, 161, 193, 44], [178, 182, 172, 180, 74], [174, 181, 203, 173, 119], [183, 179, 169, 181, 126], [186, 185, 175, 186, 95], [179, 180, 217, 185, 73], [189, 203, 147, 192, 75], [189, 182, 240, 186, 128], [181, 186, 136, 175, 158], [177, 185, 239, 177, 127], [176, 179, 140, 180, 131], [186, 187, 123, 183, 47], [176, 181, 106, 178, 43], [180, 174, 125, 188, 115], [189, 182, 104, 193, 80], [181, 180, 130, 181, 100], [154, 180, 130, 154, 100], [196, 180, 130, 196, 100], [193, 180, 130, 193, 100], [181, 180, 130, 181, 100], [166, 180, 130, 166, 100], [189, 180, 130, 189, 100], [180, 180, 130, 180, 100], [177, 180, 130, 177, 100], [152, 180, 130, 152, 100], [193, 180, 130, 193, 100], [179, 180, 130, 179, 100], [194, 180, 130, 194, 100], [169, 180, 130, 169, 100], [175, 180, 130, 175, 100], [174, 180, 130, 174, 100], [169, 180, 130, 169, 100], [184, 180, 130, 184, 100], [195, 180, 130, 195, 100], [180, 180, 130, 180, 100], [177, 180, 130, 177, 100], [178, 180, 130, 178, 100]];
function picGear(i, Wn) {
  const [hx0, wx, ww0, sx, sw0] = PIC_GEO[i], hx = Math.max(165, Math.min(200, hx0));
  const ww = Math.max(100, Math.min(170, ww0)), sw = Math.max(110, Math.min(150, sw0 + 40));
  const T = 8, EY = 62, SY = 118, WY = 262, HM = 372;
  const it = s => SHOP.find(x => x.id === Wn[s]);
  const ol = (c, w = 3.5) => `fill="${c}" stroke="${shade(c, -75)}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
  let back = '', front = '';
  const bag = it('bag');
  if (bag && bag.id === 'bg1') {
    back += `<rect x="${sx - sw / 2 - 7}" y="${SY - 6}" width="${sw + 14}" height="200" rx="34" ${ol(bag.color)}/><path d="M${sx - 24} ${SY - 6} q24 -26 48 0" fill="none" stroke="${shade(bag.color, -75)}" stroke-width="6" stroke-linecap="round"/>`;
    [-1, 1].forEach(d => { front += `<path d="M${sx + d * sw * 0.27} ${SY - 4} Q${sx + d * sw * 0.34} ${SY + 70} ${sx + d * sw * 0.3} ${SY + 130}" fill="none" stroke="${shade(bag.color, -75)}" stroke-width="17" stroke-linecap="round"/><path d="M${sx + d * sw * 0.27} ${SY - 4} Q${sx + d * sw * 0.34} ${SY + 70} ${sx + d * sw * 0.3} ${SY + 130}" fill="none" stroke="${bag.color}" stroke-width="11" stroke-linecap="round"/>`; });
  }
  const sk = it('skirt');
  if (sk) {
    const wh = ww * 0.34, hh = sk.id === "sk2" ? ww * 0.82 : ww * 0.6, c = sk.color;
    if (sk.id === 'sk1') {
      front += `<path d="M${wx - wh} ${WY} L${wx + wh} ${WY} L${wx + hh} ${HM} L${wx - hh} ${HM}Z" ${ol(c)}/>`;
      for (let k = 1; k < 9; k++) { const t = k / 9; front += `<path d="M${wx - wh + 2 * wh * t} ${WY + 4} L${wx - hh + 2 * hh * t} ${HM - 3}" stroke="${shade(c, -40)}" stroke-width="2.4" opacity=".6"/>`; }
      front += `<path d="M${wx - wh - 1} ${WY + 40} h${2 * wh + 2}M${wx - wh - 6} ${WY + 80} h${2 * wh + 12}" stroke="${shade(c, 40)}" stroke-width="3" opacity=".55"/><rect x="${wx - wh - 2}" y="${WY - 8}" width="${2 * wh + 4}" height="16" rx="6" ${ol(shade(c, -25), 3)}/>`;
    } else {
      let hem = ''; const n = 7; for (let k = 0; k < n; k++) { const x1 = wx + hh - (2 * hh * k) / n, x2 = wx + hh - (2 * hh * (k + 1)) / n; hem += ` Q${(x1 + x2) / 2} ${HM + 26} ${x2} ${HM - 4}`; }
      front += `<path d="M${wx - wh} ${WY} L${wx + wh} ${WY} L${wx + hh} ${HM - 4}${hem}Z" ${ol(c)}/><path d="M${wx - wh * 0.6} ${WY + 6} Q${wx - hh * 0.55} ${WY + 60} ${wx - hh * 0.7} ${HM - 14} M${wx + wh * 0.6} ${WY + 6} Q${wx + hh * 0.55} ${WY + 60} ${wx + hh * 0.7} ${HM - 14} M${wx} ${WY + 10} V${HM - 10}" stroke="${shade(c, -35)}" stroke-width="2.4" fill="none" opacity=".55"/><rect x="${wx - wh - 2}" y="${WY - 8}" width="${2 * wh + 4}" height="16" rx="6" ${ol(shade(c, 30), 3)}/>`;
    }
  }
  if (bag && bag.id === 'bg2') {
    front += `<path d="M${sx - sw * 0.3} ${SY - 4} L${wx + ww * 0.42} ${WY + 40}" stroke="${shade(bag.color, -75)}" stroke-width="13" stroke-linecap="round"/><path d="M${sx - sw * 0.3} ${SY - 4} L${wx + ww * 0.42} ${WY + 40}" stroke="${bag.color}" stroke-width="8" stroke-linecap="round"/>
      <rect x="${wx + ww * 0.42 - 34}" y="${WY + 22}" width="74" height="60" rx="14" ${ol(bag.color)}/><path d="M${wx + ww * 0.42 - 32} ${WY + 40} Q${wx + ww * 0.42 + 3} ${WY + 58} ${wx + ww * 0.42 + 38} ${WY + 40}" fill="none" stroke="${shade(bag.color, -75)}" stroke-width="3"/><circle cx="${wx + ww * 0.42 + 3}" cy="${WY + 52}" r="5" fill="#ffe08a" stroke="${shade(bag.color, -75)}" stroke-width="2"/>`;
  }
  const ph = it('phone');
  if (ph) { const px = wx + ww * 0.5 + 6, py = WY + 70; front += `<g transform="rotate(-8 ${px} ${py})"><rect x="${px - 15}" y="${py - 28}" width="30" height="56" rx="7" ${ol('#2a2d36', 3)}/><rect x="${px - 11}" y="${py - 22}" width="22" height="40" rx="3" fill="#8fd3ff"/><path d="M${px - 11} ${py - 6} l22 -12" stroke="#fff" stroke-width="3" opacity=".5"/></g>`; }
  const gl = it('glasses');
  if (gl) {
    const gy = EY + 4, c = gl.color;
    if (gl.id === 'gl1') front += `<circle cx="${hx - 24}" cy="${gy}" r="19" fill="#fff" fill-opacity=".18" stroke="${c}" stroke-width="4"/><circle cx="${hx + 24}" cy="${gy}" r="19" fill="#fff" fill-opacity=".18" stroke="${c}" stroke-width="4"/><path d="M${hx - 5} ${gy - 2} q5 -5 10 0M${hx - 43} ${gy - 4} l-9 -3M${hx + 43} ${gy - 4} l9 -3" stroke="${c}" stroke-width="4" fill="none" stroke-linecap="round"/>`;
    if (gl.id === 'gl2') front += `<rect x="${hx - 46}" y="${gy - 14}" width="40" height="28" rx="12" fill="${c}" stroke="#000" stroke-width="2"/><rect x="${hx + 6}" y="${gy - 14}" width="40" height="28" rx="12" fill="${c}" stroke="#000" stroke-width="2"/><path d="M${hx - 6} ${gy - 6} h12M${hx - 46} ${gy - 8} l-8 -3M${hx + 46} ${gy - 8} l8 -3" stroke="#000" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M${hx - 38} ${gy - 8} l10 -4M${hx + 14} ${gy - 8} l10 -4" stroke="#fff" stroke-width="3" opacity=".5" stroke-linecap="round"/>`;
    if (gl.id === 'gl3') { const heart = x => `<path d="M${x} ${gy + 16} C${x - 30} ${gy - 4} ${x - 22} ${gy - 24} ${x} ${gy - 8} C${x + 22} ${gy - 24} ${x + 30} ${gy - 4} ${x} ${gy + 16}Z" fill="${c}" fill-opacity=".55" stroke="${shade(c, -70)}" stroke-width="4" stroke-linejoin="round"/>`; front += heart(hx - 26) + heart(hx + 26) + `<path d="M${hx - 6} ${gy - 6} q6 -5 12 0" stroke="${shade(c, -70)}" stroke-width="4" fill="none" stroke-linecap="round"/>`; }
  }
  const ht = it('hat');
  if (ht) {
    const c = ht.color;
    if (ht.id === 'hat1') front += `<path d="M${hx - 43} ${EY - 10} Q${hx - 46} ${T - 2} ${hx} ${T - 2} Q${hx + 46} ${T - 2} ${hx + 43} ${EY - 10}Z" ${ol(c)}/><path d="M${hx} ${T} Q${hx + 8} ${EY - 30} ${hx + 4} ${EY - 12}" fill="none" stroke="${shade(c, -45)}" stroke-width="3"/><circle cx="${hx}" cy="${T}" r="5" fill="${shade(c, -30)}"/><path d="M${hx - 34} ${EY - 12} Q${hx + 30} ${EY - 30} ${hx + 74} ${EY - 4} Q${hx + 30} ${EY + 2} ${hx - 34} ${EY - 12}Z" ${ol(shade(c, -28))}/>`;
    if (ht.id === 'hat2') front += `<path d="M${hx - 43} ${EY - 26} Q${hx - 46} ${T + 14} ${hx} ${T + 14} Q${hx + 46} ${T + 14} ${hx + 43} ${EY - 26}Z" ${ol(c)}/><rect x="${hx - 45}" y="${EY - 34}" width="90" height="24" rx="10" ${ol(shade(c, 30))}/>` + [-36, -18, 0, 18, 36].map(x => `<path d="M${hx + x} ${EY - 32} v20" stroke="${shade(c, -30)}" stroke-width="3" opacity=".6"/>`).join('') + `<circle cx="${hx}" cy="${T + 12}" r="10" ${ol("#fff", 3)}/>`;
    if (ht.id === 'hat3') front += `<g transform="rotate(-9 ${hx} ${T + 20})"><ellipse cx="${hx + 6}" cy="${T + 24}" rx="54" ry="21" ${ol(c)}/><path d="M${hx - 43} ${T + 26} Q${hx + 8} ${T + 46} ${hx + 66} ${T + 26}" fill="none" stroke="${shade(c, -45)}" stroke-width="4"/><circle cx="${hx + 8}" cy="${T + 4}" r="5" fill="${shade(c, -40)}"/></g>`;
  }
  return [back, front];
}

const _avatarOld = window.avatar;
window.avatar = function (p, roleId, size = 160) {
  if (p == null || p.pic == null || !PICS[p.pic]) return _avatarOld(p, roleId, size);
  const small = size < 100, W = p.worn || {}, em = (x, y, s, ch) => `<text x="${x}" y="${y + s * 0.35}" font-size="${s}" text-anchor="middle">${ch}</text>`;
  let ov = '';
  const [gBack, gFront] = picGear(p.pic, W), hxv = 13.3 + Math.max(165, Math.min(200, PIC_GEO[p.pic][0])) * 0.4815;
  const role = ROLES.find(r => r.id === roleId);
  if (role) {
    if (roleId === 'leader' && !W.hat) ov += em(100, 8, small ? 30 : 34, '👑');
    const [cx, cy, r] = small ? [130, 80, 10] : [154, 232, 17];
    ov += `<circle cx="${cx}" cy="${cy}" r="${r}" fill="#fff8e6" stroke="#e2c98e" stroke-width="2"/>` + em(cx, cy, r * 1.15, role.icon);
  }
  const vb = small ? `${(hxv - 35).toFixed(1)} 0 70 91` : '0 0 200 260';
  return `<svg viewBox="${vb}" width="${size}" height="${size * 1.3}" role="img" aria-label="頭像">
    ${small ? '' : '<ellipse cx="100" cy="253" rx="52" ry="5" fill="#000" opacity=".1"/>'}
    <g transform="translate(13.3 0) scale(0.4815)">${gBack}<image href="${picSrc(p.pic)}" x="0" y="0" width="360" height="540"/>${gFront}</g>${ov}</svg>`;
};

function applyPic(d, i) { const m = PICS[i]; d.pic = i; d.gender = m[1]; d.age = m[2]; d.body = m[3]; }
function randomDraft() {
  const r = a => Math.floor(Math.random() * a.length);
  const d = { name: '', gender: 0, age: 0, body: 1, skin: r(SKINS), hairStyle: r(HAIR_STYLES), hairColor: r(HAIR_COLORS), shirt: r(SHIRTS), eye: r(EYES) };
  let k; do { k = r(PICS); } while (PIC_HIDE.has(k)); applyPic(d, k); return d;
}
function setPic(i) { applyPic(draft, i); render(); }
function rand() { const n = draft.name, cc = draft.classCode; draft = randomDraft(); draft.name = n; draft.classCode = cc; render(); }
const picGrid = (cur, fn) => `<div class="pgrid">${PICS.map((m, i) => PIC_HIDE.has(i) ? "" : `<button class="pk ${cur === i ? 'on' : ''}" onclick="${fn}(${i})" aria-label="${m[0]}"><img src="${picSrc(i)}" alt="${m[0]}" loading="lazy"><span class="nm">${m[0]}</span></button>`).join('')}</div>`;

function viewCreate() {
  if (draft.pic == null) applyPic(draft, (() => { let k; do { k = Math.floor(Math.random() * PICS.length); } while (PIC_HIDE.has(k)); return k; })());
  return `<div class="card parch createcard"><h2>📄 建立你的國民身分</h2><p class="muted">選一位喜歡的角色代表你。外貌是你自己決定的，沒有標準答案。之後完成任務還能獲得角色裝備！</p>
  <div class="creator"><div class="preview"><div class="cscene">${avatar(draft, null, 230)}</div></div>
  <div>
    <div class="field"><label>姓名（暱稱也可以）</label><input type="text" id="nm" maxlength="10" value="${esc(draft.name)}" oninput="draft.name=this.value" placeholder="例如：小幸福"></div>
    ${online() ? `<div class="field"><label>班級代碼（老師會告訴你，也可以之後再填）</label><input type="text" maxlength="20" value="${esc(draft.classCode || '')}" oninput="draft.classCode=this.value" placeholder="例如：高一3班"></div>` : ''}
    <div class="field"><label>選擇角色（共 ${PICS.length - PIC_HIDE.size} 位）</label>${picGrid(draft.pic, 'setPic')}</div>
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
