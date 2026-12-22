/* 幸福哲學國 ─ 國度地圖（水彩插圖＋互動熱區＋動畫） */
(function () {
  const st = document.createElement('style');
  st.textContent = `
body.mapview{background-image:url(side-l.jpg),url(side-r.jpg),linear-gradient(180deg,#a9b9ea 0%,#c9bfe9 26%,#d9cfe6 40%,#b9dbe6 62%,#8ccfd8 80%,#5fb3c8 100%)!important;background-repeat:no-repeat!important;background-position:left bottom,right bottom,0 0!important;background-size:min(23vw,420px) auto,min(23vw,420px) auto,100% 100%!important;background-attachment:fixed!important}
@media(max-width:1250px){body.mapview{background:linear-gradient(180deg,#a9b9ea 0%,#c9bfe9 26%,#d9cfe6 40%,#b9dbe6 62%,#8ccfd8 80%,#5fb3c8 100%) fixed!important}}
.status .card.parch{max-width:none;margin:0;text-align:left;padding:14px 18px;border-radius:22px;border-width:2px}
.status .card.parch .muted{color:#6b5b3a}
.mapimg{position:relative;border-radius:24px;overflow:hidden;box-shadow:0 10px 26px rgba(60,80,120,.3),0 0 0 4px rgba(255,255,255,.55);line-height:0;background:#4fb0c8}
.mapimg{container-type:inline-size}
.shoppatch{position:absolute;left:77.3%;top:92.9%;width:12.6%;height:3.7%;background:#f3e5c3;color:#6b4a2a;font-weight:700;font-size:1.55cqw;line-height:1.4;text-align:center;display:flex;align-items:center;justify-content:center;pointer-events:none;border-radius:4px}
.mapimg>img{width:100%;height:auto;display:block}
.mapfx{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
.hs{position:absolute;border:0;background:transparent;cursor:pointer;border-radius:50%;padding:0;outline:none;transition:background .2s,transform .2s}
.hs:hover,.hs:focus-visible{background:radial-gradient(ellipse at center,rgba(255,255,255,.34),rgba(255,255,255,0) 70%);transform:scale(1.03)}
.hs .tip{position:absolute;left:50%;top:6%;transform:translate(-50%,6px);opacity:0;white-space:nowrap;background:#fff8e6;border:2px solid #e2c98e;border-radius:999px;padding:4px 14px;font-size:14px;font-weight:800;color:#6b4a14;line-height:1.5;box-shadow:0 3px 8px rgba(0,0,0,.2);transition:all .2s;pointer-events:none}
.hs:hover .tip,.hs:focus-visible .tip{opacity:1;transform:translate(-50%,0)}
#mtoken{position:absolute;width:0;height:0;transition:left .85s cubic-bezier(.5,0,.3,1),top .85s cubic-bezier(.5,0,.3,1);pointer-events:none;z-index:3}
#mtoken .tk{position:absolute;left:-35px;top:-91px;width:70px;filter:drop-shadow(0 4px 3px rgba(0,0,0,.3));animation:tkb 1.6s ease-in-out infinite;line-height:0}
#mtoken .tk svg{width:100%;height:auto}
#mtoken .tsh{position:absolute;left:-22px;top:-4px;width:44px;height:10px;border-radius:50%;background:rgba(0,0,0,.25);filter:blur(2px)}
@keyframes tkb{0%,100%{transform:translateY(0)}50%{transform:translateY(-6px)}}
.mf-ring{fill:none;stroke:#fff;stroke-width:3;opacity:0;transform-box:fill-box;transform-origin:center;animation:mfRing 5s ease-out infinite}
@keyframes mfRing{0%{transform:scale(.86);opacity:.0}15%{opacity:.55}100%{transform:scale(1.14);opacity:0}}
.mf-boat{transform-box:fill-box;transform-origin:center;animation:mfBoat 34s ease-in-out infinite}
.mf-boat g.bob{animation:mfBob 2.8s ease-in-out infinite;transform-box:fill-box;transform-origin:center}
@keyframes mfBoat{0%{transform:translateX(0) scaleX(1)}47%{transform:translateX(var(--dx)) scaleX(1)}50%{transform:translateX(var(--dx)) scaleX(-1)}97%{transform:translateX(0) scaleX(-1)}100%{transform:translateX(0) scaleX(1)}}
@keyframes mfBob{0%,100%{transform:translateY(0) rotate(-3deg)}50%{transform:translateY(-4px) rotate(3deg)}}
.mf-bird{animation:mfBird linear infinite}
@keyframes mfBird{from{transform:translateX(-60px)}to{transform:translateX(1160px)}}
.mf-wing{transform-box:fill-box;transform-origin:center;animation:mfWing .5s ease-in-out infinite alternate}
@keyframes mfWing{from{transform:scaleY(1)}to{transform:scaleY(-.5)}}
.mf-cloud{animation:mfCloud linear infinite}
@keyframes mfCloud{from{transform:translateX(-260px)}to{transform:translateX(1240px)}}
.mf-sp{transform-box:fill-box;transform-origin:center;animation:mfSp 2.4s ease-in-out infinite}
@keyframes mfSp{0%,100%{opacity:.15;transform:scale(.5) rotate(0)}50%{opacity:1;transform:scale(1.15) rotate(25deg)}}
.mf-gl{animation:mfGl 3.2s ease-in-out infinite}
@keyframes mfGl{0%,100%{opacity:0}50%{opacity:.8}}
.mf-ray{animation:mfRay 7s ease-in-out infinite}
@keyframes mfRay{0%,100%{opacity:.12}50%{opacity:.4}}
.mf-pet{animation:mfPet 5s ease-in-out infinite;transform-box:fill-box;transform-origin:center}
@keyframes mfPet{0%,100%{transform:translateY(0) rotate(0)}50%{transform:translateY(-5px) rotate(14deg)}}
.mapnav{display:flex;flex-wrap:wrap;gap:10px;justify-content:center;margin-top:14px}
.mapnav .opt{background:#fff8e8;border:2px solid #e8d4a2;color:#5a4318;font-weight:700;padding:6px 16px;box-shadow:0 3px 0 #ecdcae,0 6px 12px rgba(120,90,30,.15)}
.mapnav .opt:hover{transform:translateY(-2px)}
`;
  document.head.appendChild(st);
})();

/* 以地圖圖片 1083×690 為座標：熱區 x1,y1,x2,y2、小人站位 */
const MAPW = 1083, MAPH = 690;
const MAP_SPOTS = {
  phil: { box: [39, 96, 309, 336], at: [175, 205] },
  play: { box: [419, 26, 669, 231], at: [540, 140] },
  create: { box: [779, 86, 1039, 336], at: [905, 200] },
  main: { box: [279, 231, 809, 596], at: [545, 330] },
  think: { box: [44, 426, 319, 676], at: [190, 520] },
  shop: { box: [774, 426, 1039, 676], at: [905, 500] }
};
const pc = (x, y) => `left:${(x / MAPW * 100).toFixed(2)}%;top:${(y / MAPH * 100).toFixed(2)}%`;

function mapFx() {
  const boat = (x, y, dx, s, delay) => `<g transform="translate(${x},${y}) scale(${s})"><g class="mf-boat" style="--dx:${dx}px;animation-delay:${delay}s"><g class="bob">
    <path d="M-24 0 h48 l-8 12 h-32Z" fill="#a0693a" stroke="#6e4522" stroke-width="2"/><path d="M0 -3 v-40" stroke="#6e4522" stroke-width="2.5"/><path d="M2 -42 q22 16 20 36 h-20Z" fill="#fffaf0" stroke="#d9c9a8" stroke-width="1.5"/><path d="M-2 -36 q-16 14 -16 30 h16Z" fill="#fff" stroke="#d9c9a8" stroke-width="1.5"/><path d="M0 -44 l12 4 l-12 4Z" fill="#ff8fa3"/></g></g></g>`;
  const bird = (y, dur, delay, s) => `<g class="mf-bird" style="animation-duration:${dur}s;animation-delay:${delay}s"><g transform="translate(0,${y}) scale(${s})"><path class="mf-wing" d="M-12 0 Q-6 -9 0 0 Q6 -9 12 0" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/></g></g>`;
  const cloud = (y, s, dur, delay) => `<g class="mf-cloud" style="animation-duration:${dur}s;animation-delay:${delay}s" opacity=".7"><g transform="translate(0,${y}) scale(${s})" filter="url(#mfb)"><ellipse cx="0" cy="0" rx="62" ry="17" fill="#fff"/><ellipse cx="22" cy="-12" rx="34" ry="17" fill="#fff"/><ellipse cx="-24" cy="-8" rx="28" ry="13" fill="#fff"/></g></g>`;
  const star = (x, y, s, d) => `<g transform="translate(${x},${y}) scale(${s})"><path class="mf-sp" style="animation-delay:${d}s" d="M0 -12 Q2 -2 12 0 Q2 2 0 12 Q-2 2 -12 0 Q-2 -2 0 -12Z" fill="#fff6b8"/></g>`;
  const ring = (x, y, rx, ry, d) => `<ellipse class="mf-ring" cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" style="animation-delay:${d}s"/>`;
  const glints = [[330, 600], [420, 640], [760, 650], [610, 585], [90, 400], [1020, 380], [250, 345], [830, 400], [940, 640], [120, 640]]
    .map(([x, y], i) => `<path class="mf-gl" style="animation-delay:${(i * .45).toFixed(2)}s" d="M${x} ${y} h22" stroke="#fff" stroke-width="3" stroke-linecap="round"/>`).join('');
  const petals = [[110, 130], [150, 165], [75, 190], [200, 120]].map(([x, y], i) => `<ellipse class="mf-pet" style="animation-delay:${i * 1.1}s" cx="${x}" cy="${y}" rx="4" ry="2.6" fill="#ffc4d8"/>`).join('');
  return `<svg class="mapfx" viewBox="0 0 ${MAPW} ${MAPH}" preserveAspectRatio="none" aria-hidden="true"><defs><filter id="mfb"><feGaussianBlur stdDeviation="3"/></filter><linearGradient id="mfr" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient></defs>
    <path class="mf-ray" d="M700 0 L860 0 L1083 300 L930 300Z" fill="url(#mfr)"/><path class="mf-ray" style="animation-delay:2.5s" d="M860 0 L930 0 L1083 180 L1040 180Z" fill="url(#mfr)"/>
    ${cloud(40, 1, 75, 0)}${cloud(110, .8, 95, -40)}${cloud(300, .7, 120, -70)}
    ${ring(175, 255, 160, 44, 0)}${ring(540, 160, 150, 40, 1)}${ring(905, 230, 160, 44, 2)}${ring(545, 490, 280, 74, 1.5)}${ring(190, 560, 150, 40, 3)}${ring(905, 545, 150, 42, .5)}
    ${glints}${petals}
    ${boat(320, 628, 400, .9, 0)}${boat(90, 392, 170, .7, -12)}${boat(860, 372, 130, .65, -20)}
    ${bird(70, 22, 0, 1.1)}${bird(120, 30, -10, .9)}${bird(40, 38, -22, .8)}${bird(200, 46, -30, .7)}
    ${star(804, 60, 1.2, 0)}${star(1010, 150, 1, .8)}${star(250, 60, .9, 1.4)}${star(645, 380, 1, .3)}${star(960, 560, .9, 1.9)}${star(60, 480, 1, 1.1)}${star(460, 30, .8, 2.2)}
  </svg>`;
}

function mapTokenHTML(p) {
  const at = MAP_SPOTS[p.at] ? p.at : 'main', [x, y] = MAP_SPOTS[at].at;
  return `<div id="mtoken" style="${pc(x, y)}"><div class="tsh"></div><div class="tk">${avatar(p, p.role, 100)}</div></div>`;
}
function mapHotspots() {
  return ISLANDS.map(i => {
    const s = MAP_SPOTS[i.id]; if (!s) return '';
    const [x1, y1, x2, y2] = s.box;
    return `<button class="hs" style="left:${(x1 / MAPW * 100).toFixed(2)}%;top:${(y1 / MAPH * 100).toFixed(2)}%;width:${((x2 - x1) / MAPW * 100).toFixed(2)}%;height:${((y2 - y1) / MAPH * 100).toFixed(2)}%" aria-label="${i.name}" onclick="travel('${i.id}')"><span class="tip">${i.locked ? '🚧 施工中' : '✨ 點我登島'}</span></button>`;
  }).join('');
}

function viewMap() {
  const p = me(), n = doneCount();
  return `<div class="status">
    <div class="card parch" style="display:flex;gap:12px;align-items:center"><div style="width:70px;height:84px;overflow:hidden;border-radius:14px;background:#dff3fb;flex:none">${avatar(p, p.role, 70)}</div><div><b>${esc(p.name)}</b><div class="muted">${GENDERS[p.gender]}・${AGES[p.age]}</div><div class="muted">${roleOf(p) ? roleOf(p).icon + roleOf(p).name : '尚未獲得職業裝備'}</div></div></div>
    <div class="card parch"><b>💰 金幣 ${p.gold || 0}</b><div class="muted">每完成一個會所 +${GOLD_PER_CLUB}，可到「幸福交易所」換美食</div></div>
    <div class="card parch"><b>議題島進度 ${n}/${allClubs().length}</b><div class="muted">下一個裝備：${nextRole(n)}</div></div></div>
  <div class="mapimg"><img src="map.jpg" alt="幸福哲學國國度圖"><div class="shoppatch">金幣換美食</div>${mapFx()}${mapHotspots()}${mapTokenHTML(p)}</div>
  <div class="mapnav">${ISLANDS.map(i => `<button class="opt" onclick="travel('${i.id}')">${i.locked ? '🚧' : '📍'} ${i.name}</button>`).join('')}</div>`;
}
function travel(id) {
  const p = me(), i = ISLANDS.find(x => x.id === id), tok = document.getElementById('mtoken');
  p.at = id; save();
  if (tok && MAP_SPOTS[id]) { const [x, y] = MAP_SPOTS[id].at; tok.style.left = (x / MAPW * 100) + '%'; tok.style.top = (y / MAPH * 100) + '%'; }
  setTimeout(() => { if (i.go) go(i.go); else toast('🚧 ' + i.name + '還在施工，敬請期待！'); }, 800);
}
