/* 幸福哲學國 ─ 小隊協作後端（Cloudflare Worker + Durable Object SQLite）
   功能：小隊成立/加入、小隊共同聊天、隊員自薦與所長選隊長、隊長發表、全島發表牆 */
import { DurableObject } from 'cloudflare:workers';
const ALLOW = ['https://lovinnana.github.io', 'http://localhost:8765', 'http://127.0.0.1:8765'];
const CLUBS = ['c1', 'c2', 'c3', 'c4', 'c5', 'c6'];
const TEAM_MIN = 3, TEAM_MAX = 4;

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
      return send(await route(req, this.db));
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

async function route(req, db) {
  const url = new URL(req.url), path = url.pathname.replace(/\/+$/, ''), q = url.searchParams, M = req.method;
  let b = {};
  if (M === 'POST') { try { b = await req.json(); } catch (e) { fail('資料格式錯誤'); } }
  const cls = v => clean(v, 30).toUpperCase();

  if (path === '/api/health') return { ok: true };
  if (path === '/api/teams' && M === 'GET') return listTeams(db, cls(q.get('class')), clean(q.get('club'), 4));
  if (path === '/api/posts' && M === 'GET') return listPosts(db, cls(q.get('class')), clean(q.get('club'), 4));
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
  if (!cls || !CLUBS.includes(club)) fail('缺少班級代碼或會所');
  const ts = (await db.prepare('SELECT id,name,captain,status FROM teams WHERE class=? AND club=? ORDER BY created').bind(cls, club).all()).results;
  const ms = (await db.prepare('SELECT m.team_id,m.name FROM members m JOIN teams t ON t.id=m.team_id WHERE t.class=? AND t.club=? ORDER BY m.joined').bind(cls, club).all()).results;
  return { teams: ts.map(t => ({ ...t, members: ms.filter(x => x.team_id === t.id).map(x => x.name) })), max: TEAM_MAX };
}

async function createTeam(db, b, cls) {
  const club = clean(b.club, 4), name = clean(b.name, 14), { student, sname } = needIdent(b);
  if (!cls || !CLUBS.includes(club) || !name) fail('請填寫班級代碼與小隊名稱');
  const ex = await inClubTeam(db, cls, club, student);
  if (ex) fail('你已經在這個會所的小隊裡了', 409, { teamId: ex.id });
  if (await db.prepare('SELECT 1 FROM teams WHERE class=? AND club=? AND name=?').bind(cls, club, name).first()) fail('這個隊名已被使用，換一個吧', 409);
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
  if (t.captain) fail('這個小隊已選出隊長、鎖定了，不能再加入', 409);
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
  if (t.captain) fail('已選出隊長，小隊鎖定，不能退出', 409);
  await db.prepare('DELETE FROM members WHERE team_id=? AND student=?').bind(id, student).run();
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
  const vols = ms.filter(m => m.volunteer);
  if (!vols.length) fail('還沒有人自薦！請想當隊長的隊員先按「我想當隊長」', 409);
  const counts = (await db.prepare("SELECT student, COUNT(*) c FROM messages WHERE team_id=? AND kind='me' GROUP BY student").bind(id).all()).results;
  const score = s => (counts.find(c => c.student === s) || { c: 0 }).c;
  const best = Math.max(...vols.map(v => score(v.student)));
  const pool = vols.filter(v => score(v.student) === best);
  const win = pool[Math.floor(Math.random() * pool.length)];
  const chief = clean(b.chief, 14) || '所長';
  const names = vols.map(v => `「${v.name}」`).join('、');
  const reason = vols.length === 1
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
  const sql = 'SELECT id,club,team_name,author,text,created FROM posts WHERE class=?' + (CLUBS.includes(club) ? ' AND club=?' : '') + ' ORDER BY created DESC LIMIT 100';
  const st = db.prepare(sql);
  return { posts: (await (CLUBS.includes(club) ? st.bind(cls, club) : st.bind(cls)).all()).results };
}
