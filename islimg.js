/* 幸福議題島 ─ 水彩島嶼插圖＋可點擊會所＋動畫＋羊皮紙會所清單（覆蓋 app.js 的 viewIsland） */
(function () {
  const st = document.createElement('style');
  st.textContent = `
.islimg{position:relative;border-radius:24px;overflow:hidden;box-shadow:0 10px 26px rgba(60,80,120,.3),0 0 0 4px rgba(255,255,255,.55);line-height:0;background:#4fb0c8;max-width:1091px;margin:0 auto}
.islimg>img{width:100%;height:auto;display:block}
.islimg .hs .tip{top:auto;bottom:90%}
.islimg .hs{border-radius:18px}
.hsd{position:absolute;left:50%;top:6%;transform:translateX(30%);font-size:26px;line-height:1;pointer-events:none;filter:drop-shadow(0 2px 2px rgba(0,0,0,.35));animation:hsdp 2s ease-in-out infinite}
@keyframes hsdp{0%,100%{transform:translateX(30%) scale(1)}50%{transform:translateX(30%) scale(1.18)}}
.hsd.doing{animation:hsdw 1.6s ease-in-out infinite}
@keyframes hsdw{0%,100%{transform:translateX(30%) rotate(-10deg)}50%{transform:translateX(30%) rotate(10deg)}}
.isltop{max-width:1091px;margin:0 auto 12px;display:flex;gap:12px;align-items:center;justify-content:space-between;flex-wrap:wrap}
.isltop .muted{flex:1;min-width:220px;color:#4a3d6a}
.isltop .chip.gold{background:#fff8e6;border:2px solid #e8d4a2;color:#6b4a14;font-weight:800}
.islist{max-width:1091px;margin:22px auto 0}
.islist h3{display:flex;align-items:center;gap:8px;color:#4b3a1a}
.islist .clubs{grid-template-columns:repeat(3,1fr)}
.islist .club{background:linear-gradient(180deg,#fffaf0,#f8ecd0);border:2px solid #e7d3a1;border-radius:18px;box-shadow:0 4px 0 #ecdcae,0 8px 16px rgba(120,90,30,.18)}
.islist .club:hover{transform:translateY(-4px) rotate(-.4deg);box-shadow:0 6px 0 #ecdcae,0 14px 22px rgba(120,90,30,.25)}
.islist .roof{clip-path:none;height:38px;border-radius:14px 14px 0 0;font-size:16px;text-shadow:0 1px 2px rgba(0,0,0,.25);border-bottom:2px solid rgba(255,255,255,.5)}
.islist .cface{border:3px solid #fff;box-shadow:0 2px 6px rgba(0,0,0,.15)}
.islist .badge{background:#f1e6c8;color:#7a6638}
.islist .badge.done{background:#d8f3dc;color:#2b7a3d}.islist .badge.doing{background:#fff1c9;color:#8a6500}
@media(max-width:900px){.islist .clubs{grid-template-columns:1fr 1fr}}
@media(max-width:560px){.islist .clubs{grid-template-columns:1fr}}
`;
  document.head.appendChild(st);
})();

/* 以島嶼圖 1091×784 為座標（熱區含房子＋名牌） */
const ISLW = 1091, ISLH = 784;
const ISL_SPOTS = {
  c1: [180, 224, 366, 446], c2: [453, 224, 641, 446], c3: [725, 224, 911, 446],
  c4: [115, 444, 301, 655], c5: [339, 444, 523, 655], c6: [567, 444, 755, 655], c7: [791, 444, 979, 655]
};
const ISL_BACK = [478, 744, 614, 784];
const ipc = (v, t) => (v / t * 100).toFixed(2) + '%';

function islFx() {
  const boat = (x, y, dx, s, d) => `<g transform="translate(${x},${y}) scale(${s})"><g class="mf-boat" style="--dx:${dx}px;animation-delay:${d}s"><g class="bob"><path d="M-24 0 h48 l-8 12 h-32Z" fill="#a0693a" stroke="#6e4522" stroke-width="2"/><path d="M0 -3 v-40" stroke="#6e4522" stroke-width="2.5"/><path d="M2 -42 q22 16 20 36 h-20Z" fill="#fffaf0" stroke="#d9c9a8" stroke-width="1.5"/><path d="M-2 -36 q-16 14 -16 30 h16Z" fill="#fff" stroke="#d9c9a8" stroke-width="1.5"/></g></g></g>`;
  const bird = (y, dur, d, s) => `<g class="mf-bird isl-bird" style="animation-duration:${dur}s;animation-delay:${d}s"><g transform="translate(0,${y}) scale(${s})"><path class="mf-wing" d="M-12 0 Q-6 -9 0 0 Q6 -9 12 0" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/></g></g>`;
  const cloud = (y, s, dur, d) => `<g class="mf-cloud isl-cloud" style="animation-duration:${dur}s;animation-delay:${d}s" opacity=".65"><g transform="translate(0,${y}) scale(${s})" filter="url(#ifb)"><ellipse rx="62" ry="17" fill="#fff"/><ellipse cx="22" cy="-12" rx="34" ry="17" fill="#fff"/><ellipse cx="-24" cy="-8" rx="28" ry="13" fill="#fff"/></g></g>`;
  const star = (x, y, s, d) => `<g transform="translate(${x},${y}) scale(${s})"><path class="mf-sp" style="animation-delay:${d}s" d="M0 -12 Q2 -2 12 0 Q2 2 0 12 Q-2 2 -12 0 Q-2 -2 0 -12Z" fill="#fff6b8"/></g>`;
  const gl = [[60, 700], [120, 520], [980, 560], [1010, 300], [90, 330], [260, 740], [830, 730], [700, 750], [60, 600], [1040, 650]]
    .map(([x, y], i) => `<path class="mf-gl" style="animation-delay:${(i * .43).toFixed(2)}s" d="M${x} ${y} h22" stroke="#fff" stroke-width="3" stroke-linecap="round"/>`).join('');
  const rays = `<path class="mf-ray" d="M760 0 L900 0 L1091 250 L950 250Z" fill="url(#ifr)"/><path class="mf-ray" style="animation-delay:2.5s" d="M900 0 L960 0 L1091 150 L1050 150Z" fill="url(#ifr)"/>`;
  return `<svg class="mapfx" viewBox="0 0 ${ISLW} ${ISLH}" preserveAspectRatio="none" aria-hidden="true"><defs><filter id="ifb"><feGaussianBlur stdDeviation="3"/></filter><linearGradient id="ifr" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient></defs>
    ${rays}${cloud(60, .9, 80, 0)}${cloud(140, .7, 105, -50)}${cloud(700, .8, 95, -30)}${gl}
    ${boat(180, 760, 230, .7, 0)}${boat(950, 690, 100, .6, -14)}${boat(110, 430, 70, .6, -22)}
    ${bird(70, 24, 0, 1)}${bird(160, 34, -12, .8)}${bird(45, 42, -25, .7)}
    ${star(552, 128, 1.2, 0)}${star(838, 110, 1, .8)}${star(190, 560, .9, 1.4)}${star(1000, 230, 1, .3)}${star(110, 710, .9, 1.9)}${star(520, 690, 1, 1.1)}${star(650, 60, .8, 2.2)}
  </svg>`;
}
const islBird = document.createElement('style');
islBird.textContent = `.isl-bird{animation-name:islBird}@keyframes islBird{from{transform:translateX(-60px)}to{transform:translateX(1160px)}}.isl-cloud{animation-name:islCloud}@keyframes islCloud{from{transform:translateX(-260px)}to{transform:translateX(1260px)}}`;
document.head.appendChild(islBird);

function islHotspots() {
  const hs = Object.keys(ISL_SPOTS).map(id => {
    const [x1, y1, x2, y2] = ISL_SPOTS[id], c = clubById(id); if (!c) return '';
    const s = (me().clubs || {})[id];
    const dn = s && s.done ? '<span class="hsd">✅</span>' : s && (s.reach > 0 || (s.msgs && s.msgs.length)) ? '<span class="hsd doing">⏳</span>' : '';
    return `<button class="hs" style="left:${ipc(x1, ISLW)};top:${ipc(y1, ISLH)};width:${ipc(x2 - x1, ISLW)};height:${ipc(y2 - y1, ISLH)}" aria-label="${esc(c.name)}" onclick="go('club',{clubId:'${id}'})"><span class="tip">🏠 進入${esc(c.name)}</span>${dn}</button>`;
  }).join('');
  const [x1, y1, x2, y2] = ISL_BACK;
  return hs + `<button class="hs" style="left:${ipc(x1, ISLW)};top:${ipc(y1, ISLH)};width:${ipc(x2 - x1, ISLW)};height:${ipc(y2 - y1, ISLH)}" aria-label="回國度地圖" onclick="go('map')"><span class="tip">⛵ 回國度地圖</span></button>`;
}

function viewIsland() {
  const n = doneCount();
  const card = (c, i) => {
    const s = me().clubs[c.id], st = s && s.done ? '<span class="badge done">✅ 已完成</span>' : s && (s.reach > 0 || s.msgs.length) ? '<span class="badge doing">⏳ 進行中</span>' : '<span class="badge">🗓 尚未拜訪</span>';
    return `<button class="club" onclick="go('club',{clubId:'${c.id}'})"><div class="roof" style="background:${c.color}">${c.icon} ${esc(c.name)}</div>
      <div class="body"><div class="cface" style="background:${c.color}33">${mascot(mk(c), 52)}</div><div><b>${i === null ? '' : (i + 1) + '. '}${esc(c.topic)}</b><div class="muted">${esc(c.chief.name)}</div>${st}</div></div></button>`;
  };
  return `<div class="isltop"><div class="muted">七個會所各有一位所長。點選會所的房子進入：先看議題由來、再組隊討論、最後把想法告訴所長。</div><button class="btn orange" onclick="pDid=null;pNew={topic:'',club:'',mode:'suggest'};go('present')">🎤 發表會所</button>${online() ? `<button class="btn orange" onclick="go('board')">📢 全島發表牆</button>` : ''}<span class="chip gold">已完成 ${n}/${allClubs().length}</span></div>
  <div class="islimg"><img src="island.jpg" alt="幸福議題島">${islFx()}${islHotspots()}</div>
  <div class="islist"><h3>會所清單 🌿🌸</h3><div class="clubs">${CLUBS.map((c, i) => card(c, i)).join('')}</div>
  ${CUSTOM.length ? `<h3 style="margin-top:22px">📮 老師的新議題</h3><div class="clubs">${CUSTOM.map(c => card(c, null)).join('')}</div>` : ''}</div>`;
}
