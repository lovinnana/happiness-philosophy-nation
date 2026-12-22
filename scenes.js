/* 幸福哲學國 ─ 議題由來：每一幕上方的插圖／小動畫 */
(function () {
  const st = document.createElement('style');
  st.textContent = `
.sart{border-radius:20px;overflow:hidden;box-shadow:0 6px 16px rgba(60,60,120,.18),0 0 0 3px #fff;margin:6px 0 14px;line-height:0;background:#eef6ff}
.sart svg{width:100%;height:auto;display:block}
.stext{background:#fffaf0;border:2px solid #f1e2bd;border-radius:18px;padding:14px 18px;box-shadow:0 3px 0 #f1e2bd}
.stext h3{margin:6px 0 4px;font-size:22px}
.stext .body{font-size:17px;line-height:1.85}
.sk-sway{animation:skSway 3s ease-in-out infinite;transform-box:fill-box;transform-origin:50% 100%}
@keyframes skSway{0%,100%{transform:rotate(-3deg)}50%{transform:rotate(3deg)}}
.sk-tw{animation:skTw 1.8s ease-in-out infinite}
@keyframes skTw{0%,100%{opacity:.3;transform:scale(.8)}50%{opacity:1;transform:scale(1.15)}}
.sk-fly{animation:skFly 14s linear infinite}
@keyframes skFly{from{transform:translateX(-80px)}to{transform:translateX(720px)}}
.sk-fly2{animation:skFly2 18s linear infinite}
@keyframes skFly2{from{transform:translateX(720px)}to{transform:translateX(-90px)}}
.sk-bob{animation:skBob 2.6s ease-in-out infinite}
@keyframes skBob{0%,100%{transform:translateY(0)}50%{transform:translateY(-7px)}}
.sk-sun{animation:skSun 5s ease-in-out infinite;transform-box:fill-box;transform-origin:center}
@keyframes skSun{0%,100%{transform:scale(1)}50%{transform:scale(1.12)}}
.sk-in{opacity:0;animation:skIn .8s ease-out forwards}
@keyframes skIn{from{opacity:0;transform:translateY(16px)}to{opacity:1;transform:none}}
.sk-pop{opacity:0;animation:skPop .6s cubic-bezier(.2,1.6,.4,1) forwards}
@keyframes skPop{from{opacity:0;transform:scale(.3)}to{opacity:1;transform:scale(1)}}
.sk-beam{transform-origin:320px 150px;animation:skBeam 5s ease-in-out infinite}
@keyframes skBeam{0%,35%{transform:rotate(11deg)}60%,90%{transform:rotate(0)}100%{transform:rotate(11deg)}}
.sk-drop{animation:skDrop 5s ease-in infinite}
@keyframes skDrop{0%,25%{transform:translateY(-120px);opacity:0}40%{transform:translateY(0);opacity:1}90%{transform:translateY(0);opacity:1}100%{opacity:0}}
.sk-sail{animation:skSail 11s linear infinite}
@keyframes skSail{from{transform:translateX(-120px)}to{transform:translateX(760px)}}
.sk-sail2{animation:skSail2 15s linear infinite}
@keyframes skSail2{from{transform:translateX(760px)}to{transform:translateX(-120px)}}
.sk-globe{animation:skGlobe 12s linear infinite}
@keyframes skGlobe{from{transform:translateX(0)}to{transform:translateX(-170px)}}
.sk-pulse{animation:skPulse 2s ease-in-out infinite;transform-box:fill-box;transform-origin:center}
@keyframes skPulse{0%,100%{transform:scale(1)}50%{transform:scale(1.14)}}
.sk-fade{animation:skFade 4s ease-in-out infinite}
@keyframes skFade{0%,100%{opacity:0;transform:translateY(8px)}30%,70%{opacity:1;transform:none}}
`;
  document.head.appendChild(st);
})();

const skT = (x, y, s, t, extra = '') => `<text x="${x}" y="${y}" font-size="${s}" text-anchor="middle" dominant-baseline="central" ${extra}>${t}</text>`;
const pill = (x, y, w, txt, fill = '#fff', col = '#3b2f66', cls = '') => `<g class="${cls}"><rect x="${x - w / 2}" y="${y - 15}" width="${w}" height="30" rx="15" fill="${fill}" stroke="#ffffffaa"/>${skT(x, y + 1, 16, txt, `font-weight="800" fill="${col}"`)}</g>`;
const svgWrap = (inner, defs = '') => `<svg viewBox="0 0 640 240" role="img" aria-hidden="true"><defs>${defs}<clipPath id="skc"><rect width="640" height="240"/></clipPath></defs><g clip-path="url(#skc)">${inner}</g></svg>`;
const skyG = (id, a, b) => `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;

const SCENE_ART = {
  c6: [
    /* 0 最早的住民 */ () => {
      const lan = Array.from({ length: 16 }, (_, i) => { const x = 40 + i * 37, y = 38 + Math.sin(i / 15 * Math.PI) * -14 + 20, c = ['#ff8fa3', '#ffd35a', '#8be0b0', '#7cc4ff', '#c39be0'][i % 5]; return `<g class="sk-tw" style="animation-delay:${(i * .13).toFixed(2)}s;transform-box:fill-box;transform-origin:center"><circle cx="${x}" cy="${y}" r="7" fill="${c}"/><circle cx="${x}" cy="${y}" r="12" fill="${c}" opacity=".25"/></g>`; }).join('');
      const trees = [[70, 205], [150, 215], [240, 208], [420, 212], [520, 204], [590, 214]].map(([x, y], i) => `<g class="sk-sway" style="animation-delay:${i * .4}s">${skT(x, y, 34, '🌲')}</g>`).join('');
      return svgWrap(`<rect width="640" height="240" fill="url(#s0)"/>
        <g class="sk-sun"><circle cx="520" cy="86" r="46" fill="#ffe27a" opacity=".35"/><circle cx="520" cy="86" r="30" fill="#ffd35a"/></g>
        <path d="M0 190 L90 112 L170 165 L262 88 L360 172 L452 118 L560 180 L640 132 V240 H0Z" fill="#8fb9d6"/><path d="M0 200 L70 148 L140 190 L230 130 L330 196 L430 146 L540 200 L640 160 V240 H0Z" fill="#6aa7a0"/>
        <path d="M0 240 V205 Q120 180 250 210 T520 206 T640 198 V240Z" fill="#6cbf73"/>${trees}${lan}
        <g class="sk-fly">${skT(0, 100, 24, '🕊️')}</g><g class="sk-fly2" style="animation-delay:-6s">${skT(0, 130, 20, '🕊️')}</g>
        ${pill(110, 214, 150, '16 個族・各有語言文化', '#ffffffee')}`, skyG('s0', '#bfe6ff', '#fff3d4'));
    },
    /* 1 政權更迭 */ () => svgWrap(`<rect width="640" height="240" fill="url(#s1)"/>
        <path d="M0 160 q40 -10 80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0 V240 H0Z" fill="#3e9ad0" opacity=".55"/><path d="M0 190 q40 -10 80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0 V240 H0Z" fill="#2f86bd" opacity=".7"/>
        <path d="M200 175 Q240 120 290 132 Q320 70 360 120 Q410 112 440 175Z" fill="#7a5c3e"/><path d="M215 170 Q250 130 292 140 Q322 88 358 130 Q400 124 428 170Z" fill="#6cbf73"/>
        ${skT(300, 128, 30, '🏠')}${skT(350, 135, 26, '🌳')}${skT(262, 145, 24, '🌿')}
        <g class="sk-sail">${skT(0, 70, 40, '⛵')}<path d="M-6 52 l22 6 l-22 6Z" fill="#ff8fa3"/></g>
        <g class="sk-sail2" style="animation-delay:-5s">${skT(0, 105, 36, '🚢')}</g>
        <g class="sk-sail" style="animation-delay:-8s">${skT(0, 40, 30, '⛵')}<path d="M-5 28 l18 5 l-18 5Z" fill="#ffd35a"/></g>
        <g class="sk-fade" style="animation-delay:.3s">${pill(110, 205, 150, '🗣️ 語言', '#ffffffee')}</g><g class="sk-fade" style="animation-delay:1.6s">${pill(530, 205, 150, '🎵 文化與傳統', '#ffffffee')}</g>
        ${pill(320, 24, 240, '多次政權更迭，社會不斷改變', '#ffffffdd')}`, skyG('s1', '#ffe9c7', '#bfe6ff')),
    /* 2 山胞→原住民族 */ () => {
      const card = (x, t, c, d) => `<g class="sk-in" style="animation-delay:${d}s"><rect x="${x - 82}" y="86" width="164" height="76" rx="18" fill="#fff" stroke="${c}" stroke-width="4"/>${skT(x, 124, 28, t, `font-weight="800" fill="${c}"`)}</g>`;
      const arrow = (x, d) => `<g class="sk-pop" style="animation-delay:${d}s"><path d="M${x - 14} 124 h28 m-9 -9 l9 9 l-9 9" fill="none" stroke="#c9922e" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></g>`;
      return svgWrap(`<rect width="640" height="240" fill="url(#s2)"/>
        ${skT(60, 40, 30, '📜', 'class="sk-bob"')}${skT(590, 200, 30, '🖋️', 'class="sk-bob"')}
        ${card(106, '山胞', '#a98763', .2)}${arrow(212, 1)}${card(320, '原住民', '#6a8fd8', 1.3)}${arrow(426, 2.2)}${card(534, '原住民族', '#d35f8d', 2.5)}
        ${pill(106, 186, 120, '1994 年修憲', '#fff7d6', '#8a6a1f', 'sk-in" style="animation-delay:1s')}${pill(534, 186, 120, '1997 年再修正', '#ffe3ee', '#a2345f', 'sk-in" style="animation-delay:2.8s')}
        <g class="sk-pop" style="animation-delay:3s">${skT(572, 74, 26, '✨')}${skT(498, 72, 20, '✨')}</g>
        ${pill(320, 34, 300, '稱呼的改變，代表對尊重與認同的重視', '#ffffffdd')}`, skyG('s2', '#fff2d2', '#ffe0ea'));
    },
    /* 3 為什麼有加分（天平） */ () => svgWrap(`<rect width="640" height="240" fill="url(#s3)"/>
        <path d="M0 215 Q160 195 320 212 T640 205 V240 H0Z" fill="#8fd58f"/>
        <path d="M300 222 L320 150 L340 222Z" fill="#a9763f"/><circle cx="320" cy="150" r="9" fill="#7a5128"/>
        <g class="sk-beam"><rect x="150" y="142" width="340" height="10" rx="5" fill="#c58a45"/>
          <path d="M170 152 v34 M210 152 v34 M450 152 v34 M470 152 v34" stroke="#a9763f" stroke-width="2"/>
          <path d="M150 186 h80 q-8 22 -40 22 q-32 0 -40 -22Z" fill="#ffd9a0" stroke="#c58a45" stroke-width="2"/>
          <path d="M410 186 h80 q-8 22 -40 22 q-32 0 -40 -22Z" fill="#ffd9a0" stroke="#c58a45" stroke-width="2"/>
          ${skT(190, 170, 30, '📘')}${skT(448, 168, 28, '📚')}${skT(476, 168, 28, '📚')}${skT(420, 168, 28, '📚')}
          <g class="sk-drop">${skT(190, 138, 34, '⭐')}</g></g>
        ${pill(110, 40, 170, '資源較少的一邊', '#ffffffdd')}${pill(530, 40, 170, '資源較多的一邊', '#ffffffdd')}
        <g class="sk-fade">${pill(320, 90, 210, '加分 = 讓機會更平衡 ⚖️', '#fff7d6', '#8a6a1f')}</g>`, skyG('s3', '#d8ecff', '#fdf3d5')),
    /* 4 公平嗎？ */ () => svgWrap(`<rect width="640" height="240" fill="url(#s4)"/>
        <path d="M0 200 H640 V240 H0Z" fill="#9ed18f"/><path d="M0 200 H640" stroke="#fff" stroke-width="4" opacity=".6"/>
        ${skT(130, 178, 64, '🏘️')}${skT(510, 168, 70, '🏙️')}
        <g class="sk-pulse">${skT(145, 76, 46, '🗣️')}</g><g class="sk-pulse" style="animation-delay:1s">${skT(495, 76, 46, '🗣️')}</g>
        ${pill(145, 118, 190, '該看「族群」？', '#ffffffee', '#6a4aa8')}${pill(495, 118, 190, '還是「家庭條件」？', '#ffffffee', '#2f7a8a')}
        <g class="sk-bob">${skT(320, 78, 56, '🤔')}</g>${skT(320, 150, 30, '❓', 'class="sk-tw" style="transform-box:fill-box;transform-origin:center"')}
        ${pill(145, 214, 150, '部落與都市資源不同', '#ffffffdd')}${pill(495, 214, 150, '一視同仁嗎？', '#ffffffdd')}`, skyG('s4', '#e6dcff', '#fff0f5')),
    /* 5 世界對照 */ () => {
      const land = `<g class="sk-globe"><g id="lnd"><path d="M-10 90 q20 -34 50 -20 q20 14 36 -6 q6 30 -14 44 q-20 14 -34 -2 q-22 4 -38 -16Z" fill="#7fcf7f"/><path d="M96 130 q16 -12 30 4 q12 24 -6 36 q-18 -6 -24 -40Z" fill="#7fcf7f"/><path d="M60 40 q30 -10 56 8 q-8 14 -30 12 q-20 2 -26 -20Z" fill="#8fd88f"/></g><use href="#lnd" x="170"/><use href="#lnd" x="340"/></g>`;
      return svgWrap(`<rect width="640" height="240" fill="url(#s5)"/>
        ${[[60, 40], [140, 190], [560, 50], [590, 180], [500, 205]].map(([x, y], i) => `<g class="sk-tw" style="animation-delay:${i * .5}s;transform-box:fill-box;transform-origin:center">${skT(x, y, 18, '✨')}</g>`).join('')}
        <clipPath id="gc"><circle cx="320" cy="120" r="92"/></clipPath>
        <circle cx="320" cy="120" r="92" fill="#58b4e8"/><g clip-path="url(#gc)"><g transform="translate(228,30)">${land}</g></g>
        <circle cx="320" cy="120" r="92" fill="none" stroke="#fff" stroke-width="5" opacity=".8"/><ellipse cx="290" cy="85" rx="30" ry="16" fill="#fff" opacity=".25"/>
        ${[[255, 100, 0], [345, 150, .5], [372, 92, 1], [300, 160, 1.5]].map(([x, y, d]) => `<g class="sk-bob" style="animation-delay:${d}s">${skT(x, y, 26, '📍')}</g>`).join('')}
        ${pill(110, 120, 150, '各國做法不同', '#ffffffee')}${pill(534, 100, 170, '美國 2023 年裁定', '#ffffffee')}${pill(534, 140, 170, '招生不得考量種族', '#ffffffee')}`, skyG('s5', '#1b3a6b', '#6b4fa8'));
    }
  ]
};

/* 沒有專屬插圖的場景：用會所代表色、大圖示與漂浮小星星做成動態橫幅 */
function genericArt(c, sc, i) {
  const col = c.color || '#6c5ce7', ic = sc.icon || '📖';
  const f = Array.from({ length: 9 }, (_, k) => `<g class="sk-bob" style="animation-delay:${(k * .35).toFixed(2)}s">${skT(40 + k * 72 + (k % 2) * 14, 36 + (k * 53 % 170), 20 + (k % 3) * 6, k % 3 ? '✨' : ic, 'opacity=".55"')}</g>`).join('');
  return svgWrap(`<rect width="640" height="240" fill="url(#g${i})"/><circle cx="110" cy="260" r="170" fill="#fff" opacity=".18"/><circle cx="560" cy="-10" r="130" fill="#fff" opacity=".16"/>${f}
    <g class="sk-bob">${skT(320, 120, 96, ic)}</g>${sc.year ? pill(320, 208, Math.max(120, sc.year.length * 18 + 40), esc(sc.year), '#ffffffee', col) : ''}`,
    skyG('g' + i, shade(col, 70), shade(col, 20)));
}
function sceneArt(c, sc, i) {
  const fn = SCENE_ART[c.id] && SCENE_ART[c.id][i];
  return `<div class="sart">${fn ? fn() : genericArt(c, sc, i)}</div>`;
}
