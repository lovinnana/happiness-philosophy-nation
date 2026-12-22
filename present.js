/* 幸福哲學國 ─ 🎤 發表會所：把會所討論整理成簡報，可下載 PPTX／存成 PDF */
(function () {
  const st = document.createElement('style');
  st.textContent = `
.pres{max-width:1100px;margin:0 auto}
.pres h2{margin:0 0 4px}
.pbar{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:10px 0}
.pgrid2{display:grid;grid-template-columns:230px 1fr;gap:16px;align-items:start}
.plist{display:flex;flex-direction:column;gap:8px}
.pitem{display:flex;gap:6px;align-items:center;background:#fffaf0;border:2px solid #e7d3a1;border-radius:14px;padding:6px 8px;cursor:pointer;text-align:left}
.pitem.on{border-color:#ff9a3c;background:#fff0d4;box-shadow:0 0 0 3px rgba(255,154,60,.3)}
.pitem .no{width:22px;height:22px;border-radius:50%;background:#e7d3a1;color:#5a4318;font-weight:800;font-size:12px;display:grid;place-items:center;flex:none}
.pitem .tt{flex:1;font-size:13px;font-weight:700;color:#4b3a1a;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}
.pitem .mv{border:0;background:transparent;cursor:pointer;font-size:13px;padding:2px}
.slw{container-type:inline-size;width:100%}
.sl{aspect-ratio:16/9;width:100%;border-radius:14px;overflow:hidden;position:relative;box-shadow:0 6px 16px rgba(0,0,0,.18);display:flex;flex-direction:column;justify-content:center;padding:5cqw 6cqw 5cqw 8cqw;box-sizing:border-box}
.sl:before{content:"";position:absolute;left:0;top:0;bottom:0;width:2.2cqw;background:var(--acc)}
.sl .em{font-size:7cqw;line-height:1.1}
.sl h3{margin:.4cqw 0 2cqw;font-size:4.6cqw;line-height:1.25;color:var(--acc)}
.sl ul{margin:0;padding-left:3.4cqw;font-size:3.1cqw;line-height:1.55;color:var(--tx)}
.sl li{margin-bottom:.6cqw}
.sl.cover{align-items:center;text-align:center}
.sl.cover:before{width:100%;height:2.4cqw;top:auto;bottom:0}
.sl.cover .em{font-size:11cqw}
.sl.cover h3{font-size:6.4cqw;margin-bottom:2.4cqw}
.sl.cover p{margin:0;font-size:2.8cqw;line-height:1.6;color:var(--tx);white-space:pre-line}
.sl .ft{position:absolute;right:3cqw;bottom:1.6cqw;font-size:1.5cqw;color:var(--tx);opacity:.5}
.pedit .field{margin-bottom:8px}
.pedit textarea{min-height:130px}
.emrow{display:flex;flex-wrap:wrap;gap:4px}
.emrow button{border:2px solid transparent;background:#fffaf0;border-radius:10px;font-size:20px;padding:2px 6px;cursor:pointer}
.emrow button.on{border-color:#ff9a3c;background:#fff0d4}
.ins{display:flex;flex-direction:column;gap:6px;max-height:210px;overflow:auto;margin-top:6px}
.ins button{text-align:left;border:1.5px dashed #d8c38e;background:#fffdf7;border-radius:10px;padding:6px 10px;cursor:pointer;font-size:13px;line-height:1.5}
.ins button:hover{background:#fff4d8}
.pclubs{display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:12px;margin-top:12px}
#printdeck{display:none}
@media print{
  @page{size:A4 landscape;margin:0}
  body>*:not(#printdeck){display:none!important}
  #printdeck{display:block!important}
  #printdeck .slw{page-break-after:always;break-after:page;width:100vw}
  #printdeck .sl{border-radius:0;box-shadow:none;height:100vh;aspect-ratio:auto;-webkit-print-color-adjust:exact;print-color-adjust:exact}
}
@media(max-width:800px){.pgrid2{grid-template-columns:1fr}.plist{flex-direction:row;overflow:auto}.pitem{min-width:140px}}
`;
  document.head.appendChild(st);
})();

const P_THEMES = [
  { n: '櫻花粉', bg: '#fff4f0', acc: '#d9607c', tx: '#4a3a3a' },
  { n: '海洋藍', bg: '#eef7fc', acc: '#2f82b8', tx: '#27415a' },
  { n: '森林綠', bg: '#f2f8ee', acc: '#4f8f48', tx: '#2f4a2c' },
  { n: '羊皮紙', bg: '#fbf1dc', acc: '#b9782a', tx: '#5a4318' }
];
const P_EMOJI = ['🌸', '⚖️', '🎓', '🤖', '🌈', '🍙', '⏰', '💡', '🤝', '❓', '📌', '🎯', '⭐', '❤️', '🏝️', '📚'];
let pSel = 0;

function pDeck(c) {
  const p = me(); p.decks = p.decks || {};
  if (!p.decks[c.id]) p.decks[c.id] = genDeck(c);
  return p.decks[c.id];
}
const pCut = (t, n) => { t = String(t || '').replace(/\s+/g, ' ').trim(); return t.length > n ? t.slice(0, n) + '…' : t; };
function genDeck(c) {
  const p = me(), s = clubState(c.id), team = s.team;
  const ms = (s.msgs || []).filter(m => m.who !== 'chief');
  const line = m => `${m.who === 'me' ? p.name : (m.name || '組員')}：${pCut(m.text, 60)}`;
  const talk = ms.filter(m => m.type !== 'consensus').slice(0, 6).map(line).join('\n');
  const cons = ms.filter(m => m.type === 'consensus').slice(-4).map(m => pCut(m.text, 70)).join('\n');
  const chiefs = (s.msgs || []).filter(m => m.who === 'chief').slice(-2).map(m => pCut(m.text, 80)).join('\n');
  const mem = team ? team.members.filter(Boolean).join('、') : p.name;
  return {
    theme: 0, club: c.id,
    slides: [
      { k: 'cover', e: c.icon || '🌸', t: c.topic, b: `${team && team.name ? team.name + ' 小隊' : p.name}\n組員：${mem}\n${c.name}・幸福哲學國` },
      { k: 'text', e: '📌', t: '我們要討論什麼？', b: `${c.question}\n核心問題：${c.core}` },
      { k: 'text', e: '🎬', t: '這個議題是怎麼來的？', b: c.scenes.map(sc => `${sc.year}　${sc.title}`).join('\n') },
      { k: 'text', e: '⚖️', t: '不同立場怎麼看？', b: c.views.map(v => `${v.tag}：${pCut(v.points[0], 40)}`).join('\n') },
      { k: 'text', e: '💬', t: '我們討論了什麼？', b: talk || '（在這裡寫下小隊討論的重點）' },
      { k: 'text', e: '🤝', t: '我們的共識', b: cons || '我們認為……\n因為……' },
      { k: 'text', e: '🧠', t: `${c.chief.name}提醒我們想一想`, b: chiefs || '（所長問了我們什麼問題？）' },
      { k: 'text', e: '🌱', t: '我的反思', b: '我學到……\n我想改變……\n我還想知道……' },
      { k: 'cover', e: '🌈', t: '謝謝聆聽', b: '歡迎提問與討論' }
    ]
  };
}

function slideHTML(sl, th, foot) {
  const body = String(sl.b || '').split('\n').map(x => x.trim()).filter(Boolean);
  const css = `background:${th.bg};--acc:${th.acc};--tx:${th.tx}`;
  if (sl.k === 'cover') return `<div class="sl cover" style="${css}"><div class="em">${esc(sl.e || '')}</div><h3>${esc(sl.t || '')}</h3><p>${esc(body.join('\n'))}</p></div>`;
  return `<div class="sl" style="${css}"><div class="em">${esc(sl.e || '')}</div><h3>${esc(sl.t || '')}</h3><ul>${body.map(x => `<li>${esc(x)}</li>`).join('')}</ul><div class="ft">${esc(foot || '')}</div></div>`;
}

function viewPresent() {
  const p = me(), c = ui.clubId ? clubById(ui.clubId) : null;
  if (!c) {
    const cl = allClubs();
    return `<div class="pres"><div class="card parch"><h2>🎤 發表會所</h2><p class="muted">把你們在議題島的討論整理成簡報，在這裡完成、練習，還能下載帶去課堂發表。先選一個會所：</p>
    <div class="pclubs">${cl.map(x => { const s = (p.clubs || {})[x.id]; const st = s && s.done ? '✅ 已完成' : s && (s.reach > 0 || (s.msgs && s.msgs.length)) ? '⏳ 進行中' : '🆕 尚未拜訪'; const has = p.decks && p.decks[x.id];
      return `<button class="club" onclick="go('present',{clubId:'${x.id}'})"><div class="roof" style="background:${x.color}">${x.icon} ${esc(x.name)}</div><div class="body"><div><b>${esc(x.topic)}</b><div class="muted">${st}${has ? '・📄 已有簡報' : ''}</div></div></div></button>`; }).join('')}</div></div></div>`;
  }
  const d = pDeck(c); if (pSel >= d.slides.length) pSel = d.slides.length - 1; if (pSel < 0) pSel = 0;
  const th = P_THEMES[d.theme] || P_THEMES[0], sl = d.slides[pSel];
  const s = clubState(c.id), ins = (s.msgs || []).map((m, i) => ({ m, i })).filter(x => x.m.who !== 'chief');
  return `<div class="pres"><div class="card parch"><h2>🎤 發表會所：${esc(c.topic)}</h2>
  <p class="muted">這份簡報已先用你們的討論幫你排好了。點左邊的頁面修改內容，完成後下載。修改會自動儲存。</p>
  <div class="pbar"><button class="btn orange" onclick="exportPptx()">⬇️ 下載簡報（PPTX）</button><button class="btn" onclick="printDeck()">🖨️ 存成 PDF／列印</button>
    <span class="muted">佈景：</span>${P_THEMES.map((t, i) => `<button class="opt ${d.theme === i ? 'on' : ''}" onclick="pTheme(${i})">${t.n}</button>`).join('')}
    <button class="btn ghost" onclick="pRegen()">🔄 重新從討論產生</button><button class="btn ghost" onclick="go('present')">換別的會所</button></div>
  <div class="pgrid2"><div><div class="plist" id="plist">${listHTML(d)}</div><button class="btn ghost" style="width:100%;margin-top:8px" onclick="pAdd()">＋ 新增一頁</button></div>
  <div class="pedit"><div class="slw" id="pvbox">${slideHTML(sl, th, d.slides.length ? (s.team ? s.team.name : '') : '')}</div>
  <div class="field" style="margin-top:12px"><label>頁面類型</label><div class="opts"><button class="opt ${sl.k !== 'cover' ? 'on' : ''}" onclick="pSet('k','text')">📄 內容頁</button><button class="opt ${sl.k === 'cover' ? 'on' : ''}" onclick="pSet('k','cover')">🎬 封面／結尾</button></div></div>
  <div class="field"><label>圖示</label><div class="emrow">${P_EMOJI.map(e => `<button class="${sl.e === e ? 'on' : ''}" onclick="pSet('e','${e}')">${e}</button>`).join('')}</div></div>
  <div class="field"><label>標題</label><input type="text" maxlength="40" value="${esc(sl.t)}" oninput="pInput('t',this.value)"></div>
  <div class="field"><label>內容（一行就是一個重點）</label><textarea id="pbody" oninput="pInput('b',this.value)">${esc(sl.b)}</textarea></div>
  ${ins.length ? `<div class="field"><label>📥 點一下，把討論內容加到這一頁</label><div class="ins">${ins.map(x => `<button onclick="pIns(${x.i})"><b>${esc(x.m.who === 'me' ? p.name : (x.m.name || '組員'))}</b>：${esc(pCut(x.m.text, 90))}</button>`).join('')}</div></div>` : ''}
  </div></div></div></div>`;
}
function listHTML(d) {
  return d.slides.map((sl, i) => `<div class="pitem ${i === pSel ? 'on' : ''}" onclick="pPick(${i})"><span class="no">${i + 1}</span><span class="tt">${esc(sl.e || '')} ${esc(sl.t || '（沒有標題）')}</span>
    <button class="mv" title="上移" onclick="event.stopPropagation();pMove(${i},-1)">▲</button><button class="mv" title="下移" onclick="event.stopPropagation();pMove(${i},1)">▼</button><button class="mv" title="刪除" onclick="event.stopPropagation();pDel(${i})">🗑</button></div>`).join('');
}
const pCur = () => { const c = clubById(ui.clubId), d = pDeck(c); return { c, d, sl: d.slides[pSel] }; };
function pRedraw() { const { c, d, sl } = pCur(), s = clubState(c.id); $('pvbox').innerHTML = slideHTML(sl, P_THEMES[d.theme] || P_THEMES[0], s.team ? s.team.name : ''); $('plist').innerHTML = listHTML(d); }
function pInput(k, v) { const { sl } = pCur(); sl[k] = v; save(); pRedraw(); }
function pSet(k, v) { const { sl } = pCur(); sl[k] = v; save(); render(); }
function pPick(i) { pSel = i; render(); }
function pTheme(i) { const { d } = pCur(); d.theme = i; save(); render(); }
function pAdd() { const { d } = pCur(); d.slides.splice(pSel + 1, 0, { k: 'text', e: '💡', t: '新的一頁', b: '' }); pSel++; save(); render(); }
function pDel(i) { const { d } = pCur(); if (d.slides.length <= 1) return toast('至少要留一頁喔'); if (!confirm('確定刪除第 ' + (i + 1) + ' 頁？')) return; d.slides.splice(i, 1); if (pSel >= d.slides.length) pSel = d.slides.length - 1; save(); render(); }
function pMove(i, dir) { const { d } = pCur(), j = i + dir; if (j < 0 || j >= d.slides.length) return; [d.slides[i], d.slides[j]] = [d.slides[j], d.slides[i]]; if (pSel === i) pSel = j; else if (pSel === j) pSel = i; save(); render(); }
function pIns(i) { const { c, sl } = pCur(), m = clubState(c.id).msgs[i]; if (!m) return; const nm = m.who === 'me' ? me().name : (m.name || '組員'); sl.b = (sl.b ? sl.b.replace(/\s+$/, '') + '\n' : '') + `${nm}：${pCut(m.text, 80)}`; save(); render(); toast('已加入這一頁'); }
function pRegen() { if (!confirm('會用目前的討論內容重新排一份新簡報，你修改過的內容會被取代，確定嗎？')) return; const c = clubById(ui.clubId); me().decks[c.id] = genDeck(c); pSel = 0; save(); render(); }
function goPresent(id) { closeModal(); pSel = 0; go('present', { clubId: id }); }

/* ---------- 輸出 ---------- */
function printDeck() {
  const { c, d } = pCur(), th = P_THEMES[d.theme] || P_THEMES[0], s = clubState(c.id);
  let box = document.getElementById('printdeck'); if (!box) { box = document.createElement('div'); box.id = 'printdeck'; document.body.appendChild(box); }
  box.innerHTML = d.slides.map(sl => `<div class="slw">${slideHTML(sl, th, s.team ? s.team.name : '')}</div>`).join('');
  const prevTitle = document.title; document.title = c.topic + '-簡報';
  setTimeout(() => { window.print(); document.title = prevTitle; }, 150);
}
function loadPptx() {
  return new Promise((ok, no) => {
    if (window.PptxGenJS) return ok();
    const s = document.createElement('script'); s.src = 'https://cdn.jsdelivr.net/npm/pptxgenjs@3.12.0/dist/pptxgen.bundle.js';
    s.onload = () => (window.PptxGenJS ? ok() : no(new Error('load'))); s.onerror = () => no(new Error('net')); document.head.appendChild(s);
  });
}
async function exportPptx() {
  const { c, d } = pCur(), th = P_THEMES[d.theme] || P_THEMES[0], s = clubState(c.id);
  toast('⏳ 正在製作簡報檔…');
  try { await loadPptx(); } catch (e) { return toast('無法載入簡報工具，請檢查網路，或改用「存成 PDF」'); }
  const px = new PptxGenJS(); px.layout = 'LAYOUT_WIDE'; px.title = c.topic;
  const hex = h => h.replace('#', ''), F = 'Microsoft JhengHei';
  d.slides.forEach(sl => {
    const s1 = px.addSlide(); s1.background = { color: hex(th.bg) };
    const lines = String(sl.b || '').split('\n').map(x => x.trim()).filter(Boolean);
    if (sl.k === 'cover') {
      s1.addShape(px.ShapeType.rect, { x: 0, y: 7.1, w: 13.33, h: 0.4, fill: { color: hex(th.acc) }, line: { color: hex(th.acc) } });
      s1.addText(sl.e || '', { x: 0, y: 1.0, w: 13.33, h: 1.4, align: 'center', fontSize: 66, fontFace: F });
      s1.addText(sl.t || '', { x: 0.8, y: 2.5, w: 11.7, h: 1.4, align: 'center', fontSize: 44, bold: true, color: hex(th.acc), fontFace: F, fit: 'shrink' });
      s1.addText(lines.join('\n'), { x: 1.5, y: 4.1, w: 10.3, h: 2.2, align: 'center', fontSize: 22, color: hex(th.tx), fontFace: F, valign: 'top', fit: 'shrink' });
    } else {
      s1.addShape(px.ShapeType.rect, { x: 0, y: 0, w: 0.3, h: 7.5, fill: { color: hex(th.acc) }, line: { color: hex(th.acc) } });
      s1.addText((sl.e ? sl.e + '  ' : '') + (sl.t || ''), { x: 0.8, y: 0.45, w: 11.9, h: 1.1, fontSize: 36, bold: true, color: hex(th.acc), fontFace: F, fit: 'shrink' });
      const fs = lines.length > 7 ? 18 : lines.length > 5 ? 21 : 24;
      s1.addText(lines.map(t => ({ text: t, options: { bullet: true, breakLine: true } })), { x: 0.9, y: 1.7, w: 11.6, h: 5.0, fontSize: fs, color: hex(th.tx), fontFace: F, valign: 'top', paraSpaceAfter: 8, fit: 'shrink' });
      if (s.team && s.team.name) s1.addText(s.team.name + ' 小隊', { x: 9.5, y: 6.95, w: 3.6, h: 0.35, align: 'right', fontSize: 11, color: hex(th.tx), fontFace: F });
    }
  });
  try { await px.writeFile({ fileName: (c.topic + '-簡報').replace(/[\\/:*?"<>|]/g, '') + '.pptx' }); toast('✅ 簡報已下載！'); }
  catch (e) { toast('下載失敗，請改用「存成 PDF」'); }
}
