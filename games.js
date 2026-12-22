/* 幸福哲學國 ─ 娛樂休閒島：腦力激盪小遊戲（找貓咪、哲學小猜謎） */
const PLAY_GOLD = 100;
const CAT_SIZES = [5, 6, 7, 8, 9];
const CAT_COLORS = ['#ffb3ba', '#ffd9a8', '#fff3a0', '#b9f0c4', '#a9dcff', '#d5bcff', '#ffc4ec', '#cbd9b0', '#e3c9a4'];

(function () {
  const st = document.createElement('style');
  st.textContent = `
.catgrid{display:grid;gap:0;width:min(92vw,520px);margin:12px auto;border:3px solid #3b3358;border-radius:12px;overflow:hidden;background:#fff;touch-action:manipulation}
.catcell{aspect-ratio:1;display:flex;align-items:center;justify-content:center;font-size:clamp(18px,5.4vw,34px);cursor:pointer;user-select:none;border:0 solid #3b3358;transition:filter .1s}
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

function openCats(n) {
  const ps = playState();
  n = n || CAT_SIZES.find(s => !ps.cats[s]) || 7;
  G = genCats(n); ui = { view: 'cats', clubId: null, step: 0, n }; render(); window.scrollTo(0, 0);
}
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
function catTap(i) {
  if (!G || G.over || G.won) return;
  const v = G.cell[i];
  if (v === 0) G.cell[i] = 1;
  else if (v === 1) {
    const r = Math.floor(i / G.n), c = i % G.n, why = catReasons(i);
    G.cell[i] = 2;
    if (G.sol[r] !== c) {
      G.lives--; G.cell[i] = 1; G.flash = i;
      G.msg = '❌ 這裡不是貓咪的位置！' + (why.length ? why.join('；') + '。' : '雖然沒有違反規則，但照著線索推下去，答案不在這裡。再想想！');
      if (G.lives <= 0) { G.over = true; G.msg = '💔 找錯三次了，這一局結束。再挑戰一次吧！'; }
    } else {
      G.msg = '';
      if (G.cell.filter(x => x === 2).length === G.n) catWin();
    }
  } else G.cell[i] = 0;
  paintCats();
}
function catWin() {
  G.won = true; const ps = playState();
  if (!ps.cats[G.n]) { ps.cats[G.n] = true; G.first = true; addGold(PLAY_GOLD); }
  save();
}
function paintCats() { const b = $('catbox'); if (b) b.innerHTML = catsHTML(); G.flash = -1; }
function catsHTML() {
  const n = G.n, g = G.reg;
  const cells = G.cell.map((v, i) => {
    const r = Math.floor(i / n), c = i % n, rg = g[i];
    const b = (cond, side) => `border-${side}-width:${cond ? 3 : 1}px;`;
    const style = `background:${CAT_COLORS[rg % CAT_COLORS.length]};` +
      b(r > 0 && g[i - n] !== rg, 'top') + b(r < n - 1 && g[i + n] !== rg, 'bottom') + b(c > 0 && g[i - 1] !== rg, 'left') + b(c < n - 1 && g[i + 1] !== rg, 'right');
    const show = G.over ? (G.sol[r] === c ? '🐱' : (v === 1 ? '<span class="mk">✕</span>' : '')) : v === 2 ? '🐱' : v === 1 ? '<span class="mk">✕</span>' : '';
    return `<div class="catcell ${G.flash === i ? 'shake' : ''}" style="${style}border-color:#3b335855" onclick="catTap(${i})" role="button" aria-label="第${r + 1}列第${c + 1}欄">${show}</div>`;
  }).join('');
  const placed = G.cell.filter(x => x === 2).length;
  const hearts = '❤️'.repeat(G.lives) + '🖤'.repeat(3 - G.lives);
  const ps = playState();
  return `<div class="row" style="justify-content:center;gap:18px"><span class="hearts" title="剩餘機會">${hearts}</span><span class="chip">🐱 ${placed}/${n}</span></div>
  ${G.msg ? `<div class="card" style="background:#fff1f1;text-align:center;margin:8px 0;padding:10px">${esc(G.msg)}</div>` : ''}
  <div class="catgrid" style="grid-template-columns:repeat(${n},1fr)">${cells}</div>
  ${G.won ? `<div class="card" style="background:#e9f9ee;text-align:center"><div style="font-size:44px">🎉🐱🎉</div><h3>全部找到了！</h3>
    ${G.first ? `<div class="chip gold" style="font-size:18px">💰 +${PLAY_GOLD} 金幣（共 ${me().gold}）</div>` : `<div class="muted">這個大小的金幣已經領過囉，練習也很棒！</div>`}</div>` : ''}
  <div class="row" style="justify-content:center;margin-top:10px">
    <button class="btn ghost" onclick="openCats(${n})">🔄 換一題（${n}×${n}）</button>
    ${n < 9 && (G.won || ps.cats[n]) ? `<button class="btn orange" onclick="openCats(${n + 1})">挑戰 ${n + 1}×${n + 1} →</button>` : ''}
  </div>`;
}
function viewCats() {
  if (!G) G = genCats(ui.n || 5);
  const ps = playState();
  const tabs = CAT_SIZES.map(s => `<button class="opt ${G.n === s ? 'on' : ''}" onclick="openCats(${s})">${s}×${s}${ps.cats[s] ? ' ✅' : ''}</button>`).join('');
  return `<div class="card"><h2>🐱 找貓咪</h2>
  <div class="row" style="margin:8px 0">${tabs}</div>
  <div class="bubble" style="font-size:15px;min-height:0;line-height:1.8">
  <b>規則：</b>每一<b>列</b>、每一<b>欄</b>、每一種<b>顏色</b>，都剛好要有一隻貓咪；而且貓咪的<b>四周一圈（含斜角）</b>不能有別隻貓咪。<br>
  <b>玩法：</b>點一下格子標記 ✕（表示這裡沒有貓），再點一下放貓咪 🐱，再點一下清除。放錯貓咪的位置 <b>三次</b>就輸了！<br>
  <b>獎勵：</b>每個大小第一次成功，可得 <b>${PLAY_GOLD} 金幣</b>。</div>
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
  { q: '莊子夢見自己變成了一隻在花間飛舞的什麼，醒來後分不清「是莊周夢見它，還是它夢見莊周」？', a: ['蝴蝶', '蝶'], hint: '會飛、翅膀很漂亮的昆蟲。', ex: '「莊周夢蝶」讓人想一想：我們怎麼確定眼前的現實是真實的？也可以學到放下執著、自在變化的態度。' }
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
  const ps = playState(), nc = CAT_SIZES.filter(s => ps.cats[s]).length, nr = RIDDLES.filter((_, k) => ps.riddles[k]).length;
  return `<div class="card"><h2>🎡 娛樂休閒島</h2><div class="muted">上課辛苦了，來玩玩腦力激盪的小遊戲，喘口氣吧！過關還可以賺金幣喔～</div>
  <div class="items" style="margin-top:14px">
    <div class="rolecard gamecard" onclick="openCats()"><div style="font-size:60px">🐱</div><h3>找貓咪</h3><div class="muted">用推理找出每一隻貓咪的位置。<br>5×5 到 9×9 共五種大小</div><div class="chip" style="margin-top:6px">已通關 ${nc}/${CAT_SIZES.length}</div></div>
    <div class="rolecard gamecard" onclick="openRiddle()"><div style="font-size:60px">🧩</div><h3>哲學小猜謎</h3><div class="muted">猜猜這些哲學家與觀念，<br>答對有金幣</div><div class="chip" style="margin-top:6px">已解開 ${nr}/${RIDDLES.length}</div></div>
  </div>
  <p class="muted" style="margin-top:12px">每個關卡／每一題的金幣只會領一次，重複玩是純粹好玩，沒有金幣。</p></div>`;
}
