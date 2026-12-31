/* 幸福哲學國 ─ 小隊協作後端（Cloudflare Worker + Durable Object SQLite）
   功能：小隊成立/加入、小隊共同聊天、隊員自薦與所長選隊長、隊長發表、全島發表牆 */
import { DurableObject } from 'cloudflare:workers';
const ALLOW = ['https://lovinnana.github.io', 'http://localhost:8765', 'http://127.0.0.1:8765'];
const CLUBS = ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7'];
const TEAM_MIN = 3, TEAM_MAX = 6, TEAMS_PER_CLUB = 2;   // 每隊 3～6 人；每個議題每班最多 2 隊

class HttpError extends Error { constructor(msg, status = 400, extra = {}) { super(msg); this.status = status; this.extra = extra; } }
const fail = (m, s, e) => { throw new HttpError(m, s, e); };
const clean = (s, n) => String(s == null ? '' : s).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '').trim().slice(0, n);
const uid = () => crypto.randomUUID().replace(/-/g, '').slice(0, 8);

async function ensure(db) {
  await db.batch([
    db.prepare('CREATE TABLE IF NOT EXISTS teams (id TEXT PRIMARY KEY, class TEXT NOT NULL, club TEXT NOT NULL, name TEXT NOT NULL, captain TEXT, status TEXT NOT NULL DEFAULT \'forming\', created INTEGER NOT NULL)'),
    db.prepare('CREATE TABLE IF NOT EXISTS members (team_id TEXT NOT NULL, student TEXT NOT NULL, name TEXT NOT NULL, volunteer INTEGER NOT NULL DEFAULT 0, joined INTEGER NOT NULL, PRIMARY KEY (team_id, student))'),
    db.prepare('CREATE TABLE IF NOT EXISTS messages (id INTEGER PRIMARY KEY AUTOINCREMENT, team_id TEXT NOT NULL, student TEXT, name TEXT NOT NULL, kind TEXT NOT NULL, mtype TEXT, lens TEXT, text TEXT NOT NULL, created INTEGER NOT NULL)'),
    db.prepare('CREATE TABLE IF NOT EXISTS posts (id INTEGER PRIMARY KEY AUTOINCREMENT, class TEXT NOT NULL, club TEXT NOT NULL, team_id TEXT NOT NULL UNIQUE, team_name TEXT NOT NULL, author TEXT NOT NULL, text TEXT NOT NULL, created INTEGER NOT NULL)'),
    db.prepare('CREATE TABLE IF NOT EXISTS teachers (class TEXT PRIMARY KEY, salt TEXT NOT NULL, hash TEXT NOT NULL, created INTEGER NOT NULL)'),
    db.prepare('CREATE TABLE IF NOT EXISTS tokens (token TEXT PRIMARY KEY, class TEXT NOT NULL, exp INTEGER NOT NULL)'),
    db.prepare('CREATE TABLE IF NOT EXISTS topics (id TEXT PRIMARY KEY, class TEXT NOT NULL, data TEXT NOT NULL, ord INTEGER NOT NULL, updated INTEGER NOT NULL)'),
    db.prepare('CREATE TABLE IF NOT EXISTS accounts (phone TEXT PRIMARY KEY, salt TEXT NOT NULL, hash TEXT NOT NULL, class TEXT, name TEXT, profile TEXT NOT NULL, updated INTEGER NOT NULL, created INTEGER NOT NULL)'),
    db.prepare('CREATE TABLE IF NOT EXISTS stokens (token TEXT PRIMARY KEY, phone TEXT NOT NULL, exp INTEGER NOT NULL)'),
    db.prepare('CREATE INDEX IF NOT EXISTS i_acct_class ON accounts (class)'),
    db.prepare('CREATE INDEX IF NOT EXISTS i_teams ON teams (class, club)'),
    db.prepare('CREATE INDEX IF NOT EXISTS i_msgs ON messages (team_id, id)'),
    db.prepare('CREATE INDEX IF NOT EXISTS i_posts ON posts (class, created)')
  ]);
}

/* 把 Durable Object 的 SQLite 包成類似 D1 的介面 */
function adapter(storage) {
  const sql = storage.sql;
  const mk = text => ({
    args: [],
    bind(...a) { const s = mk(text); s.args = a; return s; },
    _rows() { return sql.exec(text, ...this.args).toArray(); },
    async all() { return { results: this._rows() }; },
    async first() { return this._rows()[0] || null; },
    async run() { this._rows(); return { meta: { last_row_id: sql.exec('SELECT last_insert_rowid() id').toArray()[0].id } }; }
  });
  return { prepare: mk, async batch(stmts) { return storage.transactionSync(() => stmts.map(s => s._rows())); } };
}

function corsHeaders(req) {
  const o = req.headers.get('Origin');
  return { 'Access-Control-Allow-Origin': ALLOW.includes(o) ? o : ALLOW[0], 'Access-Control-Allow-Methods': 'GET,POST,OPTIONS', 'Access-Control-Allow-Headers': 'Content-Type', 'Vary': 'Origin' };
}

export class Hub extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.db = adapter(ctx.storage);
    ctx.blockConcurrencyWhile(async () => { await ensure(this.db); });
  }
  async fetch(req) {
    const h = corsHeaders(req);
    const send = (obj, status = 200) => new Response(JSON.stringify(obj), { status, headers: { ...h, 'Content-Type': 'application/json;charset=utf-8', 'Cache-Control': 'no-store' } });
    try {
      return send(await route(req, this.db, this.env));
    } catch (e) {
      if (e instanceof HttpError) return send({ error: e.message, ...e.extra }, e.status);
      console.error(e);
      return send({ error: '伺服器忙碌中，請稍後再試' }, 500);
    }
  }
}

export default {
  async fetch(req, env) {
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: corsHeaders(req) });
    return env.HUB.get(env.HUB.idFromName('main')).fetch(req);
  }
};

async function route(req, db, env) {
  const url = new URL(req.url), path = url.pathname.replace(/\/+$/, ''), q = url.searchParams, M = req.method;
  let b = {};
  if (M === 'POST') { try { b = await req.json(); } catch (e) { fail('資料格式錯誤'); } }
  const cls = v => clean(v, 30).toUpperCase();

  if (path === '/api/health') return { ok: true, ai: !!(env && env.GEMINI_API_KEY) };
  if (path === '/api/ai/chief' && M === 'POST') return aiChief(env, req, b);
  if (path === '/api/account/register' && M === 'POST') return acctRegister(db, b);
  if (path === '/api/account/login' && M === 'POST') return acctLogin(db, b);
  if (path === '/api/account/save' && M === 'POST') return acctSave(db, b);
  if (path === '/api/account/password' && M === 'POST') return acctPassword(db, b);
  if (path === '/api/teacher/students' && M === 'POST') return teacherStudents(db, b, cls(b.class));
  if (path === '/api/teacher/resetpw' && M === 'POST') return teacherResetPw(db, b, cls(b.class));
  if (path === '/api/teams' && M === 'GET') return listTeams(db, cls(q.get('class')), clean(q.get('club'), 14));
  if (path === '/api/posts' && M === 'GET') return listPosts(db, cls(q.get('class')), clean(q.get('club'), 14));
  if (path === '/api/topics' && M === 'GET') return listTopics(db, cls(q.get('class')));
  if (path === '/api/teacher/login' && M === 'POST') return teacherLogin(db, b, cls(b.class));
  if (path === '/api/teacher/topic' && M === 'POST') return saveTopic(db, b, cls(b.class));
  if (path === '/api/teacher/topic/delete' && M === 'POST') return deleteTopic(db, b, cls(b.class));
  if (path === '/api/teacher/post/delete' && M === 'POST') return deletePost(db, b, cls(b.class));
  if (path === '/api/teacher/teams' && M === 'POST') return teacherTeams(db, b, cls(b.class));
  if (path === '/api/teacher/team' && M === 'POST') return teacherTeam(db, b, cls(b.class));
  if (path === '/api/team/create' && M === 'POST') return createTeam(db, b, cls(b.class));
  if (path === '/api/team/join' && M === 'POST') return joinTeam(db, b);
  if (path === '/api/team/leave' && M === 'POST') return leaveTeam(db, b);

  const m = path.match(/^\/api\/team\/([a-z0-9]+)(?:\/(\w+))?$/);
  if (m) {
    const id = m[1], act = m[2];
    if (!act && M === 'GET') return getTeam(db, id, parseInt(q.get('since') || '0', 10) || 0);
    if (M === 'POST') {
      if (act === 'msg') return postMsg(db, id, b, false);
      if (act === 'chief') return postMsg(db, id, b, true);
      if (act === 'volunteer') return volunteer(db, id, b);
      if (act === 'pick') return pickCaptain(db, id, b);
      if (act === 'publish') return publish(db, id, b);
    }
  }
  fail('找不到這個功能', 404);
}

async function teamOf(db, id) { const t = await db.prepare('SELECT * FROM teams WHERE id=?').bind(id).first(); if (!t) fail('找不到這個小隊', 404); return t; }
async function memberOf(db, id, student) { const m = await db.prepare('SELECT * FROM members WHERE team_id=? AND student=?').bind(id, student).first(); if (!m) fail('你還不是這個小隊的隊員', 403); return m; }
async function inClubTeam(db, cls, club, student) {
  return db.prepare('SELECT t.id FROM members m JOIN teams t ON t.id=m.team_id WHERE t.class=? AND t.club=? AND m.student=?').bind(cls, club, student).first();
}
function needIdent(b) {
  const student = clean(b.student, 40), sname = clean(b.sname, 14);
  if (!student || !sname) fail('缺少國民資料');
  return { student, sname };
}

async function listTeams(db, cls, club) {
  if (!cls || !(await validClub(db, cls, club))) fail('缺少班級代碼或會所');
  const ts = (await db.prepare('SELECT id,name,captain,status FROM teams WHERE class=? AND club=? ORDER BY created').bind(cls, club).all()).results;
  const ms = (await db.prepare('SELECT m.team_id,m.name FROM members m JOIN teams t ON t.id=m.team_id WHERE t.class=? AND t.club=? ORDER BY m.joined').bind(cls, club).all()).results;
  return { teams: ts.map(t => ({ ...t, members: ms.filter(x => x.team_id === t.id).map(x => x.name) })), max: TEAM_MAX, perClub: TEAMS_PER_CLUB };
}

async function createTeam(db, b, cls) {
  const club = clean(b.club, 14), name = clean(b.name, 14), { student, sname } = needIdent(b);
  if (!cls || !(await validClub(db, cls, club)) || !name) fail('請填寫班級代碼與小隊名稱');
  const ex = await inClubTeam(db, cls, club, student);
  if (ex) fail('你已經在這個會所的小隊裡了', 409, { teamId: ex.id });
  if (await db.prepare('SELECT 1 FROM teams WHERE class=? AND club=? AND name=?').bind(cls, club, name).first()) fail('這個隊名已被使用，換一個吧', 409);
  const tc = (await db.prepare('SELECT COUNT(*) c FROM teams WHERE class=? AND club=?').bind(cls, club).first()).c;
  if (tc >= TEAMS_PER_CLUB) fail(`這個議題已經有 ${TEAMS_PER_CLUB} 個小隊了，不能再成立新的小隊，請加入現有的小隊或選其他議題`, 409);
  const id = uid(), now = Date.now();
  await db.batch([
    db.prepare('INSERT INTO teams (id,class,club,name,created) VALUES (?,?,?,?,?)').bind(id, cls, club, name, now),
    db.prepare('INSERT INTO members (team_id,student,name,joined) VALUES (?,?,?,?)').bind(id, student, sname, now),
    db.prepare('INSERT INTO messages (team_id,student,name,kind,text,created) VALUES (?,NULL,?,?,?,?)').bind(id, '系統', 'sys', `🎉 小隊「${name}」成立了！${sname} 是第一位隊員。`, now)
  ]);
  return { teamId: id };
}

async function joinTeam(db, b) {
  const id = clean(b.team, 12), { student, sname } = needIdent(b), t = await teamOf(db, id);
  const ex = await inClubTeam(db, t.class, t.club, student);
  if (ex) { if (ex.id === id) return { teamId: id }; fail('你已經在這個會所的另一個小隊了', 409, { teamId: ex.id }); }
  const n = (await db.prepare('SELECT COUNT(*) c FROM members WHERE team_id=?').bind(id).first()).c;
  if (n >= TEAM_MAX) fail('這個小隊已經額滿了', 409);
  const now = Date.now();
  await db.batch([
    db.prepare('INSERT INTO members (team_id,student,name,joined) VALUES (?,?,?,?)').bind(id, student, sname, now),
    db.prepare('INSERT INTO messages (team_id,student,name,kind,text,created) VALUES (?,NULL,?,?,?,?)').bind(id, '系統', 'sys', `👋 ${sname} 加入了小隊！`, now)
  ]);
  return { teamId: id };
}

async function leaveTeam(db, b) {
  const id = clean(b.team, 12), student = clean(b.student, 40), t = await teamOf(db, id), me = await memberOf(db, id, student);
  await db.prepare('DELETE FROM members WHERE team_id=? AND student=?').bind(id, student).run();
  if (t.captain === student) await db.prepare('UPDATE teams SET captain=NULL WHERE id=?').bind(id).run();   // 隊長離開：可以再請所長選一次
  const n = (await db.prepare('SELECT COUNT(*) c FROM members WHERE team_id=?').bind(id).first()).c;
  if (n === 0) await db.batch([db.prepare('DELETE FROM teams WHERE id=?').bind(id), db.prepare('DELETE FROM messages WHERE team_id=?').bind(id)]);
  else await db.prepare('INSERT INTO messages (team_id,student,name,kind,text,created) VALUES (?,NULL,?,?,?,?)').bind(id, '系統', 'sys', `🚪 ${me.name} 離開了小隊。`, Date.now()).run();
  return { ok: true };
}

async function getTeam(db, id, since) {
  const t = await teamOf(db, id);
  const members = (await db.prepare('SELECT student,name,volunteer FROM members WHERE team_id=? ORDER BY joined').bind(id).all()).results;
  const msgs = (await db.prepare('SELECT id,student,name,kind,mtype,lens,text,created FROM messages WHERE team_id=? AND id>? ORDER BY id LIMIT 200').bind(id, since).all()).results;
  const post = await db.prepare('SELECT id,author,text,created FROM posts WHERE team_id=?').bind(id).first();
  return { team: { id: t.id, class: t.class, club: t.club, name: t.name, captain: t.captain, status: t.status }, members, msgs, post: post || null, min: TEAM_MIN, max: TEAM_MAX };
}

async function postMsg(db, id, b, chief) {
  const t = await teamOf(db, id), text = clean(b.text, 1000);
  if (!text) fail('訊息不能是空的');
  const now = Date.now();
  if (chief) {
    await memberOf(db, id, clean(b.student, 40));
    const r = await db.prepare('INSERT INTO messages (team_id,student,name,kind,text,created) VALUES (?,NULL,?,?,?,?)').bind(id, clean(b.chief, 14) || '所長', 'chief', text, now).run();
    return { id: r.meta.last_row_id };
  }
  const me = await memberOf(db, id, clean(b.student, 40));
  const mtype = ['confuse', 'opinion', 'consensus'].includes(b.mtype) ? b.mtype : null, lens = clean(b.lens, 10) || null;
  const r = await db.prepare('INSERT INTO messages (team_id,student,name,kind,mtype,lens,text,created) VALUES (?,?,?,?,?,?,?,?)').bind(id, me.student, me.name, 'me', mtype, lens, text, now).run();
  return { id: r.meta.last_row_id };
}

async function volunteer(db, id, b) {
  const t = await teamOf(db, id); await memberOf(db, id, clean(b.student, 40));
  if (t.captain) fail('隊長已經選出了', 409);
  await db.prepare('UPDATE members SET volunteer=? WHERE team_id=? AND student=?').bind(b.on ? 1 : 0, id, clean(b.student, 40)).run();
  return { ok: true };
}

async function pickCaptain(db, id, b) {
  const t = await teamOf(db, id); await memberOf(db, id, clean(b.student, 40));
  if (t.captain) fail('隊長已經選出了', 409);
  const ms = (await db.prepare('SELECT student,name,volunteer FROM members WHERE team_id=?').bind(id).all()).results;
  if (ms.length < TEAM_MIN) fail(`至少要 ${TEAM_MIN} 位隊員才能選隊長`, 409);
  let vols = ms.filter(m => m.volunteer);
  const noVol = !vols.length;           // 沒人自薦：從全體隊員中選
  if (noVol) vols = ms;
  const counts = (await db.prepare("SELECT student, COUNT(*) c FROM messages WHERE team_id=? AND kind='me' GROUP BY student").bind(id).all()).results;
  const score = s => (counts.find(c => c.student === s) || { c: 0 }).c;
  const best = Math.max(...vols.map(v => score(v.student)));
  const pool = vols.filter(v => score(v.student) === best);
  const win = pool[Math.floor(Math.random() * pool.length)];
  const chief = clean(b.chief, 14) || '所長';
  const names = vols.map(v => `「${v.name}」`).join('、');
  const reason = noVol
    ? `這次沒有人舉手自薦，所以我從全體隊員裡挑選。我看了大家的討論參與（「${win.name}」已發言 ${best} 次）${pool.length > 1 ? '，幾位不相上下，最後抽籤決定' : ''}。當隊長也是一個學習的機會，加油！`
    : vols.length === 1
    ? `只有「${win.name}」舉手自薦，而且願意站出來承擔責任，非常勇敢！`
    : `舉手自薦的有 ${names}，我看了大家的討論參與（「${win.name}」已發言 ${best} 次）${pool.length > 1 ? '，幾位不相上下，最後抽籤決定' : ''}。`;
  const text = `🎉 我決定了！本小隊的隊長是「${win.name}」！\n\n${reason}\n\n隊長的任務：等大家討論得差不多後，把小隊的結論整理好，發表給全島的同學看。其他隊員請繼續把想法說出來，幫隊長補充喔！`;
  const now = Date.now();
  await db.batch([
    db.prepare("UPDATE teams SET captain=?, status='captain' WHERE id=?").bind(win.student, id),
    db.prepare('INSERT INTO messages (team_id,student,name,kind,text,created) VALUES (?,NULL,?,?,?,?)').bind(id, chief, 'chief', text, now)
  ]);
  return { captain: win.student, name: win.name };
}

async function publish(db, id, b) {
  const t = await teamOf(db, id), student = clean(b.student, 40), me = await memberOf(db, id, student);
  if (t.captain !== student) fail('只有小隊長可以發表', 403);
  const text = clean(b.text, 1500);
  if (text.length < 10) fail('請把討論結果寫完整一點（至少 10 個字）');
  const now = Date.now();
  await db.batch([
    db.prepare('INSERT INTO posts (class,club,team_id,team_name,author,text,created) VALUES (?,?,?,?,?,?,?) ON CONFLICT(team_id) DO UPDATE SET text=excluded.text, created=excluded.created').bind(t.class, t.club, id, t.name, me.name, text, now),
    db.prepare("UPDATE teams SET status='published' WHERE id=?").bind(id),
    db.prepare('INSERT INTO messages (team_id,student,name,kind,text,created) VALUES (?,NULL,?,?,?,?)').bind(id, '系統', 'sys', `📢 隊長 ${me.name} 已把小隊的討論結果發表到全島發表牆！`, now)
  ]);
  return { ok: true };
}

async function listPosts(db, cls, club) {
  if (!cls) fail('缺少班級代碼');
  const sql = 'SELECT id,club,team_name,author,text,created FROM posts WHERE class=?' + (club ? ' AND club=?' : '') + ' ORDER BY created DESC LIMIT 100';
  const st = db.prepare(sql);
  return { posts: (await (club ? st.bind(cls, club) : st.bind(cls)).all()).results };
}

/* ───────── 老師後台 ───────── */
async function validClub(db, cls, club) {
  if (CLUBS.includes(club)) return true;
  if (!/^x[a-z0-9]{4,12}$/.test(club || '')) return false;
  return !!(await db.prepare('SELECT 1 FROM topics WHERE id=? AND class=?').bind(club, cls).first());
}
async function sha(text) { const d = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text)); return [...new Uint8Array(d)].map(x => x.toString(16).padStart(2, '0')).join(''); }
async function teacherLogin(db, b, cls) {
  const pass = String(b.pass || '');
  if (!cls) fail('請輸入班級代碼');
  if (pass.length < 4 || pass.length > 60) fail('密碼至少 4 個字元');
  const t = await db.prepare('SELECT * FROM teachers WHERE class=?').bind(cls).first();
  let created = false;
  if (!t) {
    if (!b.create) fail('這個班級代碼還沒有老師帳號。若要建立，請勾選「我是第一次使用，建立這個班級」。', 404, { needCreate: true });
    const salt = uid() + uid();
    await db.prepare('INSERT INTO teachers (class,salt,hash,created) VALUES (?,?,?,?)').bind(cls, salt, await sha(salt + pass), Date.now()).run();
    created = true;
  } else if ((await sha(t.salt + pass)) !== t.hash) fail('密碼不正確', 403);
  const token = uid() + uid() + uid() + uid();
  await db.batch([db.prepare('DELETE FROM tokens WHERE exp<?').bind(Date.now()), db.prepare('INSERT INTO tokens (token,class,exp) VALUES (?,?,?)').bind(token, cls, Date.now() + 12 * 3600 * 1000)]);
  return { token, class: cls, created };
}
async function needTeacher(db, b, cls) {
  const ok = cls && b.token && await db.prepare('SELECT 1 FROM tokens WHERE token=? AND class=? AND exp>?').bind(String(b.token), cls, Date.now()).first();
  if (!ok) fail('老師登入已過期，請重新登入', 401);
}
async function listTopics(db, cls) {
  if (!cls) fail('缺少班級代碼');
  const rows = (await db.prepare('SELECT id,data FROM topics WHERE class=? ORDER BY ord, updated').bind(cls).all()).results;
  return { topics: rows.map(r => { try { return { ...JSON.parse(r.data), id: r.id }; } catch (e) { return null; } }).filter(Boolean) };
}
const str = (v, n) => clean(v, n);
const strs = (a, n, m) => (Array.isArray(a) ? a : []).map(x => str(x, m)).filter(Boolean).slice(0, n);
function cleanTopic(t) {
  if (!t || typeof t !== 'object') fail('資料格式錯誤');
  const o = {
    name: str(t.name, 12), topic: str(t.topic, 40), question: str(t.question, 160), core: str(t.core, 160), icon: str(t.icon, 4) || '📌', color: /^#[0-9a-fA-F]{6}$/.test(t.color) ? t.color : '#7d5ba6',
    mascot: CLUBS.includes(t.mascot) ? t.mascot : 'c1',
    chief: { name: str(t.chief && t.chief.name, 10), title: str(t.chief && t.chief.title, 20), welcome: str(t.chief && t.chief.welcome, 300) },
    scenes: (Array.isArray(t.scenes) ? t.scenes : []).slice(0, 12).map(x => ({ year: str(x && x.year, 20), icon: str(x && x.icon, 4) || '📖', title: str(x && x.title, 40), text: str(x && x.text, 400) })).filter(x => x.title && x.text),
    views: (Array.isArray(t.views) ? t.views : []).slice(0, 3).map(v => ({ tag: str(v && v.tag, 10), points: strs(v && v.points, 5, 120) })).filter(v => v.tag && v.points.length),
    tasks: strs(t.tasks, 15, 160), hints: strs(t.hints, 8, 160), follow: strs(t.follow, 8, 160),
    keywords: (Array.isArray(t.keywords) ? t.keywords : []).slice(0, 10).map(k => ({ k: strs(k && k.k, 6, 10), r: str(k && k.r, 160) })).filter(k => k.k.length && k.r),
    note: str(t.note, 300)
  };
  if (!o.name || !o.topic || !o.question || !o.chief.name) fail('請至少填寫：會所名稱、議題標題、核心問題、所長名字');
  if (o.scenes.length < 1) fail('請至少寫一則「議題由來」');
  if (o.tasks.length < 1) fail('請至少寫一項小隊任務');
  if (!o.core) o.core = o.question;
  if (!o.chief.title) o.chief.title = o.name + '所長';
  return o;
}
async function saveTopic(db, b, cls) {
  await needTeacher(db, b, cls);
  const data = cleanTopic(b.topic), now = Date.now();
  let id = String((b.topic && b.topic.id) || '');
  if (id) {
    if (!/^x[a-z0-9]{4,12}$/.test(id) || !(await db.prepare('SELECT 1 FROM topics WHERE id=? AND class=?').bind(id, cls).first())) fail('找不到這個議題', 404);
    await db.prepare('UPDATE topics SET data=?, updated=? WHERE id=? AND class=?').bind(JSON.stringify(data), now, id, cls).run();
  } else {
    const n = (await db.prepare('SELECT COUNT(*) c FROM topics WHERE class=?').bind(cls).first()).c;
    if (n >= 30) fail('每個班級最多 30 個自訂議題');
    id = 'x' + uid().slice(0, 7);
    await db.prepare('INSERT INTO topics (id,class,data,ord,updated) VALUES (?,?,?,?,?)').bind(id, cls, JSON.stringify(data), n, now).run();
  }
  return { id };
}
async function deleteTopic(db, b, cls) {
  await needTeacher(db, b, cls);
  const id = String(b.id || '');
  const teams = (await db.prepare('SELECT id FROM teams WHERE class=? AND club=?').bind(cls, id).all()).results;
  const stmts = [db.prepare('DELETE FROM topics WHERE id=? AND class=?').bind(id, cls), db.prepare('DELETE FROM posts WHERE class=? AND club=?').bind(cls, id), db.prepare('DELETE FROM teams WHERE class=? AND club=?').bind(cls, id)];
  teams.forEach(t => { stmts.push(db.prepare('DELETE FROM messages WHERE team_id=?').bind(t.id), db.prepare('DELETE FROM members WHERE team_id=?').bind(t.id)); });
  await db.batch(stmts);
  return { ok: true };
}
async function deletePost(db, b, cls) {
  await needTeacher(db, b, cls);
  await db.prepare('DELETE FROM posts WHERE id=? AND class=?').bind(parseInt(b.id, 10) || 0, cls).run();
  return { ok: true };
}

/* ───────── 所長 AI 回話（Google Gemini 免費額度） ─────────
   金鑰放在 Cloudflare 的 Secret：GEMINI_API_KEY（不會出現在網頁原始碼）
   可選變數 GEMINI_MODEL（預設 gemini-2.5-flash）。失敗時前端會自動改用內建的規則回話。 */
const RL = new Map();   // 每個 IP 每分鐘最多 6 次，避免額度被灌爆
function rateOk(ip) {
  const now = Date.now(), w = (RL.get(ip) || []).filter(t => now - t < 60000);
  if (w.length >= 6) { RL.set(ip, w); return false; }
  w.push(now); RL.set(ip, w);
  if (RL.size > 5000) RL.clear();
  return true;
}
async function aiChief(env, req, b) {
  if (!env || !env.GEMINI_API_KEY) fail('AI 尚未設定', 503);
  if (!ALLOW.includes(req.headers.get('Origin'))) fail('不允許的來源', 403);
  if (!rateOk(req.headers.get('CF-Connecting-IP') || 'x')) fail('所長想太多了，休息一下下', 429);
  const c = b.club || {}, text = clean(b.text, 600);
  if (text.length < 2) fail('訊息太短');
  const TYPES = { confuse: '困惑', opinion: '意見', consensus: '小組共識' };
  const views = (Array.isArray(c.views) ? c.views : []).slice(0, 3).map(v => '・' + clean(v && v.tag, 12) + '：' + (Array.isArray(v && v.points) ? v.points.slice(0, 3).map(x => clean(x, 80)).join('；') : '')).join('\n');
  const hist = (Array.isArray(b.history) ? b.history : []).slice(-6).map(m => (m && m.who === 'chief' ? '所長' : '學生') + '：' + clean(m && m.text, 200)).join('\n');
  const sys = `你是台灣高中「幸福哲學」課程互動網站裡的「${clean(c.chief, 10) || '所長'}」（${clean(c.title, 20)}），負責主持「${clean(c.name, 14)}」會所的討論。
議題：${clean(c.topic, 40)}
核心問題：${clean(c.question, 160)}
${views ? '可以參考的不同立場：\n' + views : ''}

你的角色是蘇格拉底式的引導者：
1. 先用一句話複述學生的想法，讓他知道被聽見，不評判對錯。
2. 接著用「⚔️ 」開頭，提出一個具體的挑戰：找出他的假設、反例、矛盾、缺少的理由，或請他換位思考。只問，不給答案。
3. 最後用「🧭 往下想：」開頭，給一個能讓小組繼續討論的問題。
規則：一律使用繁體中文與台灣用語；語氣溫暖、像有智慧的長輩；全部不超過 150 字；不要說教、不要給標準答案；不要使用 Markdown 粗體或標題；若學生內容與議題無關或不恰當，溫和地把話題帶回議題。`;
  const user = `${hist ? '先前的對話：\n' + hist + '\n\n' : ''}學生這次的發言（類型：${TYPES[b.type] || '意見'}${b.lens ? '，用「' + clean(b.lens, 10) + '」的視角' : ''}）：\n${text}`;
  const model = clean(env.GEMINI_MODEL, 40) || 'gemini-2.5-flash';
  const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-goog-api-key': env.GEMINI_API_KEY },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: sys }] },
      contents: [{ role: 'user', parts: [{ text: user }] }],
      generationConfig: { temperature: 0.8, maxOutputTokens: 600, thinkingConfig: { thinkingBudget: 0 } }
    })
  });
  if (!r.ok) { console.error('gemini', r.status, (await r.text()).slice(0, 300)); fail('AI 暫時無法回應', 502); }
  const j = await r.json();
  const out = ((((j.candidates || [])[0] || {}).content || {}).parts || []).map(p => p.text || '').join('').trim();
  if (!out) fail('AI 沒有回應', 502);
  return { text: out.replace(/\*\*/g, '').slice(0, 800) };
}

/* 老師後台：全班組隊情形與各隊對話 */
async function teacherTeams(db, b, cls) {
  await needTeacher(db, b, cls);
  const ts = (await db.prepare('SELECT id,club,name,captain,status,created FROM teams WHERE class=? ORDER BY club, created').bind(cls).all()).results;
  const ms = (await db.prepare('SELECT m.team_id,m.student,m.name,m.volunteer FROM members m JOIN teams t ON t.id=m.team_id WHERE t.class=? ORDER BY m.joined').bind(cls).all()).results;
  const cnt = (await db.prepare("SELECT g.team_id, g.kind, COUNT(*) c, MAX(g.created) last FROM messages g JOIN teams t ON t.id=g.team_id WHERE t.class=? GROUP BY g.team_id, g.kind").bind(cls).all()).results;
  const posts = (await db.prepare('SELECT team_id FROM posts WHERE class=?').bind(cls).all()).results.map(p => p.team_id);
  return { teams: ts.map(t => {
    const mem = ms.filter(m => m.team_id === t.id), c = cnt.filter(x => x.team_id === t.id), k = n => (c.find(x => x.kind === n) || { c: 0 }).c;
    return { id: t.id, club: t.club, name: t.name, status: t.status, created: t.created,
      captain: (mem.find(m => m.student === t.captain) || {}).name || '', members: mem.map(m => m.name),
      student: k('me'), chief: k('chief'), last: Math.max(0, ...c.map(x => x.last || 0)), posted: posts.includes(t.id) };
  }), min: TEAM_MIN, max: TEAM_MAX, perClub: TEAMS_PER_CLUB };
}
async function teacherTeam(db, b, cls) {
  await needTeacher(db, b, cls);
  const t = await teamOf(db, clean(b.id, 12));
  if (t.class !== cls) fail('找不到這個小隊', 404);
  const msgs = (await db.prepare('SELECT id,name,kind,mtype,lens,text,created FROM messages WHERE team_id=? ORDER BY id LIMIT 2000').bind(t.id).all()).results;
  const post = await db.prepare('SELECT author,text,created FROM posts WHERE team_id=?').bind(t.id).first();
  return { msgs, post: post || null };
}

/* ---------- 國民帳號：手機號碼 + 自訂密碼 ---------- */
const FAILS = new Map();
const phoneOf = v => String(v == null ? '' : v).replace(/[\s\-()+]/g, '');
function needPhone(v) { const p = phoneOf(v); if (!/^\d{8,15}$/.test(p)) fail('請輸入正確的手機號碼（只要數字，例如 0912345678）'); return p; }
function needPass(v) { const p = String(v == null ? '' : v); if (!p.length) fail('請輸入密碼'); if (p.length > 60) fail('密碼太長了（最多 60 個字）'); return p; }
async function pwHash(salt, pass) {
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(pass), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: new TextEncoder().encode(salt), iterations: 20000 }, key, 256);
  return [...new Uint8Array(bits)].map(x => x.toString(16).padStart(2, '0')).join('');
}
function cleanProfile(p) {
  if (!p || typeof p !== 'object' || Array.isArray(p)) fail('角色資料格式錯誤');
  if (!/^p[a-z0-9]{6,40}$/.test(String(p.id || ''))) fail('角色資料格式錯誤');
  if (!clean(p.name, 14)) fail('角色缺少名字');
  const text = JSON.stringify(p);
  if (text.length > 1800000) fail('資料太大存不下（多半是簡報裡的圖片太多），請先刪掉幾張圖片', 413);
  return { text, cls: clean(p.classCode, 20).toUpperCase(), name: clean(p.name, 14), t: Number(p._t) || Date.now() };
}
async function newStudentToken(db, phone) {
  const token = uid() + uid() + uid() + uid(), now = Date.now();
  await db.batch([db.prepare('DELETE FROM stokens WHERE exp<?').bind(now), db.prepare('INSERT INTO stokens (token,phone,exp) VALUES (?,?,?)').bind(token, phone, now + 180 * 86400000)]);
  return token;
}
async function needStudent(db, b) {
  const phone = phoneOf(b.phone);
  const ok = phone && b.token && await db.prepare('SELECT 1 FROM stokens WHERE token=? AND phone=? AND exp>?').bind(String(b.token), phone, Date.now()).first();
  if (!ok) fail('登入已過期，請重新登入', 401);
  return phone;
}
async function acctRegister(db, b) {
  const phone = needPhone(b.phone), pass = needPass(b.pass), pr = cleanProfile(b.profile);
  if (await db.prepare('SELECT 1 FROM accounts WHERE phone=?').bind(phone).first()) fail('這個手機號碼已經註冊過了，請直接用它登入', 409);
  const salt = uid() + uid(), now = Date.now();
  await db.prepare('INSERT INTO accounts (phone,salt,hash,class,name,profile,updated,created) VALUES (?,?,?,?,?,?,?,?)').bind(phone, salt, await pwHash(salt, pass), pr.cls, pr.name, pr.text, pr.t, now).run();
  return { phone, token: await newStudentToken(db, phone) };
}
async function acctLogin(db, b) {
  const phone = needPhone(b.phone), pass = needPass(b.pass), now = Date.now();
  const f = FAILS.get(phone);
  if (f && f.until > now && f.n >= 8) fail('密碼錯太多次了，請 10 分鐘後再試，或請老師幫你重設密碼', 429);
  const a = await db.prepare('SELECT * FROM accounts WHERE phone=?').bind(phone).first();
  if (!a) fail('找不到這個手機號碼。第一次來的話，請按「建立我的國民身分」', 404);
  if ((await pwHash(a.salt, pass)) !== a.hash) {
    const g = f && f.until > now ? f : { n: 0, until: now + 600000 }; g.n++; FAILS.set(phone, g);
    fail('密碼不正確', 403);
  }
  FAILS.delete(phone);
  return { phone, token: await newStudentToken(db, phone), profile: JSON.parse(a.profile) };
}
async function acctSave(db, b) {
  const phone = await needStudent(db, b), pr = cleanProfile(b.profile);
  const a = await db.prepare('SELECT profile FROM accounts WHERE phone=?').bind(phone).first();
  if (!a) fail('找不到帳號', 404);
  if (JSON.parse(a.profile).id !== b.profile.id) fail('角色不符，請重新登入', 409);
  await db.prepare('UPDATE accounts SET profile=?,class=?,name=?,updated=? WHERE phone=?').bind(pr.text, pr.cls, pr.name, pr.t, phone).run();
  return { ok: true };
}
async function acctPassword(db, b) {
  const phone = await needStudent(db, b), pass = needPass(b.pass);
  const a = await db.prepare('SELECT salt,hash FROM accounts WHERE phone=?').bind(phone).first();
  if (!a || (await pwHash(a.salt, String(b.old || ''))) !== a.hash) fail('舊密碼不正確', 403);
  const salt = uid() + uid();
  await db.batch([db.prepare('UPDATE accounts SET salt=?,hash=? WHERE phone=?').bind(salt, await pwHash(salt, pass), phone), db.prepare('DELETE FROM stokens WHERE phone=?').bind(phone)]);
  return { token: await newStudentToken(db, phone) };
}
async function teacherStudents(db, b, cls) {
  await needTeacher(db, b, cls);
  const rows = (await db.prepare('SELECT phone,name,profile,updated FROM accounts WHERE class=? ORDER BY name').bind(cls).all()).results;
  return { students: rows.map(r => { let p = {}; try { p = JSON.parse(r.profile); } catch (e) {} return { phone: r.phone, name: r.name, gold: p.gold || 0, done: Object.values(p.clubs || {}).filter(x => x && x.done).length, updated: r.updated }; }) };
}
async function teacherResetPw(db, b, cls) {
  await needTeacher(db, b, cls);
  const phone = needPhone(b.phone), pass = needPass(b.pass);
  const a = await db.prepare('SELECT class FROM accounts WHERE phone=?').bind(phone).first();
  if (!a || a.class !== cls) fail('這個班級裡找不到這個手機號碼', 404);
  const salt = uid() + uid();
  await db.batch([db.prepare('UPDATE accounts SET salt=?,hash=? WHERE phone=?').bind(salt, await pwHash(salt, pass), phone), db.prepare('DELETE FROM stokens WHERE phone=?').bind(phone)]);
  FAILS.delete(phone);
  return { ok: true };
}
