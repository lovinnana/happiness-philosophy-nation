/* 幸福哲學國 ─ 娛樂休閒島：腦力激盪小遊戲（找貓咪、哲學小猜謎） */
const PLAY_GOLD = 300;   // 每關／每題第一次過關的金幣
const CAT_SIZES = [5, 6, 7, 8, 9];
// 關卡：每種大小 3 關，共 15 關（第 1～3 關 5×5、第 4～6 關 6×6……）
const CAT_LEVELS = CAT_SIZES.flatMap(n => [1, 2, 3].map(k => ({ n, k })));
const catDone = (ps, i) => !!ps.cats['L' + i] || (CAT_LEVELS[i].k === 1 && !!ps.cats[CAT_LEVELS[i].n]);   // 舊版每種大小一關的紀錄，算第一關
const CAT_COLORS = ['#ff9eb5', '#ffc98a', '#ffe66d', '#8ee6a6', '#7cc8ff', '#c9a6ff', '#ff9ee0', '#b7d97a', '#e0b890'];

(function () {
  const st = document.createElement('style');
  st.textContent = `
.catgrid{display:grid;gap:0;width:min(92vw,520px);margin:12px auto;border:3px solid #3b3358;border-radius:12px;overflow:hidden;background:#fff;touch-action:manipulation}
.catcell{aspect-ratio:1;display:flex;align-items:center;justify-content:center;font-size:inherit;overflow:hidden;min-width:0;line-height:1;cursor:pointer;user-select:none;border:0 solid #3b3358;transition:filter .1s}
.catcell:hover{filter:brightness(.93)}
.catcell.shake{animation:shk .45s;background-image:linear-gradient(#ff3b3b88,#ff3b3b88)}
@keyframes shk{20%{transform:translateX(-5px)}40%{transform:translateX(5px)}60%{transform:translateX(-4px)}80%{transform:translateX(4px)}}
.catcell .mk{color:#3b335877;font-size:.6em;font-weight:800}
.hearts{font-size:24px;letter-spacing:3px}
.gamecard{cursor:pointer;text-align:center;transition:transform .15s}.gamecard:hover{transform:translateY(-4px)}
.riddlechips{display:flex;flex-wrap:wrap;gap:6px;margin:8px 0}
.riddlechips button{width:38px;height:38px;border-radius:50%;border:2px solid var(--line);background:#fff;font-weight:800}
.riddlechips button.on{border-color:#ff8a4c;background:#fff1de}.riddlechips button.ok{background:#d8f3dc;border-color:#7bc67b}
.rbox{font-size:20px;line-height:1.8;background:#fff8e6;border-radius:18px;padding:16px 18px}
.rinput{width:100%;font-size:20px;padding:10px 14px;border:2px solid var(--line);border-radius:14px;margin:10px 0}
`;
  st.textContent += `
.catcard{background:linear-gradient(180deg,#fff,#fff4fb 60%,#eef7ff)}
.cattitle .wig{display:inline-block;animation:wig 1.6s ease-in-out infinite}
@keyframes wig{0%,100%{transform:rotate(-12deg)}50%{transform:rotate(14deg) translateY(-3px)}}
.mascotbar{display:flex;align-items:center;gap:12px;margin:10px auto;max-width:520px}
.mface{font-size:58px;line-height:1;animation:bob 2.4s ease-in-out infinite;filter:drop-shadow(0 4px 4px #0002)}
.mface.happy,.mface.love,.mface.win{animation:hop .6s ease-in-out 2}
.mface.sad,.mface.worried{animation:shk .5s}
@keyframes bob{0%,100%{transform:translateY(0)}50%{transform:translateY(-5px)}}
@keyframes hop{0%,100%{transform:translateY(0) scale(1)}40%{transform:translateY(-16px) scale(1.15)}}
.msay{flex:1;position:relative;background:#fff;border:2px solid #ffd0e8;border-radius:18px;padding:10px 14px;font-weight:700;color:#5a3b6b;box-shadow:0 3px 0 #ffd0e8}
.msay:before{content:'';position:absolute;left:-9px;top:50%;margin-top:-7px;border:7px solid transparent;border-right-color:#ffd0e8;border-left:0}
.side{display:flex;flex-direction:column;align-items:center;gap:2px}
.hearts{font-size:22px;letter-spacing:2px;white-space:nowrap}.hearts .hon{display:inline-block;animation:beat 1.2s infinite}.hearts .hoff{opacity:.6}
@keyframes beat{0%,100%{transform:scale(1)}50%{transform:scale(1.18)}}
.snd{border:0;background:#fff;border-radius:999px;padding:2px 10px;font-size:16px;box-shadow:0 1px 3px #0002;cursor:pointer}
.pawbar{display:flex;justify-content:center;align-items:center;gap:3px;margin:4px 0}
.pw{font-size:20px;filter:grayscale(1);opacity:.35;transition:all .3s}.pw.on{filter:none;opacity:1;transform:scale(1.2) rotate(-8deg)}
.oops{max-width:520px;margin:8px auto;background:#fff1f6;border:2px dashed #ff9ec4;color:#a4305f;border-radius:14px;padding:8px 12px;text-align:center;font-size:14px}
.catwrap{position:relative;max-width:540px;margin:0 auto}
.catgrid{border-radius:18px!important;box-shadow:0 8px 0 #3b335833,0 14px 24px #6c5ce733}
.catgrid.won{animation:wiggle .9s ease-in-out 1}
.catgrid.lost .catcell{filter:saturate(.6)}
@keyframes wiggle{0%,100%{transform:rotate(0)}25%{transform:rotate(-1.2deg) scale(1.02)}75%{transform:rotate(1.2deg) scale(1.02)}}
.catcell:hover{transform:scale(1.07);z-index:2;box-shadow:0 0 0 2px #fff,0 4px 10px #0003}
.catcell:active{transform:scale(.92)}
.catcell{position:relative}
.catcell .cat{display:inline-block;filter:drop-shadow(0 2px 2px #0003)}
.cat.pop{animation:popin .55s cubic-bezier(.2,1.7,.4,1)}
@keyframes popin{0%{transform:scale(0) rotate(-40deg)}100%{transform:scale(1) rotate(0)}}
.cat.dance{animation:dance 1s ease-in-out infinite}
@keyframes dance{0%,100%{transform:translateY(0) rotate(-6deg)}50%{transform:translateY(-6px) rotate(6deg)}}
.cat.peek{animation:popin .6s both;opacity:.85}
.fxp{position:absolute;font-size:20px;pointer-events:none;animation:floatup 1.2s ease-out both;z-index:5}
@keyframes floatup{0%{transform:translateY(0) scale(.5);opacity:0}20%{opacity:1}100%{transform:translateY(-70px) scale(1.3);opacity:0}}
.conf{position:fixed;top:-40px;z-index:100;pointer-events:none;animation:fall linear forwards}
@keyframes fall{to{transform:translateY(110vh) rotate(540deg)}}
.winbox{max-width:520px;margin:12px auto;text-align:center;background:linear-gradient(135deg,#fff7c9,#ffe0f0);border:3px solid #ffd45c;border-radius:22px;padding:12px}
.bigemoji{font-size:48px;animation:hop .7s ease-in-out infinite}
.coinpop{font-size:18px;animation:popin .7s .3s both}
.losebox{max-width:520px;margin:12px auto;text-align:center;background:#eef4ff;border:2px solid #b8cffb;border-radius:18px;padding:12px;color:#34548f}
details.rules summary{cursor:pointer;font-weight:700;color:#6c5ce7;margin:6px 0}
`;
  document.head.appendChild(st);
})();

function playState() {
  const p = me(); p.play = p.play || {};
  p.play.cats = p.play.cats || {}; p.play.riddles = p.play.riddles || {};
  return p.play;
}
function addGold(n) { const p = me(); p.gold = (p.gold || 0) + n; save(); renderTop(); }

/* ================= 找貓咪（皇后棋規則） ================= */
function shuf(a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
function randQueens(n) {
  const sol = [], used = new Set();
  (function rec(r) {
    if (r === n) return true;
    for (const c of shuf([...Array(n).keys()])) {
      if (used.has(c) || (r > 0 && Math.abs(c - sol[r - 1]) < 2)) continue;
      sol[r] = c; used.add(c);
      if (rec(r + 1)) return true;
      used.delete(c);
    }
    return false;
  })(0);
  return sol;
}
function growRegions(n, sol) {
  const reg = Array(n * n).fill(-1);
  sol.forEach((c, r) => { reg[r * n + c] = r; });
  let free = n * n - n;
  while (free > 0) {
    const cand = [];
    for (let i = 0; i < n * n; i++) {
      if (reg[i] !== -1) continue;
      const r = Math.floor(i / n), c = i % n, nb = [];
      if (r > 0 && reg[i - n] !== -1) nb.push(reg[i - n]);
      if (r < n - 1 && reg[i + n] !== -1) nb.push(reg[i + n]);
      if (c > 0 && reg[i - 1] !== -1) nb.push(reg[i - 1]);
      if (c < n - 1 && reg[i + 1] !== -1) nb.push(reg[i + 1]);
      if (nb.length) cand.push([i, nb]);
    }
    const [i, nb] = cand[Math.floor(Math.random() * cand.length)];
    reg[i] = nb[Math.floor(Math.random() * nb.length)]; free--;
  }
  return reg;
}
function countSolutions(n, reg, limit) {
  let cnt = 0; const cols = Array(n).fill(false), regs = Array(n).fill(false), pos = [];
  (function rec(r) {
    if (cnt >= limit) return;
    if (r === n) { cnt++; return; }
    for (let c = 0; c < n; c++) {
      const g = reg[r * n + c];
      if (cols[c] || regs[g] || (r > 0 && Math.abs(c - pos[r - 1]) < 2)) continue;
      cols[c] = regs[g] = true; pos[r] = c; rec(r + 1); cols[c] = regs[g] = false;
    }
  })(0);
  return cnt;
}
function connectedWithout(n, reg, cell, g) {
  let start = -1, total = 0;
  for (let i = 0; i < n * n; i++) if (i !== cell && reg[i] === g) { total++; if (start < 0) start = i; }
  if (!total) return false;
  const seen = new Set([start]), st = [start];
  while (st.length) {
    const i = st.pop(), r = Math.floor(i / n), c = i % n;
    for (const [dr, dc] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const rr = r + dr, cc = c + dc; if (rr < 0 || cc < 0 || rr >= n || cc >= n) continue;
      const j = rr * n + cc; if (j !== cell && reg[j] === g && !seen.has(j)) { seen.add(j); st.push(j); }
    }
  }
  return seen.size === total;
}
function genCats(n) {
  for (let t = 0; t < 200; t++) {
    const sol = randQueens(n), reg = growRegions(n, sol), seeds = new Set(sol.map((c, r) => r * n + c));
    let cnt = countSolutions(n, reg, 40);
    for (let k = 0; k < 600 && cnt > 1; k++) {
      const i = Math.floor(Math.random() * n * n); if (seeds.has(i)) continue;
      const r = Math.floor(i / n), c = i % n, nb = [];
      if (r > 0) nb.push(reg[i - n]); if (r < n - 1) nb.push(reg[i + n]); if (c > 0) nb.push(reg[i - 1]); if (c < n - 1) nb.push(reg[i + 1]);
      const opts = [...new Set(nb)].filter(g => g !== reg[i]); if (!opts.length) continue;
      const old = reg[i]; if (!connectedWithout(n, reg, i, old)) continue;
      reg[i] = opts[Math.floor(Math.random() * opts.length)];
      const c2 = countSolutions(n, reg, 40);
      if (c2 <= cnt) cnt = c2; else reg[i] = old;
    }
    if (cnt === 1) return { n, reg, sol, cell: Array(n * n).fill(0), lives: 3, over: false, won: false, msg: '', flash: -1, first: false };
  }
  return null;
}
let G = null;

function openCats(lv) {
  const ps = playState();
  if (lv === undefined) { lv = CAT_LEVELS.findIndex((_, i) => !catDone(ps, i)); if (lv < 0) lv = 0; }
  G = genCats(CAT_LEVELS[lv].n); G.lv = lv; initCatMood(); ui = { view: 'cats', clubId: null, step: 0, lv }; render(); window.scrollTo(0, 0);
}
function initCatMood() { G.faces = []; G.mood = 'idle'; G.say = pickSay(SAY.start); G.streak = 0; G.pop = -1; }
function openCatsSilent(n) { G = genCats(n); initCatMood(); }
function catReasons(i) {
  const n = G.n, r = Math.floor(i / n), c = i % n, out = [];
  for (let k = 0; k < n * n; k++) {
    if (k === i || G.cell[k] !== 2) continue;
    const kr = Math.floor(k / n), kc = k % n;
    if (kr === r) out.push('同一列已經有貓咪了');
    else if (kc === c) out.push('同一欄已經有貓咪了');
    else if (G.reg[k] === G.reg[i]) out.push('同一個顏色已經有貓咪了');
    if (Math.abs(kr - r) <= 1 && Math.abs(kc - c) <= 1) out.push('貓咪的四周（含斜角）不能有其他貓咪');
  }
  return [...new Set(out)];
}
const CAT_FACES = ['🐱', '😺', '😸', '😻', '🐈', '🐈‍⬛'];
const SAY = {
  start: ['喵～今天也一起動動腦吧！', '我是小貓老師，一起來找躲起來的貓咪！', '先從「顏色最小的格子」開始想想看喔～'],
  good: ['喵！答對了～', '太厲害啦！✨', '就是這裡！你好會推理！', '好棒好棒，貓咪被你找到了！', '咕嚕咕嚕～我好開心！'],
  streak: n => n + ' 連擊！🔥 你的腦袋正在發光！',
  bad: ['哎呀，不是這裡～沒關係，再想想！', '喵嗚～差一點點，別灰心！', '錯誤也是推理的一部分喔，繼續加油！'],
  last: ['🙀 只剩最後一次機會了，慢慢想，不急！'],
  lose: ['😿 這次貓咪躲得太好了。沒關係，再來一局，你一定可以的！'],
  win: ['🎉 全部找到啦！你是最棒的貓咪偵探！']
};
const pickSay = a => a[Math.floor(Math.random() * a.length)];

/* 小小音效（預設關閉，教室安靜用） */
let SND = (() => { try { return localStorage.getItem('hpn.sound') === '1'; } catch (e) { return false; } })(), AC = null;
function tone(seq) {
  if (!SND) return;
  try {
    AC = AC || new (window.AudioContext || window.webkitAudioContext)();
    let t = AC.currentTime;
    seq.forEach(([f, d, type, vol, f2]) => {
      const o = AC.createOscillator(), g = AC.createGain();
      o.type = type || 'sine'; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d);
      g.gain.setValueAtTime(vol || .12, t); g.gain.exponentialRampToValueAtTime(.001, t + d);
      o.connect(g); g.connect(AC.destination); o.start(t); o.stop(t + d + .02); t += d * .85;
    });
  } catch (e) {}
}
const SFX = {
  mark: () => tone([[520, .05, 'triangle', .06]]),
  good: () => tone([[660, .1, 'triangle'], [880, .14, 'triangle']]),
  bad: () => tone([[300, .16, 'sawtooth', .07, 180]]),
  meow: () => tone([[500, .22, 'sine', .12, 880], [800, .25, 'sine', .1, 420]]),
  win: () => tone([[523, .12, 'triangle'], [659, .12, 'triangle'], [784, .12, 'triangle'], [1047, .3, 'triangle']]),
  lose: () => tone([[392, .2, 'sine'], [330, .2, 'sine'], [262, .4, 'sine']])
};
function toggleSnd() { SND = !SND; try { localStorage.setItem('hpn.sound', SND ? '1' : '0'); } catch (e) {} if (SND) SFX.meow(); paintCats(); }

/* 特效：飄出的小愛心／星星 */
function fxAt(i, list) {
  const box = document.querySelector('.catwrap'), cell = box && box.querySelectorAll('.catcell')[i]; if (!cell) return;
  const b = box.getBoundingClientRect(), r = cell.getBoundingClientRect();
  list.forEach((e, k) => {
    const s = document.createElement('span'); s.className = 'fxp'; s.textContent = e;
    s.style.left = (r.left - b.left + r.width / 2 + (k - list.length / 2) * 14) + 'px'; s.style.top = (r.top - b.top) + 'px';
    s.style.animationDelay = (k * 70) + 'ms'; box.appendChild(s); setTimeout(() => s.remove(), 1400);
  });
}
function confetti() {
  const em = ['🎉', '✨', '🐱', '💖', '⭐', '🐾', '🎊', '💰'];
  for (let k = 0; k < 46; k++) {
    const s = document.createElement('span'); s.className = 'conf'; s.textContent = em[k % em.length];
    s.style.left = Math.random() * 100 + 'vw'; s.style.fontSize = 18 + Math.random() * 22 + 'px';
    s.style.animationDuration = 2 + Math.random() * 2 + 's'; s.style.animationDelay = Math.random() * .8 + 's';
    document.body.appendChild(s); setTimeout(() => s.remove(), 5200);
  }
}

function catTap(i) {
  if (!G || G.over || G.won) return;
  const v = G.cell[i]; let fx = null; G.pop = -1;
  if (v === 0) { G.cell[i] = 1; SFX.mark(); }
  else if (v === 1) {
    const r = Math.floor(i / G.n), c = i % G.n, why = catReasons(i);
    G.cell[i] = 2;
    if (G.sol[r] !== c) {
      G.lives--; G.cell[i] = 1; G.flash = i; G.streak = 0;
      G.msg = (why.length ? why.join('；') + '。' : '雖然沒有違反規則，但照著線索推下去，答案不在這裡。');
      G.say = pickSay(SAY.bad); G.mood = G.lives === 1 ? 'worried' : 'sad';
      if (G.lives === 1) G.say = SAY.last[0];
      SFX.bad();
      if (G.lives <= 0) { G.over = true; G.msg = ''; G.say = SAY.lose[0]; G.mood = 'sad'; setTimeout(SFX.lose, 350); }
    } else {
      G.msg = ''; G.faces[i] = CAT_FACES[Math.floor(Math.random() * CAT_FACES.length)]; G.pop = i; G.streak++;
      G.say = G.streak >= 2 && G.streak < G.n ? SAY.streak(G.streak) : pickSay(SAY.good); G.mood = G.streak >= 3 ? 'love' : 'happy';
      fx = ['❤️', '✨']; SFX.good(); if (G.streak % 2 === 0) setTimeout(SFX.meow, 160);
      if (G.cell.filter(x => x === 2).length === G.n) catWin();
    }
  } else G.cell[i] = 0;
  paintCats();
  if (fx) fxAt(i, G.won ? ['❤️', '✨', '💖'] : fx);
  if (G.won) { confetti(); SFX.win(); }
}
function catWin() {
  G.won = true; G.mood = 'win'; G.say = pickSay(SAY.win); const ps = playState();
  const lv = G.lv || 0;
  if (!catDone(ps, lv)) { ps.cats['L' + lv] = true; G.first = true; addGold(PLAY_GOLD); }
  save();
}
function paintCats() { const b = $('catbox'); if (b) b.innerHTML = catsHTML(); G.flash = -1; }
const MOOD = { idle: '😺', happy: '😸', love: '😻', worried: '🙀', sad: '😿', win: '😽' };
function catsHTML() {
  const n = G.n, g = G.reg;
  const cells = G.cell.map((v, i) => {
    const r = Math.floor(i / n), c = i % n, rg = g[i];
    const b = (cond, side) => `border-${side}-width:${cond ? 3 : 1}px;`;
    const style = `background:${CAT_COLORS[rg % CAT_COLORS.length]};` +
      b(r > 0 && g[i - n] !== rg, 'top') + b(r < n - 1 && g[i + n] !== rg, 'bottom') + b(c > 0 && g[i - 1] !== rg, 'left') + b(c < n - 1 && g[i + 1] !== rg, 'right');
    const face = G.faces[i] || '🐱';
    const show = G.over ? (G.sol[r] === c ? `<span class="cat peek">${face}</span>` : (v === 1 ? '<span class="mk">✕</span>' : '')) : v === 2 ? `<span class="cat ${G.pop === i ? 'pop' : (G.won ? 'dance' : '')}">${face}</span>` : v === 1 ? '<span class="mk">✕</span>' : '';
    return `<div class="catcell ${G.flash === i ? 'shake' : ''}" style="${style}border-color:#3b335855" onclick="catTap(${i})" role="button" aria-label="第${r + 1}列第${c + 1}欄">${show}</div>`;
  }).join('');
  const placed = G.cell.filter(x => x === 2).length;
  const hearts = [0, 1, 2].map(k => `<span class="${k < G.lives ? 'hon' : 'hoff'}">${k < G.lives ? '❤️' : '🤍'}</span>`).join('');
  const paws = Array.from({ length: n }, (_, k) => `<span class="${k < placed ? 'pw on' : 'pw'}">🐾</span>`).join('');
  const ps = playState();
  return `<div class="mascotbar"><div class="mface ${G.mood}">${MOOD[G.mood]}</div><div class="msay">${esc(G.say)}</div>
    <div class="side"><span class="hearts" title="剩餘機會">${hearts}</span><button class="snd" onclick="toggleSnd()" title="音效開關">${SND ? '🔊' : '🔇'}</button></div></div>
  <div class="pawbar">${paws}<span class="muted" style="margin-left:6px">${placed}/${n}</span></div>
  ${G.msg ? `<div class="oops">💭 ${esc(G.msg)}</div>` : ''}
  <div class="catwrap"><div class="catgrid ${G.won ? 'won' : ''} ${G.over ? 'lost' : ''}" style="grid-template-columns:repeat(${n},minmax(0,1fr));font-size:calc(min(92vw,520px) / ${n} * .6)">${cells}</div></div>
  ${G.won ? `<div class="winbox"><div class="bigemoji">🎉😻🎉</div><h3>全部找到了！你是貓咪偵探！</h3>
    ${G.first ? `<div class="chip gold coinpop">🪙 +${PLAY_GOLD} 金幣（共 ${me().gold}）</div>` : `<div class="muted">這個大小的金幣已經領過囉，練習也很棒！🐾</div>`}</div>` : ''}
  ${G.over ? `<div class="losebox">🌈 沒關係！每一次嘗試都讓你更會推理。貓咪的位置已經顯示出來了，看看你有沒有猜對呢？</div>` : ''}
  <div class="row" style="justify-content:center;margin-top:12px">
    <button class="btn ghost" onclick="openCats(${n})">🔄 ${G.over ? '再挑戰一次' : '換一題'}（${n}×${n}）</button>
    ${n < 9 && (G.won || ps.cats[n]) ? `<button class="btn orange" onclick="openCats(${n + 1})">挑戰 ${n + 1}×${n + 1} →</button>` : ''}
  </div>`;
}
function viewCats() {
  if (!G) { const lv = ui.lv || 0; openCatsSilent(CAT_LEVELS[lv].n); G.lv = lv; }
  const ps = playState(), done = CAT_LEVELS.filter((_, i) => catDone(ps, i)).length;
  const tabs = `<div class="muted" style="width:100%">第 ${(G.lv || 0) + 1} 關（${G.n}×${G.n}）・已通關 ${done}/${CAT_LEVELS.length}</div>` + CAT_LEVELS.map((L, i) => `<button class="opt ${(G.lv || 0) === i ? 'on' : ''}" title="${L.n}×${L.n}" onclick="openCats(${i})">${catDone(ps, i) ? '✅' : ''}${i + 1}</button>`).join('');
  return `<div class="card catcard"><h2 class="cattitle">🐱 找貓咪 <span class="wig">🐾</span></h2>
  <div class="row" style="margin:8px 0">${tabs}</div>
  <details class="rules" ${G.cell.every(x => x === 0) ? 'open' : ''}><summary>📖 遊戲規則（點我展開／收合）</summary>
  <div class="bubble" style="font-size:15px;min-height:0;line-height:1.8">
  <b>規則：</b>每一<b>列</b>、每一<b>欄</b>、每一種<b>顏色</b>，都剛好要有一隻貓咪；而且貓咪的<b>四周一圈（含斜角）</b>不能有別隻貓咪。<br>
  <b>玩法：</b>點一下格子標記 ✕（表示這裡沒有貓），再點一下放貓咪 🐱，再點一下清除。放錯貓咪的位置 <b>三次</b>就輸了！<br>
  <b>關卡：</b>共 ${CAT_LEVELS.length} 關，每 3 關格子變大一次（5×5 到 9×9）。<br><b>獎勵：</b>每一關第一次成功，可得 <b>${PLAY_GOLD} 金幣</b>。</div></details>
  <div id="catbox">${catsHTML()}</div></div>`;
}

/* ================= 哲學小猜謎 ================= */
const RIDDLES = [
  { q: '他說：「我知道我一無所知。」他在雅典街頭到處拉人問問題，最後被判死刑，卻不肯逃走。他是誰？', a: ['蘇格拉底', 'socrates'], hint: '他的學生叫柏拉圖。', ex: '蘇格拉底用不斷提問的「產婆術」，幫人發現自己想法中的矛盾。承認自己無知，是智慧的起點。' },
  { q: '「我思故我在」——只要我還在懷疑、在思考，我就一定存在。這句名言是哪位哲學家說的？', a: ['笛卡兒', '笛卡爾', '笛卡尔', 'descartes'], hint: '法國哲學家，名字三個字，也發明了座標系。', ex: '笛卡兒懷疑一切可以被懷疑的事，最後發現「正在懷疑的我」無法被懷疑，這是他思考的起點。' },
  { q: '一群人從小被綁在洞穴裡，只看得到牆上的影子，以為影子就是世界的全部。這個「洞穴比喻」出自哪位哲學家？', a: ['柏拉圖', 'plato'], hint: '他是蘇格拉底的學生、亞里斯多德的老師。', ex: '柏拉圖用洞穴提醒我們：我們以為的「真實」，可能只是被限制的觀點。' },
  { q: '一艘船壞了，木板一塊一塊被換成新的，最後全部都換掉了。請問：它還是「原來那艘船」嗎？這個著名的思想實驗叫什麼？', a: ['忒修斯之船', '特修斯之船', '忒修斯的船', '特修斯的船', '忒修斯', '特修斯'], hint: '名字來自一位希臘神話英雄。', ex: '這題在問「同一個東西」怎麼定義。你每天身體的細胞也在更換，那你還是昨天的你嗎？' },
  { q: '失控的電車即將撞死五個人，你可以拉下拉桿讓它轉向，但另一條軌道上會撞死一個人。你拉不拉？這個倫理難題叫什麼？', a: ['電車難題', '電車問題', '電車困境', '電車', 'trolley'], hint: '一種會在軌道上跑的交通工具。', ex: '這題讓人分辨「結果最好」（功利主義）和「行為本身對不對」（義務論）兩種想法。' },
  { q: '主張「讓最多人得到最大的幸福」才是對的行為，這個倫理思想叫什麼？（四個字）', a: ['功利主義', '效益主義', '功利論'], hint: '代表人物是邊沁與彌爾。', ex: '功利主義看行為的「結果」。但它也被質疑：如果犧牲少數人能讓多數人快樂，這樣可以嗎？' },
  { q: '亞里斯多德認為，好的品德常常是在「太多」和「太少」兩個極端之間，取得剛剛好的位置。例如勇敢介於魯莽與膽小之間。這個想法叫什麼？', a: ['中庸', '中庸之道', '中道', '適度', '黃金中道'], hint: '兩個字，孔子也很重視這個概念。', ex: '「剛剛好」不是平均，而是依情境做出適當的判斷，這需要智慧與練習。' },
  { q: '「面對自己無法控制的事，就只管好自己的想法與反應。」這種強調理性與內心平靜的古希臘哲學，叫什麼學派？', a: ['斯多葛', '斯多噶', '斯多葛學派', '斯多噶學派', '斯多亞', 'stoic'], hint: '英文 Stoic，現在形容人「很淡定、不輕易動搖」。', ex: '斯多葛學派提醒：分清楚「我能控制的」與「我不能控制的」，可以減少許多不必要的焦慮。' },
  { q: '假設你要設計一個社會的規則，但你「不知道」自己出生後會是富是窮、是男是女、是強是弱。這個幫助我們思考公平的想像工具，叫什麼？（四個字）', a: ['無知之幕', '無知面紗', '無知的面紗'], hint: '一種把「身分」遮住的布。', ex: '哲學家羅爾斯提出，如果不知道自己的位置，人就會傾向設計一個對所有人都公平的制度。' },
  { q: '「你的行為，應該要能夠成為所有人都遵守的普遍法則。」提出這個「定言令式」的德國哲學家是誰？', a: ['康德', 'kant'], hint: '他的作息準到鄰居靠他散步的時間對錶。', ex: '康德看重「行為本身是否合乎義務」，而不是只看結果。例如「說謊」就算能得到好處，也不能成為人人遵守的法則。' },
  { q: '老子說：「上善若＿＿，＿＿善利萬物而不爭。」最高的善，像什麼？', a: ['水'], hint: '它柔軟、會往低處流，卻能穿石。', ex: '水滋養萬物卻不與人爭，又能順著環境改變形狀。老子用它說明柔軟與謙下的力量。' },
  { q: '孟子認為人天生就有「惻隱之心」（看到小孩快掉進井裡，會立刻心驚想救）。因此他主張人性本來是什麼？（一個字）', a: ['善', '性善', '本善', '人性本善'], hint: '另一位儒家荀子主張的剛好相反。', ex: '孟子認為人有向善的「種子」，教育與環境是讓它長大；荀子則認為人性需要禮法來約束。' },
  { q: '莊子夢見自己變成了一隻在花間飛舞的什麼，醒來後分不清「是莊周夢見它，還是它夢見莊周」？', a: ['蝴蝶', '蝶'], hint: '會飛、翅膀很漂亮的昆蟲。', ex: '「莊周夢蝶」讓人想一想：我們怎麼確定眼前的現實是真實的？也可以學到放下執著、自在變化的態度。' },
  { q: "「人不能兩次踏進同一條河流」，因為河水一直在流、你也一直在變。說這句話、主張「萬物流變」的古希臘哲學家是誰？", a: ["赫拉克利特","赫拉克利圖斯","赫拉克里特","heraclitus"], hint: "名字開頭是「赫拉」，他認為世界的本源是「火」。", ex: "世界沒有永遠不變的東西。煩惱會過去，快樂也會過去，懂得這點，比較能珍惜當下。" },
  { q: "「己所不欲，勿施於人。」孔子和學生的對話紀錄，被整理成哪一本書？", a: ["論語"], hint: "兩個字，國文課一定會讀到。", ex: "「自己不想要的，就不要加在別人身上」被稱為道德的黃金律，很多文化都有類似的說法。" },
  { q: "孔子說：「知之為知之，不知為不知，是＿也。」空格是哪一個字？", a: ["知","智"], hint: "一個字，跟蘇格拉底的「我知道我一無所知」很像。", ex: "誠實面對自己不懂的地方，才有可能真正學會，這本身就是一種智慧。" },
  { q: "他主張人生的目的是快樂，但真正的快樂是「身體沒有痛苦、心靈沒有煩擾」，所以要過簡單的生活、珍惜友誼。這位古希臘哲學家是誰？", a: ["伊比鳩魯","伊比鳩魯學派","epicurus"], hint: "名字開頭是「伊比」，常被誤會成鼓勵大吃大喝。", ex: "伊比鳩魯說，一塊麵包和一杯水，加上好朋友，就足以讓人快樂。快樂不一定要很昂貴。" },
  { q: "沙特說：「存在先於本質。」人不是生下來就被決定好的，而是透過一次次的選擇，成為自己。這種思想叫什麼主義？", a: ["存在主義","existentialism"], hint: "四個字，代表人物還有卡繆、西蒙波娃。", ex: "存在主義提醒我們：我們有選擇的自由，也要為自己的選擇負責。" },
  { q: "希臘神話中，有個人被懲罰每天推巨石上山，石頭到了山頂又滾下來，永遠重複。卡繆卻說「我們應該想像他是幸福的」。這個人是誰？", a: ["薛西弗斯","西西弗斯","西緒福斯","sisyphus"], hint: "名字開頭是「薛」。", ex: "卡繆認為，就算人生看起來重複、沒有標準意義，只要我們全心投入、為自己而活，就能找到幸福。" },
  { q: "提出「需求層次理論」，認為人在滿足吃飽、安全、被愛、被尊重之後，最高層的需求是「自我實現」的心理學家是誰？", a: ["馬斯洛","maslow"], hint: "三個字，他的理論常被畫成一座金字塔。", ex: "這個理論提醒我們：幸福不只是物質滿足，也包含歸屬感、被肯定，以及成為想成為的自己。" },
  { q: "他認為幸福不是一時的開心，而是「一輩子依照德行好好活著、發揮自己的潛能」。他是柏拉圖的學生，也是亞歷山大大帝的老師。他是誰？", a: ["亞里斯多德","亞里士多德","亞理斯多德","aristotle"], hint: "五個字，前面猜謎「中庸」也是他提出的。", ex: "亞里斯多德把幸福稱為 eudaimonia，意思接近「活得好、活得有意義」，而不只是感覺很爽。" },
  { q: "兩個嫌犯被分開審問：都不招各關 1 年；一個招、一個不招，招的放走、不招的關 10 年；都招各關 5 年。結果兩人常常都選擇招供。這個說明「各自聰明，結果大家都更糟」的問題叫什麼？", a: ["囚徒困境","囚犯困境","囚犯的兩難","囚徒的困境"], hint: "四個字，開頭是「囚」。", ex: "囚徒困境說明了信任與合作的重要。分組報告、環境保護，都常出現這種「大家都想偷懶，結果全部一起糟」的情況。" },
  { q: "「如無必要，勿增實體。」兩種解釋都說得通的時候，選假設比較少、比較簡單的那一個。這個思考原則叫什麼？", a: ["奧坎剃刀","奧卡姆剃刀","奧坎的剃刀","奧卡姆的剃刀","剃刀"], hint: "一種刮鬍子的工具，前面加上一位修士的名字。", ex: "把多餘的假設「剃掉」，能幫助我們避免想太多、自己嚇自己，也是科學常用的原則。" },
  { q: "戰國時代，有一位思想家主張「兼愛」（愛人不分親疏遠近）和「非攻」（反對侵略戰爭），還會親自去幫弱小的國家守城。他是誰？", a: ["墨子","墨翟"], hint: "他創立了「墨家」。", ex: "墨子認為天下大亂是因為人只愛自己。如果大家都能像愛自己一樣愛別人，戰爭和爭奪就會減少。" },
  { q: "明代王陽明主張：真正的「知道」一定會表現在行動上；知道卻不去做，其實等於還不知道。這個主張叫什麼？（四個字）", a: ["知行合一"], hint: "「知道」和「行動」要合在一起。", ex: "例如知道熬夜傷身卻每天熬夜，王陽明會說你還沒有真的「知道」。學到的道理，要在生活中練習。" },
  { q: "邊塞的老人走失了一匹馬，鄰居來安慰，他說：「怎麼知道這不是福氣呢？」後來馬竟帶回一匹駿馬。這個提醒我們「禍福會互相轉換」的成語是什麼？", a: ["塞翁失馬","塞翁失馬焉知非福","塞翁失馬焉知非福"], hint: "四個字，主角是住在邊塞的老翁。", ex: "當下覺得倒楣的事，未必真的是壞事。用比較長的時間來看，能讓我們少一點焦慮。" },
  { q: "中樂透或買到新手機時超開心，但過一陣子快樂就回到原點，又開始想要下一個。心理學把這種現象叫什麼？", a: ["享樂適應","快樂適應","享樂跑步機","享樂水車","快樂水車","享樂踏車"], hint: "開頭是「享樂」，後面兩個字是「習慣某件事」的意思。", ex: "人很快會習慣新擁有的東西。所以研究發現，把錢花在體驗、和朋友相處、幫助別人，快樂往往更持久。" },
  { q: "全神貫注做一件有點挑戰、又剛好做得到的事，忘了時間的流逝，事後覺得很充實。心理學家契克森米哈伊把這種狀態叫什麼？", a: ["心流","flow"], hint: "兩個字，像水一樣「流」動。", ex: "心流常出現在運動、畫畫、演奏、解題的時候。找到讓你進入心流的事，是很重要的幸福來源。" },
  { q: "「那些殺不死我的，會使我更強大。」說出這句話、留著大鬍子、還宣稱「上帝已死」的德國哲學家是誰？", a: ["尼采","nietzsche"], hint: "兩個字，第一個字是「尼」。", ex: "尼采鼓勵人不要逃避痛苦，而是把困難當成成長的機會，勇敢創造屬於自己的價值。" },
  { q: "佛陀說人生有「苦」，而苦的主要來源是什麼？（兩個字，就是一直想要、放不下的心）", a: ["執著","貪愛","渴愛","慾望","欲望","貪念","貪心"], hint: "開頭是「執」，意思是抓著不放。", ex: "佛教認為放下過度的執著，不是什麼都不要，而是不被「一定要得到」綁住，心才會自在。" }
];
let RQ = { idx: 0, hint: false, state: '', input: '' };

function normAns(s) { return String(s).toLowerCase().replace(/[\s，。？！、「」『』"'．.,!?＿_（）()]/g, ''); }
function openRiddle(i) {
  const ps = playState();
  if (i === undefined) { i = RIDDLES.findIndex((r, k) => !ps.riddles[k]); if (i < 0) i = 0; }
  RQ = { idx: i, hint: false, state: '', input: '' };
  if (ui.view !== 'riddle') { ui = { view: 'riddle', clubId: null, step: 0 }; render(); window.scrollTo(0, 0); } else render();
}
function riddleSubmit() {
  const r = RIDDLES[RQ.idx], v = normAns($('rin').value); RQ.input = $('rin').value;
  if (!v) return;
  const ps = playState(), ok = r.a.some(a => v === normAns(a) || v.includes(normAns(a)));
  if (ok) {
    if (!ps.riddles[RQ.idx]) { ps.riddles[RQ.idx] = true; RQ.state = 'first'; addGold(PLAY_GOLD); } else RQ.state = 'again';
  } else { RQ.state = 'wrong'; }
  save(); render();
}
function riddleHint() { RQ.hint = true; RQ.input = $('rin') ? $('rin').value : ''; render(); }
function riddleGiveUp() { RQ.state = 'reveal'; render(); }
function riddleNext() {
  const ps = playState(); let n = RQ.idx;
  for (let k = 1; k <= RIDDLES.length; k++) { const j = (RQ.idx + k) % RIDDLES.length; if (!ps.riddles[j]) { n = j; break; } n = (RQ.idx + 1) % RIDDLES.length; }
  openRiddle(n);
}
function viewRiddle() {
  const ps = playState(), r = RIDDLES[RQ.idx], done = RIDDLES.filter((_, k) => ps.riddles[k]).length;
  const chips = RIDDLES.map((_, k) => `<button class="${RQ.idx === k ? 'on' : ''} ${ps.riddles[k] ? 'ok' : ''}" onclick="openRiddle(${k})">${ps.riddles[k] ? '✓' : k + 1}</button>`).join('');
  const solved = RQ.state === 'first' || RQ.state === 'again' || RQ.state === 'reveal';
  let fb = '';
  if (RQ.state === 'wrong') fb = `<div class="card" style="background:#fff1f1;margin-top:8px">🤔 還不是這個答案，再想想！${RQ.hint ? '' : '（可以按「提示」）'}</div>`;
  if (RQ.state === 'first') fb = `<div class="card" style="background:#e9f9ee;margin-top:8px"><b>🎉 答對了！答案：${esc(r.a[0])}</b> <span class="chip gold">💰 +${PLAY_GOLD} 金幣（共 ${me().gold}）</span><p>${esc(r.ex)}</p></div>`;
  if (RQ.state === 'again') fb = `<div class="card" style="background:#e9f9ee;margin-top:8px"><b>🎉 答對了！答案：${esc(r.a[0])}</b>（這題的金幣已經領過囉）<p>${esc(r.ex)}</p></div>`;
  if (RQ.state === 'reveal') fb = `<div class="card" style="background:#fff8e6;margin-top:8px"><b>答案：${esc(r.a[0])}</b>（看答案不會得到金幣）<p>${esc(r.ex)}</p></div>`;
  return `<div class="card"><h2>🧩 哲學小猜謎</h2>
  <div class="muted">答對一題可得 ${PLAY_GOLD} 金幣（每題只領一次）。已解開 ${done}/${RIDDLES.length} 題。</div>
  <div class="riddlechips">${chips}</div>
  <div class="rbox"><b>第 ${RQ.idx + 1} 題</b>　${esc(r.q)}</div>
  ${RQ.hint ? `<div class="card" style="background:#eef6ff;margin-top:8px">💡 提示：${esc(r.hint)}</div>` : ''}
  ${solved ? '' : `<input id="rin" class="rinput" placeholder="輸入你的答案" value="${esc(RQ.input)}" onkeydown="if(event.key==='Enter')riddleSubmit()" autocomplete="off">`}
  ${fb}
  <div class="row" style="margin-top:10px">
    ${solved ? `<button class="btn orange" onclick="riddleNext()">下一題 →</button>`
      : `<button class="btn orange" onclick="riddleSubmit()">送出答案</button><button class="btn ghost" onclick="riddleHint()">💡 提示</button><button class="btn ghost" onclick="riddleGiveUp()">看答案</button>`}
  </div></div>`;
}

/* ================= 娛樂休閒島首頁 ================= */
function viewPlay() {
  const ps = playState(), nc = CAT_LEVELS.filter((_, i) => catDone(ps, i)).length, nr = RIDDLES.filter((_, k) => ps.riddles[k]).length;
  return `<div class="card"><h2>🎡 娛樂休閒島</h2><div class="muted">上課辛苦了，來玩玩腦力激盪的小遊戲，喘口氣吧！過關還可以賺金幣喔～</div>
  <div class="items" style="margin-top:14px">
    <div class="rolecard gamecard" onclick="openCats()"><div style="font-size:60px">🐱</div><h3>找貓咪</h3><div class="muted">用推理找出每一隻貓咪的位置。<br>共 ${CAT_LEVELS.length} 關，5×5 到 9×9</div><div class="chip" style="margin-top:6px">已通關 ${nc}/${CAT_LEVELS.length}</div></div>
    <div class="rolecard gamecard" onclick="openRiddle()"><div style="font-size:60px">🧩</div><h3>哲學小猜謎</h3><div class="muted">猜猜這些哲學家與觀念，<br>答對有金幣</div><div class="chip" style="margin-top:6px">已解開 ${nr}/${RIDDLES.length}</div></div>
  </div>
  <p class="muted" style="margin-top:12px">每個關卡／每一題的金幣只會領一次，重複玩是純粹好玩，沒有金幣。</p></div>`;
}
