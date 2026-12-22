/* 幸福哲學國 ─ 🍜 幸福交易所：用金幣換美食（覆蓋 app.js 的 viewShop／buy） */
(function () {
  const st = document.createElement('style');
  st.textContent = `
.foodtabs{display:flex;flex-wrap:wrap;gap:8px;margin:12px 0}
.fgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:12px}
.fcard{background:linear-gradient(180deg,#fffaf0,#f8ecd0);border:2px solid #e7d3a1;border-radius:18px;padding:12px 8px;text-align:center;box-shadow:0 3px 0 #ecdcae;transition:transform .15s}
.fcard:hover{transform:translateY(-3px)}
.fcard .fe{font-size:46px;line-height:1.1;filter:drop-shadow(0 3px 2px rgba(120,80,20,.25))}
.fcard b{display:block;margin-top:2px}
.fcard .fd{font-size:12px;color:#7a6638;min-height:32px;line-height:1.4;margin:2px 4px 4px}
.fbag{display:flex;flex-wrap:wrap;gap:8px;margin-top:8px;justify-content:center}
.fbag .it{background:#fff;border:2px solid #e7d3a1;border-radius:14px;padding:6px 10px;text-align:center;line-height:1.2}
.fbag .it .fe{font-size:28px}
.fbag .it small{display:block;color:#7a6638}
.fbag .it button{margin-top:4px;border:0;background:#ff9a3c;color:#fff;border-radius:999px;padding:3px 12px;font-weight:800;cursor:pointer}
.eatbox{text-align:center}
.eatbox .big{font-size:96px;display:inline-block;animation:eatb .7s ease-in-out infinite alternate}
@keyframes eatb{from{transform:translateY(0) rotate(-8deg) scale(1)}to{transform:translateY(-14px) rotate(8deg) scale(1.12)}}
.eatbox .hrt{position:absolute;font-size:26px;animation:eath 1.8s ease-out forwards;pointer-events:none}
@keyframes eath{from{transform:translateY(0);opacity:1}to{transform:translateY(-110px);opacity:0}}
`;
  document.head.appendChild(st);
})();

const FOOD_TABS = { meal: '🍚 主食', snack: '🍢 小吃', drink: '🧋 飲料', sweet: '🍧 甜點' };
const FOODS = [
  { id: 'f1', cat: 'meal', name: '滷肉飯', icon: '🍚', price: 70, d: '香噴噴的醬汁，配一碗白飯。' },
  { id: 'f2', cat: 'meal', name: '牛肉麵', icon: '🍜', price: 120, d: '熱湯暖到心裡，大份量！' },
  { id: 'f3', cat: 'meal', name: '小籠包', icon: '<svg viewBox="0 0 64 64" width="1em" height="1em" style="vertical-align:-0.12em"><ellipse cx="32" cy="50" rx="27" ry="8" fill="#b98a52"/><rect x="5" y="36" width="54" height="14" fill="#d2a468"/><ellipse cx="32" cy="36" rx="27" ry="8" fill="#e4b87a"/><path d="M10 40v8M22 42v8M34 43v8M46 42v8M54 40v8" stroke="#b98a52" stroke-width="1.5"/><path d="M14 36c0-14 8-24 18-24s18 10 18 24c-6 4-30 4-36 0z" fill="#fffaf0" stroke="#e6d5b8" stroke-width="1.5"/><path d="M32 12c-1-3 1-5 3-5M32 12l-8 6M32 12l8 6M32 12l-3 8M32 12l3 8" stroke="#e6d5b8" stroke-width="1.6" fill="none" stroke-linecap="round"/><path d="M20 15q-3-5 0-8M44 15q3-5 0-8" stroke="#cfe6f0" stroke-width="2" fill="none" stroke-linecap="round"/></svg>', price: 100, d: '一咬湯汁會噴出來，小心燙。' },
  { id: 'f4', cat: 'meal', name: '飯糰', icon: '🍙', price: 50, d: '福利社排隊也想吃到的那一顆。' },
  { id: 'f5', cat: 'meal', name: '蛋餅', icon: '🌯', price: 45, d: '早餐店的經典，現煎熱呼呼。' },
  { id: 'f6', cat: 'snack', name: '蔥抓餅', icon: '🫓', price: 50, d: '酥脆多層，加蛋更滿足。' },
  { id: 'f7', cat: 'snack', name: '鹽酥雞', icon: '🍗', price: 80, d: '外酥內嫩，再撒點胡椒鹽。' },
  { id: 'f8', cat: 'snack', name: '地瓜球', icon: '🍡', price: 40, d: '外脆內Q，一顆接一顆停不下來。' },
  { id: 'f9', cat: 'snack', name: '烤地瓜', icon: '🍠', price: 40, d: '冬天最溫暖的一口。' },
  { id: 'f10', cat: 'snack', name: '關東煮', icon: '🍢', price: 60, d: '一串串吸飽湯汁的好滋味。' },
  { id: 'f11', cat: 'drink', name: '珍珠奶茶', icon: '🧋', price: 60, d: '大家的國民飲料，甜度自己選。' },
  { id: 'f12', cat: 'drink', name: '冬瓜茶', icon: '🥤', price: 35, d: '冰冰涼涼，解渴消暑。' },
  { id: 'f13', cat: 'drink', name: '熱可可', icon: '☕', price: 45, d: '濃濃香甜，寒流來也不怕。' },
  { id: 'f14', cat: 'drink', name: '現榨果汁', icon: '🍹', price: 70, d: '滿滿水果，一點都不加水。' },
  { id: 'f15', cat: 'sweet', name: '芒果冰', icon: '🍧', price: 90, d: '夏天限定的幸福。' },
  { id: 'f16', cat: 'sweet', name: '豆花', icon: '🍮', price: 50, d: '滑嫩順口，配料隨你加。' },
  { id: 'f17', cat: 'sweet', name: '鳳梨酥', icon: '🍍', price: 70, d: '酸甜餡料，伴手禮的第一名。' },
  { id: 'f18', cat: 'sweet', name: '草莓蛋糕', icon: '🍰', price: 150, d: '慶祝大事的時候才買的那種。' },
  { id: 'f19', cat: 'sweet', name: '甜甜圈', icon: '🍩', price: 60, d: '糖霜滿滿，心情也跟著甜。' },
  { id: 'f20', cat: 'sweet', name: '冰淇淋', icon: '🍦', price: 50, d: '在融化之前，趕快吃掉！' }
];
let foodTab = 'meal';
const EAT_SAY = ['好好吃！這一口的快樂，是什麼味道呢？', '吃的時候，有沒有想跟誰一起分享？', '慢慢吃，才嚐得到真正的味道。', '肚子飽了，心也跟著暖暖的。', '剛剛那一口很幸福，記得把這個感覺記下來。'];

/* 舊版的裝備：退還金幣 */
function refundGear() {
  const p = typeof me === 'function' && DB && DB.current ? me() : null;
  if (!p || !p.items || !p.items.length) return;
  const back = p.items.reduce((s, id) => { const it = SHOP.find(x => x.id === id); return s + (it ? it.price : 0); }, 0);
  p.gold = (p.gold || 0) + back; p.items = []; p.worn = {}; p.refundedGear = back; save();
}
const _renderFood = window.render;
window.render = function () { refundGear(); _renderFood(); const p = DB && DB.current ? me() : null; if (p && p.refundedGear) { const b = p.refundedGear; delete p.refundedGear; save(); setTimeout(() => toast(`🍜 幸福交易所改賣美食了！之前買裝備花的 ${b} 金幣已退還給你`), 400); } };

function viewShop() {
  const p = me(); p.food = p.food || {}; p.eaten = p.eaten || {};
  const eatenN = Object.values(p.eaten).reduce((a, b) => a + b, 0), owned = FOODS.filter(f => p.food[f.id] > 0);
  const cards = FOODS.filter(f => f.cat === foodTab).map(f => `<div class="fcard"><div class="fe">${f.icon}</div><b>${esc(f.name)}</b><div class="fd">${esc(f.d)}</div><div class="muted">💰 ${f.price}</div>
    <button class="btn orange" style="margin-top:6px" ${(p.gold || 0) < f.price ? 'disabled' : ''} onclick="buyFood('${f.id}')">購買</button></div>`).join('');
  const tabs = Object.entries(FOOD_TABS).map(([k, t]) => `<button class="opt ${foodTab === k ? 'on' : ''}" onclick="foodTab='${k}';render()">${t}</button>`).join('');
  return `<div class="room"><div class="card chiefbox" style="background:linear-gradient(#fff,#ff8a4c22)">
    <div class="chiefav" style="background:radial-gradient(circle at 35% 30%,#fff,#ffb86e88)">${mascot('shop', 120)}</div><b>${SHOPKEEPER.name}</b><div class="muted">幸福交易所老闆</div>
    <div style="display:inline-block;background:#dff3fb;border-radius:18px;padding:6px;margin-top:8px">${avatar(p, p.role, 150)}</div>
    <div class="chip gold" style="margin-top:6px">💰 ${p.gold || 0}</div><div class="muted" style="margin-top:4px">已享用 ${eatenN} 份美食</div></div>
    <div><div class="card"><h2>🍜 幸福交易所</h2><div class="bubble" style="font-size:15px;min-height:0">${esc(SHOPKEEPER.welcome)}</div>
    ${owned.length ? `<h3 style="margin:14px 0 0">🎒 我的美食袋</h3><div class="fbag">${owned.map(f => `<div class="it"><div class="fe">${f.icon}</div><b>${esc(f.name)}</b><small>× ${p.food[f.id]}</small><button onclick="eatFood('${f.id}')">享用</button></div>`).join('')}</div>` : ''}
    <div class="foodtabs">${tabs}</div><div class="fgrid">${cards}</div>
    ${(p.gold || 0) < 40 ? '<p class="muted">金幣不夠嗎？到幸福議題島完成會所任務，每個可得 ' + GOLD_PER_CLUB + ' 金幣。</p>' : ''}</div></div></div>`;
}
function buyFood(id) {
  const p = me(), f = FOODS.find(x => x.id === id); if (!f) return;
  if ((p.gold || 0) < f.price) return toast('金幣不夠喔');
  p.food = p.food || {}; p.gold -= f.price; p.food[id] = (p.food[id] || 0) + 1; save(); render();
  toast(`🛍️ 買了「${f.name}」！狐老闆說：${SHOP_THOUGHTS[Math.floor(Math.random() * SHOP_THOUGHTS.length)]}`);
}
function eatFood(id) {
  const p = me(), f = FOODS.find(x => x.id === id); if (!f || !(p.food && p.food[id] > 0)) return;
  p.food[id]--; p.eaten = p.eaten || {}; p.eaten[id] = (p.eaten[id] || 0) + 1; save(); render();
  const hearts = Array.from({ length: 7 }, (_, i) => `<span class="hrt" style="left:${15 + i * 11}%;top:55%;animation-delay:${(i * .18).toFixed(2)}s">${['💖', '✨', '😋'][i % 3]}</span>`).join('');
  $('overlay').innerHTML = `<div class="modal" onclick="if(event.target===this)closeModal()"><div class="box eatbox" style="position:relative;overflow:hidden">
    <div class="big">${f.icon}</div><h2>${esc(f.name)}</h2><div style="display:inline-block;background:#dff3fb;border-radius:18px;padding:6px">${avatar(p, p.role, 110)}</div>
    <p>${esc(p.name)}開心地吃著${esc(f.name)}……<br><b>${esc(EAT_SAY[Math.floor(Math.random() * EAT_SAY.length)])}</b></p>${hearts}
    <div class="row" style="justify-content:center"><button class="btn orange" onclick="closeModal()">好好吃！</button></div></div></div>`;
}
