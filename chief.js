/* 所長的回應引擎：不給答案，而是「挑戰想法」＋「引導往下想」
   結構：①複述（讓學生知道有被聽見）→ ②⚔️ 挑戰（反例／反方／假設／後果）→ ③🧭 往下想（一個具體的引導問題）*/
const ABSOLUTE = ['一定', '絕對', '永遠', '都是', '都會', '都不', '所有', '每個人', '完全', '根本', '不可能', '只有', '只要', '當然', '肯定', '必須', '一律'];
const REASON = ['因為', '所以', '由於', '才會', '才能', '原因', '畢竟', '如果', '否則', '不然'];
const bigrams = s => { const o = new Set(); const t = s.replace(/[\s，。、？！,.!?「」『』（）()]/g, ''); for (let i = 0; i < t.length - 1; i++) o.add(t.slice(i, i + 2)); return o; };
const overlap = (a, b) => { let n = 0; a.forEach(x => { if (b.has(x)) n++; }); return n; };
const pick = (arr, n) => arr[n % arr.length];

/* 判斷學生比較靠哪一邊：和各立場的論點比對字詞 */
function leanOf(c, text, n = 0) {
  const sides = (c.views || []).filter(v => v.tag !== '追問');
  if (sides.length < 2) return null;
  const tb = bigrams(text);
  const sc = sides.map(v => v.points.reduce((s, p) => s + overlap(tb, bigrams(p)), 0) + (v.tag && text.includes(v.tag.replace('偏', '')) ? 3 : 0));
  const best = Math.max(...sc);
  if (best === 0 || sc.filter(x => x === best).length > 1) return null;
  const me = sc.indexOf(best);
  const others = sides.filter((_, i) => i !== me);
  return { mine: sides[me], other: others[n % others.length] };
}

/* 有「層面」的議題（如：教育制度／老師／學生）：看學生談到哪幾層，引導去談還沒談的 */
function layerGuide(c, text) {
  if (!c.layers || !c.layers.length) return null;
  const prev = (typeof clubState === 'function' ? clubState(c.id).msgs : []).filter(m => m.who === 'me' || m.who === 'mate').map(m => m.text).join(' ');
  const all = prev + ' ' + text;
  const hit = l => l.words.some(w => all.includes(w));
  const nowHit = c.layers.filter(l => l.words.some(w => text.includes(w)));
  const covered = c.layers.filter(hit), missing = c.layers.filter(l => !hit(l));
  if (!covered.length) return '你還沒有明確說出原因落在哪一層。試著選一層開始：' + c.layers.map(l => '【' + l.name + '】').join('、') + '，你覺得最大的問題在哪裡？';
  if (!missing.length) return '三個層面（' + c.layers.map(l => l.name).join('、') + '）你們都談到了！現在最難的一題：如果只能先改變一層，你會選哪一層？為什麼？它會怎麼帶動另外兩層？';
  const nxt = missing[0];
  return '到目前為止，大家談到的是【' + covered.map(l => l.name).join('、') + '】，還沒談到【' + missing.map(l => l.name).join('、') + '】。\n' + nxt.q;
}

function chiefReply(c, type, role, text, n) {
  const snip = text.length > 20 ? text.slice(0, 20) + '…' : text;
  const kw = (c.keywords || []).find(k => k.k.some(w => text.includes(w)));
  const abs = ABSOLUTE.find(w => text.includes(w));
  const hasReason = REASON.some(w => text.includes(w)) || text.length > 45;
  const lean = leanOf(c, text, n);
  const prevMine = (typeof clubState === 'function' ? clubState(c.id).msgs : []).filter(m => m.who === 'me' && m.text !== text).slice(-1)[0];
  const otherPt = lean ? pick(lean.other.points, n) : null;
  const roleName = (ROLES.find(r => r.id === role) || {}).name;
  const out = [];

  /* ① 複述：先讓學生知道「有被聽見」，但不評好壞 */
  if (type === 'confuse') out.push(pick([`你把困惑說出來了：「${snip}」。這比假裝都懂更有價值。`, `嗯，「${snip}」——這個卡住的地方，往往就是思考的入口。`], n));
  else if (type === 'consensus') out.push(`你們小組的共識是：「${snip}」。`);
  else out.push(pick([`我聽到你的想法了：「${snip}」。`, `你的立場是：「${snip}」。`, `好，我把你的意思記下來：「${snip}」。`], n));

  /* ② 挑戰：依學生這句話的「弱點」選一種，不直接給答案 */
  let ch;
  if (type === 'confuse') {
    ch = `先別急著要答案。如果今天一定要給一個「暫時的答案」，你的直覺會選什麼？為什麼是它，而不是另一個？`;
  } else if (type === 'consensus') {
    ch = otherPt ? `全組都同意，反而要小心「團體迷思」。我現在扮演反方：${otherPt}　你們有人真的被這句話說動過嗎？` : `全組都同意，反而要小心。有沒有哪位組員其實有保留，只是不好意思說？請把他的理由也寫下來。`;
  } else if (prevMine && n % 3 === 1) {
    const ps = prevMine.text.length > 18 ? prevMine.text.slice(0, 18) + '…' : prevMine.text;
    ch = `等一下——你剛剛說過「${ps}」，現在又說「${snip}」。這兩句話放在一起，有沒有矛盾？還是你的想法改變了？`;
  } else if (abs) {
    ch = `你用了「${abs}」這個很強的說法。只要找得到一個例外，這句話就站不住腳——你能想到例外嗎？如果有，你要怎麼修正你的說法？`;
  } else if (!hasReason) {
    ch = `我聽到結論了，但還沒聽到「理由」。如果要說服一位完全不同意你的同學，你的第一個理由是什麼？`;
  } else if (lean && n % 2 === 0) {
    ch = `我來唱個反調：${otherPt}　你要怎麼回應這個說法？只說「我不同意」不算，要說出為什麼。`;
  } else if (text.length < 14) {
    ch = `這句話有點短、有點抽象。你能舉一個「你看過、聽過或遇過」的真實例子，讓我知道你說的是什麼嗎？`;
  } else if (role !== 'self' && roleName) {
    ch = `換個位置看看：如果你是【${roleName}】，你還會堅持剛才的想法嗎？\n${c.roleQ[role]}`;
  } else {
    ch = pick([
      `你的說法背後好像默默假設了某件事一定成立。什麼情況下，這個假設會不成立？`,
      `如果大家都照你說的去做，十年後會發生什麼事？誰會得到好處、誰會吃虧？`,
      `你最有信心的是哪一個理由？那如果這個理由被推翻了，你的立場還剩下什麼？`], n);
  }
  out.push('⚔️ ' + ch);

  /* ③ 往下想：給下一步的方向（一個問題，不是答案） */
  const next = [];
  if (kw && n % 2 === 0) next.push(kw.r);
  const lg = layerGuide(c, text);
  next.push(lg || pick([...(c.hints || []), ...(c.follow || [])], n + (type === 'confuse' ? 0 : 1)));
  out.push('🧭 往下想：' + next.join('\n'));
  return out.join('\n\n');
}

/* ── 所長 AI 回話：透過後端呼叫 Gemini；沒設定、額度用完或連線失敗時，自動改用上面的規則回話 ── */
async function aiChiefReply(c, type, role, text, n, history) {
  const fallback = () => chiefReply(c, type, role, text, n);
  if (typeof API_BASE !== 'string' || !API_BASE) return fallback();
  const roleName = role && role !== 'self' ? (ROLES.find(r => r.id === role) || {}).name : '';
  const club = { name: c.name, topic: c.topic, question: c.question, chief: c.chief.name, title: c.chief.title, views: (c.views || []).map(v => ({ tag: v.tag, points: v.points })) };
  const hist = (history || []).slice(-6).map(m => ({ who: m.who === 'chief' || m.kind === 'chief' ? 'chief' : 'me', text: String(m.text || '').slice(0, 200) }));
  const ctl = new AbortController(), tm = setTimeout(() => ctl.abort(), 15000);
  try {
    const r = await fetch(API_BASE + '/api/ai/chief', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ club, type, lens: roleName, text, history: hist }), signal: ctl.signal });
    if (!r.ok) return fallback();
    const j = await r.json();
    return j && j.text ? j.text : fallback();
  } catch (e) { return fallback(); }
  finally { clearTimeout(tm); }
}
