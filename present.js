/* 幸福哲學國 ─ 🎤 發表會所：小組自選議題，製作至少 10 頁的簡報，可下載 PPTX／存成 PDF */
(function () {
  const st = document.createElement('style');
  st.textContent = `
.pres{max-width:1100px;margin:0 auto}
.pres h2{margin:0 0 4px}
.pres h3{margin:18px 0 8px;color:#4b3a1a}
.pbar{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:10px 0}
.pgrid2{display:grid;grid-template-columns:240px 1fr;gap:16px;align-items:start}
.plist{display:flex;flex-direction:column;gap:8px}
.pitem{display:flex;gap:6px;align-items:center;background:#fffaf0;border:2px solid #e7d3a1;border-radius:14px;padding:6px 8px;cursor:pointer;text-align:left}
.pitem.on{border-color:#ff9a3c;background:#fff0d4;box-shadow:0 0 0 3px rgba(255,154,60,.3)}
.pitem .no{width:22px;height:22px;border-radius:50%;background:#e7d3a1;color:#5a4318;font-weight:800;font-size:12px;display:grid;place-items:center;flex:none}
.pitem .tt{flex:1;font-size:13px;font-weight:700;color:#4b3a1a;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}
.pitem .mv{border:0;background:transparent;cursor:pointer;font-size:13px;padding:2px}
.pitem .mv[disabled]{opacity:.25;cursor:default}
.pcount{font-weight:800;padding:4px 12px;border-radius:999px;background:#fff1c9;color:#8a6500}
.pcount.ok{background:#d8f3dc;color:#2b7a3d}
.slw{container-type:inline-size;width:100%}
.sl{aspect-ratio:16/9;width:100%;border-radius:14px;overflow:hidden;position:relative;box-shadow:0 6px 16px rgba(0,0,0,.18);display:flex;flex-direction:column;justify-content:flex-start;padding:4.5cqw 5cqw 4cqw 7.5cqw;box-sizing:border-box}
.sl:before{content:"";position:absolute;left:0;top:0;bottom:0;width:2.2cqw;background:var(--acc)}
.sl h3{margin:0 0 2cqw;font-size:4.2cqw;line-height:1.25;color:var(--acc)}
.sl .main{width:100%}
.sl.hasimg .main{width:56%}
.sl ul{margin:0;padding-left:3.2cqw;font-size:2.9cqw;line-height:1.55;color:var(--tx)}
.sl li{margin-bottom:.6cqw}
.sl .cols{display:flex;gap:3cqw}
.sl .col{flex:1;background:rgba(255,255,255,.55);border-radius:1.4cqw;padding:1.6cqw 2cqw}
.sl .col h4{margin:0 0 1cqw;font-size:3cqw;color:var(--acc)}
.sl .col ul{font-size:2.6cqw;padding-left:2.6cqw}
.sl .big{font-size:3.5cqw;font-weight:800;line-height:1.5;color:var(--tx);white-space:pre-line}
.sl .src{margin-top:2cqw;font-size:2.1cqw;line-height:1.5;color:var(--tx);opacity:.75}
.sl img.pic{position:absolute;right:4cqw;top:12cqw;max-width:33cqw;max-height:32cqw;border-radius:1.2cqw;box-shadow:0 .6cqw 1.6cqw rgba(0,0,0,.25);background:#fff}
.sl.cover{align-items:center;justify-content:center;text-align:center}
.sl.cover:before{width:100%;height:2.4cqw;top:auto;bottom:0}
.sl.cover.hascov{background-size:cover!important;background-position:center!important}
.sl.cover .cpanel{background:rgba(255,255,255,.84);border-radius:2cqw;padding:2.4cqw 5cqw;max-width:84%;box-shadow:0 .6cqw 2cqw rgba(0,0,0,.2)}
.sl.cover.hascov:before{z-index:1}
.pdeck .cvth{width:100%;aspect-ratio:16/9;object-fit:cover;border-radius:10px;margin-bottom:6px;display:block}
.sl .em{font-size:5cqw;line-height:1;margin-right:1cqw}
.sl.cover .em{display:block;font-size:11cqw;margin:0 0 1cqw}
.sl.cover h3{font-size:6.4cqw;margin-bottom:2.4cqw}
.sl.cover p{margin:0;font-size:2.8cqw;line-height:1.6;color:var(--tx);white-space:pre-line}
.sl .ft{position:absolute;right:3cqw;bottom:1.4cqw;font-size:1.5cqw;color:var(--tx);opacity:.5}
.pedit .field{margin-bottom:8px}
.pedit textarea{min-height:120px}
.pedit .hint{background:#fff8dc;border:2px dashed #e2c98e;border-radius:12px;padding:8px 12px;font-size:14px;line-height:1.6;color:#6b4a14;margin:12px 0 8px}
.emrow{display:flex;flex-wrap:wrap;gap:4px}
.emrow button{border:2px solid transparent;background:#fffaf0;border-radius:10px;font-size:20px;padding:2px 6px;cursor:pointer}
.emrow button.on{border-color:#ff9a3c;background:#fff0d4}
.emg{display:flex;gap:8px;align-items:flex-start;margin-bottom:4px}.emg>span{flex:none;width:44px;font-size:12px;font-weight:700;color:#8a6500;padding-top:8px}.sw{display:inline-block;width:14px;height:14px;border-radius:50%;vertical-align:-2px;margin-right:4px;border:2px solid #fff;box-shadow:0 0 0 1px rgba(0,0,0,.25)}
.ins{display:flex;flex-direction:column;gap:6px;max-height:190px;overflow:auto;margin-top:6px}
.ins button{text-align:left;border:1.5px dashed #d8c38e;background:#fffdf7;border-radius:10px;padding:6px 10px;cursor:pointer;font-size:13px;line-height:1.5}
.ins button:hover{background:#fff4d8}
.pchips{display:flex;flex-wrap:wrap;gap:8px}
.pchips .opt{display:flex;gap:6px;align-items:center}
.pdecks{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:12px}
.pdeck{background:#fffaf0;border:2px solid #e7d3a1;border-radius:16px;padding:12px 14px;box-shadow:0 3px 0 #ecdcae}
.pdeck b{display:block;font-size:16px;margin-bottom:2px}
#printdeck{display:none}
@media print{
  @page{size:A4 landscape;margin:0}
  body>*:not(#printdeck){display:none!important}
  #printdeck{display:block!important}
  #printdeck .slw{page-break-after:always;break-after:page;width:100vw}
  #printdeck .sl{border-radius:0;box-shadow:none;height:100vh;aspect-ratio:auto;-webkit-print-color-adjust:exact;print-color-adjust:exact}
}
@media(max-width:800px){.pgrid2{grid-template-columns:1fr}.plist{flex-direction:row;overflow:auto}.pitem{min-width:150px}}
`;
  document.head.appendChild(st);
})();

const P_MIN = 10, P_MAX = 30;
const P_THEMES = [
  { n: '櫻花粉', bg: '#fff4f0', acc: '#d9607c', tx: '#4a3a3a' },
  { n: '海洋藍', bg: '#eef7fc', acc: '#2f82b8', tx: '#27415a' },
  { n: '森林綠', bg: '#f2f8ee', acc: '#4f8f48', tx: '#2f4a2c' },
  { n: '羊皮紙', bg: '#fbf1dc', acc: '#b9782a', tx: '#5a4318' },
  { n: '薰衣草', bg: '#f5f0fc', acc: '#7a5cc7', tx: '#3d3157' },
  { n: '夕陽橘', bg: '#fff3e6', acc: '#e8742a', tx: '#573a22' },
  { n: '薄荷', bg: '#eefaf6', acc: '#2aa58a', tx: '#24473f' },
  { n: '檸檬黃', bg: '#fffbe3', acc: '#c99a00', tx: '#524618' },
  { n: '莓果紅', bg: '#fdeff3', acc: '#b8274f', tx: '#4a2230' },
  { n: '天空藍', bg: '#eaf4ff', acc: '#3d7be0', tx: '#233a5e' },
  { n: '蜜桃', bg: '#fff0ea', acc: '#ea7a66', tx: '#543a34' },
  { n: '咖啡奶茶', bg: '#f6eee6', acc: '#8a5a3c', tx: '#44332a' },
  { n: '石墨灰', bg: '#f1f2f4', acc: '#4b5563', tx: '#2b2f36' },
  { n: '青蘋果', bg: '#f4fae6', acc: '#7aa51d', tx: '#374a14' }
];
const P_EMOJI_G = [
  ['思考', ['🎯','💭','💡','❓','❗','🔍','🧠','🤔','⚖️','🧩','🔑','🕊️']],
  ['資料', ['📖','📚','📊','📈','📉','📌','📎','📝','🗂️','🧾','📰','🔬']],
  ['人與心', ['🤝','❤️','😊','😢','😡','🙏','👨‍👩‍👧','👫','🧑‍🤝‍🧑','🫶','🌈','✨']],
  ['生活', ['🏫','🏠','🌱','🌸','🌳','🌍','🍚','💰','📱','🎮','⚽','🎵']],
  ['總結', ['⭐','🏆','🎓','🚀','✅','🔔','🎉','🌟','🎁','🌻','🧭','🎤']]
];
const P_EMOJI = P_EMOJI_G.flatMap(g => g[1]);
const P_KINDS = [['text', '📄 內容頁'], ['two', '⚖️ 兩欄比較'], ['data', '📊 資料頁'], ['cover', '🎬 封面／結尾']];
let pDid = null, pSel = 0, pNew = { topic: '', club: '', mode: 'suggest' };

const pCut = (t, n) => { t = String(t || '').replace(/\s+/g, ' ').trim(); return t.length > n ? t.slice(0, n) + '…' : t; };
const pDecks = () => { const p = me(); p.decks2 = p.decks2 || []; return p.decks2; };
const pCurDeck = () => pDecks().find(d => d.id === pDid);

/* ---------- 建立簡報 ---------- */
function buildDeck(topic, clubId, mode) {
  const p = me(), c = clubId ? clubById(clubId) : null, s = c ? clubState(c.id) : null;
  const team = s && s.team, mem = team ? team.members.filter(Boolean).join('、') : p.name;
  const ms = s ? (s.msgs || []).filter(m => m.who !== 'chief') : [];
  const line = m => `${m.who === 'me' ? p.name : (m.name || '組員')}：${pCut(m.text, 60)}`;
  const talk = ms.filter(m => m.type !== 'consensus').slice(0, 5).map(line).join('\n');
  const cons = ms.filter(m => m.type === 'consensus').slice(-3).map(m => pCut(m.text, 70)).join('\n');
  const cover = { k: 'cover', e: c ? c.icon : '🌸', t: topic, b: `${team && team.name ? team.name + ' 小隊' : '我們的小隊'}\n組員：${mem}\n幸福哲學國・發表會所` };
  const end = { k: 'cover', e: '🌈', t: '謝謝聆聽', b: '歡迎提問與討論', h: '結尾頁：謝謝大家，也可以放上想請同學回饋的問題。' };
  let slides;
  if (mode === 'blank') {
    slides = [cover];
    for (let i = 2; i <= P_MIN - 1; i++) slides.push({ k: 'text', e: '📌', t: '第 ' + i + ' 頁', b: '', h: '自由安排：可以放想法、蒐集到的資料、圖表、訪談、分析……' });
    slides.push(end);
  } else {
    slides = [cover,
      { k: 'text', e: '🎯', t: '為什麼選這個議題？', b: (c ? c.question + '\n' : '') + '我們想知道的問題是……\n這個議題跟我們的生活有什麼關係？', h: '說明選題的原因，讓聽眾知道為什麼值得關心。' },
      { k: 'text', e: '📖', t: '議題背景', b: c ? c.scenes.map(sc => `${sc.year}　${sc.title}`).join('\n') : '發生了什麼事？\n關鍵名詞解釋：……', h: '簡單交代來龍去脈與重要名詞，讓大家有共同的理解。' },
      { k: 'text', e: '💭', t: '我們一開始的想法', b: talk || '討論前，我們各自的看法是……\n大家最大的疑問是……', h: '放上小隊討論前的想法和疑問，後面可以對照看看有沒有改變。' },
      { k: 'data', e: '📊', t: '資料一', b: '我們找到的重點：……', b2: '資料來源：（網站／書籍／訪談，附上日期）', h: '蒐集到的第一筆資料。可以加圖表、截圖，並寫下來源。' },
      { k: 'data', e: '📊', t: '資料二', b: '我們找到的重點：……', b2: '資料來源：', h: '第二筆資料，最好和第一筆來自不同角度。' },
      { k: 'data', e: '📊', t: '資料三', b: '我們找到的重點：……', b2: '資料來源：', h: '第三筆資料，可以是數據、案例或專家意見。' },
      { k: 'two', e: '⚖️', t: '不同立場怎麼看？', l: c && c.views[0] ? c.views[0].tag : '支持的理由', b: c && c.views[0] ? c.views[0].points.map(x => pCut(x, 40)).join('\n') : '', r: c && c.views[1] ? c.views[1].tag : '反對／擔憂的理由', b2: c && c.views[1] ? c.views[1].points.map(x => pCut(x, 40)).join('\n') : '', h: '把兩種不同的看法並排比較，各自有什麼理由？' },
      { k: 'text', e: '🔍', t: '分析：我們發現了什麼？', b: '資料之間有什麼共同點或矛盾？\n哪些資料比較可信？為什麼？\n有哪些事情資料還沒有告訴我們？', h: '這是簡報最重要的一頁：不是貼資料，而是說你們怎麼解讀資料。' },
      { k: 'text', e: '🤝', t: '我們的觀點與論證', b: cons || '我們的結論是……\n理由一：……\n理由二：……', h: '清楚說出小隊的立場，並用前面的資料當作證據。' },
      { k: 'text', e: '🌱', t: '這和「幸福」有什麼關係？', b: '對每個人的幸福有什麼影響？\n我們可以怎麼做？\n還想繼續探索的問題：……', h: '把議題帶回幸福哲學：這件事為什麼影響我們的幸福？' },
      { k: 'text', e: '📚', t: '參考資料', b: '（列出書籍、網站、訪談對象）', h: '列出所有引用的資料來源，讓別人也能找到。' },
      end];
  }
  return { id: 'd' + Date.now(), topic, club: clubId || '', theme: 0, mode, created: Date.now(), slides };
}
function goPresent(id) { closeModal(); const c = clubById(id); pDid = null; pNew = { topic: c ? c.topic : '', club: id, mode: 'suggest' }; go('present'); }
function pSetNew(k, v) { pNew[k] = v; if (k === 'club') { const c = clubById(v); pNew.topic = c ? c.topic : ''; } if (k === 'topic') pNew.club = ''; render(); }
function pTopicInput(v) { pNew.topic = v; pNew.club = ''; const b = $('pcreate'); if (b) b.disabled = !v.trim(); document.querySelectorAll('.pchips .opt').forEach(x => x.classList.remove('on')); }
function pCreate() {
  const t = (pNew.topic || '').trim(); if (!t) return toast('請先決定議題');
  const d = buildDeck(t, pNew.club, pNew.mode); pDecks().push(d); save(); pDid = d.id; pSel = 0; render(); toast('已建立簡報！從第 1 頁開始吧');
}
function pOpen(id) { pDid = id; pSel = 0; render(); }
async function pRemove(id) { if (!await ask('確定刪除這份簡報？刪掉就找不回來囉。')) return; const p = me(); p.decks2 = pDecks().filter(d => d.id !== id); save(); render(); }

/* ---------- 畫面 ---------- */
function slideHTML(sl, th, foot) {
  const css = `background:${th.bg};--acc:${th.acc};--tx:${th.tx}`;
  const lines = t => String(t || '').split('\n').map(x => x.trim()).filter(Boolean);
  const ul = t => `<ul>${lines(t).map(x => `<li>${esc(x)}</li>`).join('')}</ul>`;
  if (sl.k === 'cover') { const bg = sl.img ? `;background-image:url(${sl.img})` : ''; return `<div class="sl cover ${sl.img ? 'hascov' : ''}" style="${css}${bg}"><div class="${sl.img ? 'cpanel' : ''}"><span class="em">${esc(sl.e || '')}</span><h3>${esc(sl.t || '')}</h3><p>${esc(lines(sl.b).join('\n'))}</p></div></div>`; }
  const img = sl.img ? `<img class="pic" src="${sl.img}" alt="">` : '';
  let inner;
  if (sl.k === 'two') inner = `<div class="cols"><div class="col"><h4>${esc(sl.l || '')}</h4>${ul(sl.b)}</div><div class="col"><h4>${esc(sl.r || '')}</h4>${ul(sl.b2)}</div></div>`;
  else if (sl.k === 'data') inner = `<div class="big">${esc(sl.b || '')}</div><div class="src">${esc(sl.b2 || '')}</div>`;
  else inner = ul(sl.b);
  const wide = sl.k === 'two';
  return `<div class="sl ${sl.img && !wide ? 'hasimg' : ''}" style="${css}"><h3><span class="em">${esc(sl.e || '')}</span>${esc(sl.t || '')}</h3><div class="main">${inner}</div>${wide ? '' : img}<div class="ft">${esc(foot || '')}</div></div>`;
}
const pFoot = d => { const c = d.club ? clubById(d.club) : null, s = c ? clubState(c.id) : null; return s && s.team ? s.team.name + ' 小隊' : ''; };

function viewPresent() {
  const p = me(), d = pCurDeck();
  if (!d) return presentHome(p);
  if (pSel >= d.slides.length) pSel = d.slides.length - 1; if (pSel < 0) pSel = 0;
  const th = P_THEMES[d.theme] || P_THEMES[0], sl = d.slides[pSel], first = pSel === 0, n = d.slides.length;
  const c = d.club ? clubById(d.club) : null, s = c ? clubState(c.id) : null;
  const ins = s ? (s.msgs || []).map((m, i) => ({ m, i })).filter(x => x.m.who !== 'chief') : [];
  const kinds = P_KINDS.filter(([k]) => first ? k === 'cover' : true);
  const hint = sl.h ? `<div class="hint">💡 <b>排版建議：</b>${esc(sl.h)}</div>` : '';
  const ta = (id, v, fn, ph) => `<textarea id="${id}" oninput="${fn}" placeholder="${ph || ''}">${esc(v || '')}</textarea>`;
  let fields;
  if (sl.k === 'cover') fields = `<div class="field"><label>${first ? '主題（封面標題）' : '標題'}</label><input type="text" maxlength="40" value="${esc(sl.t)}" oninput="pInput('t',this.value)"></div><div class="field"><label>${first ? '小隊名稱、組員、日期（一行一項）' : '副標題'}</label>${ta('pbody', sl.b, "pInput('b',this.value)")}</div>`;
  else if (sl.k === 'two') fields = `<div class="field"><label>標題</label><input type="text" maxlength="40" value="${esc(sl.t)}" oninput="pInput('t',this.value)"></div>
    <div class="field"><label>左欄標題</label><input type="text" maxlength="20" value="${esc(sl.l)}" oninput="pInput('l',this.value)"></div><div class="field"><label>左欄內容（一行一個重點）</label>${ta('pbody', sl.b, "pInput('b',this.value)")}</div>
    <div class="field"><label>右欄標題</label><input type="text" maxlength="20" value="${esc(sl.r)}" oninput="pInput('r',this.value)"></div><div class="field"><label>右欄內容（一行一個重點）</label>${ta('pbody2', sl.b2, "pInput('b2',this.value)")}</div>`;
  else if (sl.k === 'data') fields = `<div class="field"><label>標題</label><input type="text" maxlength="40" value="${esc(sl.t)}" oninput="pInput('t',this.value)"></div>
    <div class="field"><label>資料重點</label>${ta('pbody', sl.b, "pInput('b',this.value)")}</div><div class="field"><label>資料來源</label><input type="text" maxlength="120" value="${esc(sl.b2)}" oninput="pInput('b2',this.value)"></div>`;
  else fields = `<div class="field"><label>標題</label><input type="text" maxlength="40" value="${esc(sl.t)}" oninput="pInput('t',this.value)"></div><div class="field"><label>內容（一行就是一個重點）</label>${ta('pbody', sl.b, "pInput('b',this.value)")}</div>`;
  const imgRow = sl.k === 'two' ? '' : `<div class="field"><label>${sl.k === 'cover' ? '🖼️ 上傳議題封面圖片（會當作封面背景，選填）' : '🖼️ 圖片（圖表、截圖、照片，選填）'}</label><div class="row"><input type="file" accept="image/*" onchange="pImg(this)">${sl.img ? '<button class="btn ghost" onclick="pImgDel()">移除圖片</button>' : ''}</div></div>`;
  return `<div class="pres"><div class="card parch"><h2>🎤 發表會所：${esc(d.topic)}</h2>
  <div class="pbar"><button class="btn orange" onclick="exportPptx()">⬇️ 下載簡報（PPTX）</button><button class="btn" onclick="printDeck()">🖨️ 存成 PDF／列印</button>
    <span class="pcount ${n >= P_MIN ? 'ok' : ''}">共 ${n} 頁（至少 ${P_MIN} 頁）</span><button class="btn ghost" onclick="pDid=null;render()">← 回我的簡報</button></div>
  <div class="pbar"><span class="muted">佈景：</span>${P_THEMES.map((t, i) => `<button class="opt ${d.theme === i ? 'on' : ''}" onclick="pTheme(${i})"><span class="sw" style="background:${t.acc}"></span>${t.n}</button>`).join('')}</div>
  <div class="pgrid2"><div><div class="plist" id="plist">${listHTML(d)}</div><button class="btn ghost" style="width:100%;margin-top:8px" onclick="pAdd()" ${n >= P_MAX ? 'disabled' : ''}>＋ 在這一頁後新增</button></div>
  <div class="pedit"><div class="slw" id="pvbox">${slideHTML(sl, th, pFoot(d))}</div>${hint}
  <div class="field"><label>頁面類型</label><div class="opts">${kinds.map(([k, t]) => `<button class="opt ${sl.k === k ? 'on' : ''}" onclick="pSet('k','${k}')">${t}</button>`).join('')}</div></div>
  <div class="field"><label>圖示（點一下換）</label>${P_EMOJI_G.map(g => `<div class="emg"><span>${g[0]}</span><div class="emrow">${g[1].map(e => `<button class="${sl.e === e ? 'on' : ''}" onclick="pSet('e','${e}')">${e}</button>`).join('')}</div></div>`).join('')}</div>
  ${fields}${imgRow}
  ${ins.length && sl.k !== 'cover' ? `<div class="field"><label>📥 點一下，把會所討論的內容加到這一頁</label><div class="ins">${ins.map(x => `<button onclick="pIns(${x.i})"><b>${esc(x.m.who === 'me' ? p.name : (x.m.name || '組員'))}</b>：${esc(pCut(x.m.text, 90))}</button>`).join('')}</div></div>` : ''}
  </div></div></div></div>`;
}
function presentHome(p) {
  const decks = pDecks(), cl = allClubs();
  return `<div class="pres"><div class="card parch"><h2>🎤 發表會所</h2>
  <p class="muted">一個小組自由選一個議題，一起把「思考」和「蒐集到的資料分析」做成簡報。第 1 頁是封面（放主題），第 2 頁起開始分析。<b>至少要 ${P_MIN} 頁</b>，可以更多。你們可以自己安排，也可以用我們提供的建議排版。完成後能下載。</p>
  ${decks.length ? `<h3>📄 我的簡報</h3><div class="pdecks">${decks.map(d => `<div class="pdeck">${d.slides[0] && d.slides[0].img ? `<img class="cvth" src="${d.slides[0].img}" alt="">` : ''}<b>${esc(d.topic)}</b><div class="muted">${d.slides.length} 頁・${new Date(d.created).toLocaleDateString()}</div><div class="row" style="margin-top:8px"><button class="btn" onclick="pOpen('${d.id}')">✏️ 繼續編輯</button><button class="btn ghost" onclick="pRemove('${d.id}')">🗑 刪除</button></div></div>`).join('')}</div>` : ''}
  <h3>➕ 建立新簡報</h3>
  <div class="field"><label>1. 選擇議題（點選會所的議題，或自己訂題目）</label><div class="pchips">${cl.map(x => `<button class="opt ${pNew.club === x.id ? 'on' : ''}" onclick="pSetNew('club','${x.id}')">${x.icon} ${esc(x.topic)}</button>`).join('')}</div></div>
  <div class="field"><label>或：我們自己訂題目</label><input type="text" maxlength="40" value="${esc(pNew.topic)}" oninput="pTopicInput(this.value)" placeholder="例如：校園該不該禁止使用手機？"></div>
  <div class="field"><label>2. 要怎麼排版？</label><div class="opts"><button class="opt ${pNew.mode === 'suggest' ? 'on' : ''}" onclick="pSetNew('mode','suggest')">✨ 用建議排版（13 頁，附提示）</button><button class="opt ${pNew.mode === 'blank' ? 'on' : ''}" onclick="pSetNew('mode','blank')">🧩 自己安排（${P_MIN} 頁空白）</button></div></div>
  <div class="row"><button class="btn orange" id="pcreate" ${(pNew.topic || '').trim() ? '' : 'disabled'} onclick="pCreate()">開始製作簡報 →</button></div>
  <p class="muted" style="margin-top:8px">選了會所議題的話，會把你們在那個會所的討論自動帶進簡報；自己訂題目則從空白開始。</p></div></div>`;
}
function listHTML(d) {
  return d.slides.map((sl, i) => `<div class="pitem ${i === pSel ? 'on' : ''}" onclick="pPick(${i})"><span class="no">${i + 1}</span><span class="tt">${esc(sl.e || '')} ${esc(sl.t || '（沒有標題）')}</span>
    <button class="mv" title="上移" ${i <= 1 ? 'disabled' : ''} onclick="event.stopPropagation();pMove(${i},-1)">▲</button><button class="mv" title="下移" ${i === 0 || i === d.slides.length - 1 ? 'disabled' : ''} onclick="event.stopPropagation();pMove(${i},1)">▼</button><button class="mv" title="刪除" ${i === 0 ? 'disabled' : ''} onclick="event.stopPropagation();pDel(${i})">🗑</button></div>`).join('');
}
function pRedraw() { const d = pCurDeck(); $('pvbox').innerHTML = slideHTML(d.slides[pSel], P_THEMES[d.theme] || P_THEMES[0], pFoot(d)); $('plist').innerHTML = listHTML(d); }
function pInput(k, v) { const d = pCurDeck(); d.slides[pSel][k] = v; if (pSel === 0 && k === 't') d.topic = v; save(); pRedraw(); }
function pSet(k, v) { const d = pCurDeck(); d.slides[pSel][k] = v; save(); render(); }
function pPick(i) { pSel = i; render(); }
function pTheme(i) { const d = pCurDeck(); d.theme = i; save(); render(); }
function pAdd() { const d = pCurDeck(); if (d.slides.length >= P_MAX) return; d.slides.splice(pSel + 1, 0, { k: 'text', e: '💡', t: '新的一頁', b: '', h: '' }); pSel++; save(); render(); }
async function pDel(i) {
  const d = pCurDeck();
  if (i === 0) return toast('第 1 頁是封面，不能刪除');
  if (d.slides.length <= P_MIN) return toast(`簡報最少要 ${P_MIN} 頁，不能再刪了`);
  if (!await ask('確定刪除第 ' + (i + 1) + ' 頁？')) return;
  d.slides.splice(i, 1); if (pSel >= d.slides.length) pSel = d.slides.length - 1; save(); render();
}
function pMove(i, dir) { const d = pCurDeck(), j = i + dir; if (i === 0 || j < 1 || j >= d.slides.length) return; [d.slides[i], d.slides[j]] = [d.slides[j], d.slides[i]]; if (pSel === i) pSel = j; else if (pSel === j) pSel = i; save(); render(); }
function pIns(i) { const d = pCurDeck(), sl = d.slides[pSel], m = clubState(d.club).msgs[i]; if (!m) return; const nm = m.who === 'me' ? me().name : (m.name || '組員'); const f = sl.k === 'data' ? 'b' : 'b'; sl[f] = (sl[f] ? sl[f].replace(/\s+$/, '') + '\n' : '') + `${nm}：${pCut(m.text, 80)}`; save(); render(); toast('已加入這一頁'); }
function pImg(inp) {
  const f = inp.files && inp.files[0]; if (!f) return;
  const rd = new FileReader();
  rd.onload = () => {
    const im = new Image();
    im.onload = () => {
      const mx = pCurDeck().slides[pSel].k === 'cover' ? 1280 : 800, k = Math.min(1, mx / Math.max(im.width, im.height)), cv = document.createElement('canvas');
      cv.width = Math.round(im.width * k); cv.height = Math.round(im.height * k);
      const g = cv.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, cv.width, cv.height); g.drawImage(im, 0, 0, cv.width, cv.height);
      const d = pCurDeck(); d.slides[pSel].img = cv.toDataURL('image/jpeg', 0.72);
      try { save(); render(); } catch (e) { delete d.slides[pSel].img; toast('圖片太多了，存不下，請先移除幾張'); }
    };
    im.onerror = () => toast('這個檔案打不開，請換一張圖片'); im.src = rd.result;
  };
  rd.readAsDataURL(f);
}
function pImgDel() { const d = pCurDeck(); delete d.slides[pSel].img; save(); render(); }

/* ---------- 輸出 ---------- */
async function pCheck() {
  const d = pCurDeck();
  if (d.slides.length < P_MIN) { toast(`簡報要至少 ${P_MIN} 頁才能下載，目前 ${d.slides.length} 頁`); return false; }
  const empty = d.slides.filter((s, i) => i > 0 && s.k !== 'cover' && !String(s.b || '').trim() && !String(s.b2 || '').trim() && !s.img).length;
  if (empty && !await ask(`還有 ${empty} 頁沒有內容，確定要下載嗎？`)) return false;
  return true;
}
async function printDeck() {
  if (!await pCheck()) return;
  const d = pCurDeck(), th = P_THEMES[d.theme] || P_THEMES[0];
  let box = document.getElementById('printdeck'); if (!box) { box = document.createElement('div'); box.id = 'printdeck'; document.body.appendChild(box); }
  box.innerHTML = d.slides.map(sl => `<div class="slw">${slideHTML(sl, th, pFoot(d))}</div>`).join('');
  const prev = document.title; document.title = d.topic + '-簡報';
  setTimeout(() => { window.print(); document.title = prev; }, 200);
}
function loadPptx() {
  return new Promise((ok, no) => {
    if (window.PptxGenJS) return ok();
    const s = document.createElement('script'); s.src = 'https://cdn.jsdelivr.net/npm/pptxgenjs@3.12.0/dist/pptxgen.bundle.js';
    s.onload = () => (window.PptxGenJS ? ok() : no(new Error('load'))); s.onerror = () => no(new Error('net')); document.head.appendChild(s);
  });
}
async function exportPptx() {
  if (!await pCheck()) return;
  const d = pCurDeck(), th = P_THEMES[d.theme] || P_THEMES[0], foot = pFoot(d);
  toast('⏳ 正在製作簡報檔…');
  try { await loadPptx(); } catch (e) { return toast('無法載入簡報工具，請檢查網路，或改用「存成 PDF」'); }
  const px = new PptxGenJS(); px.layout = 'LAYOUT_WIDE'; px.title = d.topic;
  const hex = h => h.replace('#', ''), F = 'Microsoft JhengHei';
  const lines = t => String(t || '').split('\n').map(x => x.trim()).filter(Boolean);
  const bullets = a => a.map(t => ({ text: t, options: { bullet: true, breakLine: true } }));
  d.slides.forEach(sl => {
    const s1 = px.addSlide(); s1.background = { color: hex(th.bg) };
    if (sl.k === 'cover') {
      if (sl.img) { s1.addImage({ data: sl.img, x: 0, y: 0, w: 13.33, h: 7.5, sizing: { type: 'cover', w: 13.33, h: 7.5 } }); s1.addShape(px.ShapeType.roundRect, { x: 1.0, y: 0.8, w: 11.33, h: 5.9, fill: { color: 'FFFFFF', transparency: 16 }, line: { color: 'FFFFFF', transparency: 100 }, rectRadius: 0.3 }); }
      s1.addShape(px.ShapeType.rect, { x: 0, y: 7.1, w: 13.33, h: 0.4, fill: { color: hex(th.acc) }, line: { color: hex(th.acc) } });
      s1.addText(sl.e || '', { x: 0, y: 1.0, w: 13.33, h: 1.4, align: 'center', fontSize: 66, fontFace: F });
      s1.addText(sl.t || '', { x: 0.8, y: 2.5, w: 11.7, h: 1.4, align: 'center', fontSize: 44, bold: true, color: hex(th.acc), fontFace: F, fit: 'shrink' });
      s1.addText(lines(sl.b).join('\n'), { x: 1.5, y: 4.1, w: 10.3, h: 2.2, align: 'center', fontSize: 22, color: hex(th.tx), fontFace: F, valign: 'top', fit: 'shrink' });
      return;
    }
    s1.addShape(px.ShapeType.rect, { x: 0, y: 0, w: 0.3, h: 7.5, fill: { color: hex(th.acc) }, line: { color: hex(th.acc) } });
    s1.addText((sl.e ? sl.e + '  ' : '') + (sl.t || ''), { x: 0.8, y: 0.4, w: 11.9, h: 1.0, fontSize: 34, bold: true, color: hex(th.acc), fontFace: F, fit: 'shrink' });
    const hasImg = !!sl.img && sl.k !== 'two', w = hasImg ? 7.3 : 11.6;
    if (sl.k === 'two') {
      [[sl.l, sl.b, 0.9], [sl.r, sl.b2, 6.85]].forEach(([h, b, x]) => {
        s1.addShape(px.ShapeType.roundRect, { x, y: 1.6, w: 5.6, h: 5.0, fill: { color: 'FFFFFF', transparency: 40 }, line: { color: hex(th.acc), width: 1 }, rectRadius: 0.15 });
        s1.addText(h || '', { x: x + 0.2, y: 1.7, w: 5.2, h: 0.7, fontSize: 24, bold: true, color: hex(th.acc), fontFace: F, fit: 'shrink' });
        const L = lines(b); s1.addText(bullets(L), { x: x + 0.2, y: 2.5, w: 5.2, h: 3.9, fontSize: L.length > 6 ? 16 : 19, color: hex(th.tx), fontFace: F, valign: 'top', paraSpaceAfter: 6, fit: 'shrink' });
      });
    } else if (sl.k === 'data') {
      s1.addText(String(sl.b || ''), { x: 0.9, y: 1.7, w, h: 3.8, fontSize: 26, bold: true, color: hex(th.tx), fontFace: F, valign: 'top', fit: 'shrink' });
      s1.addText(String(sl.b2 || ''), { x: 0.9, y: 5.7, w, h: 1.0, fontSize: 15, color: hex(th.tx), fontFace: F, valign: 'top', italic: true, fit: 'shrink' });
    } else {
      const L = lines(sl.b); s1.addText(bullets(L), { x: 0.9, y: 1.7, w, h: 5.0, fontSize: L.length > 7 ? 18 : L.length > 5 ? 21 : 24, color: hex(th.tx), fontFace: F, valign: 'top', paraSpaceAfter: 8, fit: 'shrink' });
    }
    if (hasImg) s1.addImage({ data: sl.img, x: 8.6, y: 1.8, w: 4.2, h: 4.4, sizing: { type: 'contain', w: 4.2, h: 4.4 } });
    if (foot) s1.addText(foot, { x: 9.5, y: 6.95, w: 3.6, h: 0.35, align: 'right', fontSize: 11, color: hex(th.tx), fontFace: F });
  });
  try { await px.writeFile({ fileName: (d.topic + '-簡報').replace(/[\\/:*?"<>|]/g, '') + '.pptx' }); toast('✅ 簡報已下載！'); }
  catch (e) { toast('下載失敗，請改用「存成 PDF」'); }
}

/* ===== 發表會所：獨立成地圖上的一個地點 ===== */
ISLANDS.push({ id: 'present', name: '發表會所', sub: '製作並下載簡報', x: 690, y: 635, rx: 60, ry: 20, seed: 71, th: 'shop', locked: false, go: 'present' });
MAP_SPOTS.present = { box: [630, 540, 770, 672], at: [700, 640] };
(function () {
  const _fx = window.mapFx;
  window.mapFx = function () {
    const art = `<svg class="mapfx" viewBox="0 0 ${MAPW} ${MAPH}" preserveAspectRatio="none" aria-hidden="true">
      <g transform="translate(700,606) scale(1.2)">
        <ellipse cx="0" cy="14" rx="66" ry="17" fill="#8fd0d8" opacity=".55"/>
        <ellipse cx="0" cy="8" rx="58" ry="14" fill="#a9754a"/><ellipse cx="0" cy="3" rx="58" ry="13" fill="#f3e0a8"/><ellipse cx="0" cy="1" rx="50" ry="9" fill="#9fd47a"/>
        <rect x="-30" y="-30" width="60" height="30" rx="3" fill="#fff8e8" stroke="#b98a52" stroke-width="2"/>
        <path d="M-36 -30 L0 -52 L36 -30Z" fill="#e0707f" stroke="#a84657" stroke-width="2"/>
        <rect x="-21" y="-26" width="42" height="21" rx="2" fill="#fff" stroke="#9db8d8" stroke-width="1.5"/>
        <path d="M-15 -11 l8 -6 l7 4 l9 -8 l8 6" fill="none" stroke="#f4a259" stroke-width="2.5" stroke-linecap="round"/>
        <rect x="-3" y="-5" width="6" height="5" fill="#b98a52"/>
        <path d="M0 -52 v-12" stroke="#7a5c3e" stroke-width="2"/><path d="M0 -64 l14 4 l-14 4Z" fill="#ffd34d"/>
        <text x="40" y="-6" font-size="16">🎤</text>
      </g>
      <rect x="640" y="638" width="120" height="30" rx="9" fill="#fbefd0" stroke="#b98a52" stroke-width="2.5"/><text x="700" y="659" text-anchor="middle" font-size="19" font-weight="800" fill="#5a3d1a" font-family="Microsoft JhengHei,sans-serif">發表會所</text></svg>`;
    return _fx() + art;
  };
})();
