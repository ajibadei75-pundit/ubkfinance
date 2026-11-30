import crypto from "node:crypto";

const DEFAULT = { cl: { "Nursery 1": 25000, "Nursery 2": 25000, "Primary 1": 35000, "Primary 2": 35000, "Primary 3": 40000 }, st: [], ex: [], seq: 0 };
const ROLES = ["admin", "bursar", "viewer"];
const hash = (p, salt) => crypto.scryptSync(p, salt, 32).toString("hex");
const same = (a, b) => a.length === b.length && crypto.timingSafeEqual(Buffer.from(a), Buffer.from(b));
const mkUser = (n, e, p, r, sc) => { const salt = crypto.randomBytes(16).toString("hex"); return { n, e: e.toLowerCase(), r, sc, salt, h: hash(p, salt) }; };
const pub = (u) => ({ n: u.n, e: u.e, r: u.r, sc: u.sc });
const slug = (s) => String(s || "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 32);
const stateKey = (sc) => (sc === "umar" ? "state" : "state:" + sc);

export async function handle({ method: m, path, search, auth, body, db }) {
  const R = (status, b) => ({ status, body: b });
  if (!db) return R(500, { error: "Database not connected. Add the UBK_DB_SECRET setting in your hosting project, then redeploy." });
  const SECRET = process.env.AUTH_SECRET || crypto.createHash("sha256").update("ubk|" + (db.seed || "")).digest("hex");
  const sign = (t) => crypto.createHmac("sha256", SECRET).update(t).digest("hex");
  const token = (u) => { const b = Buffer.from(JSON.stringify({ e: u.e, r: u.r, n: u.n, sc: u.sc, x: Date.now() + 12 * 36e5 })).toString("base64url"); return b + "." + sign(b); };
  const who = () => {
    const [b, s] = (auth || "").slice(7).split(".");
    if (!b || !s || !same(sign(b), s)) return null;
    try { const o = JSON.parse(Buffer.from(b, "base64url")); return o.x > Date.now() ? o : null; } catch { return null; }
  };
  try {
    if (path === "/api/health") { await db.get("users"); return R(200, { ok: true, database: "reachable" }); }

    let users = (await db.get("users")) || [];
    if (!users.length) {
      if (!process.env.ADMIN_PASSWORD) return R(500, { error: "No administrator account exists. Contact the system administrator." });
      users = [mkUser("School Admin", process.env.ADMIN_EMAIL || "admin@umarschool.edu", process.env.ADMIN_PASSWORD, "admin", "umar")];
      await db.set("users", users);
    }
    users = users.map((u) => ({ ...u, sc: u.sc || "umar" }));
    let schools = (await db.get("schools")) || null;
    if (!schools) {
      schools = [{ id: "umar", name: "Umar Bn L Khattob Nursery & Primary School", created: "2026-01-01T00:00:00.000Z" }];
      await db.set("schools", schools);
    }

    if (path === "/api/login" && m === "POST") {
      const e = String(body.e || "").toLowerCase(), key = "lock-" + crypto.createHash("sha1").update(e).digest("hex");
      const lk = (await db.get(key)) || { n: 0, t: 0 }, fresh = Date.now() - lk.t < 9e5;
      if (lk.n >= 5 && fresh) return R(429, { error: "Too many attempts" });
      const u = users.find((x) => x.e === e);
      if (!u || !same(hash(String(body.p || ""), u.salt), u.h)) {
        await db.set(key, { n: (fresh ? lk.n : 0) + 1, t: Date.now() });
        return R(401, { error: "Invalid credentials" });
      }
      const sch = schools.find((s) => s.id === u.sc);
      if (u.r !== "super" && (!sch || sch.active === false)) return R(403, { error: "This school is paused or not found. Contact the platform owner." });
      if (lk.n) await db.del(key);
      return R(200, { token: token(u), user: pub(u) });
    }

    const me = who();
    if (!me) return R(401, { error: "Unauthorized" });
    const isSuper = me.r === "super";
    const sc = isSuper ? String(search.get("school") || "") : me.sc;
    const canAdmin = me.r === "admin" || isSuper;

    if (path === "/api/schools" && m === "GET") {
      if (!isSuper) return R(403, { error: "Super administrator only" });
      return R(200, schools.map((s) => ({ ...s, users: users.filter((u) => u.sc === s.id).length })));
    }
    if (path === "/api/schools" && m === "POST") {
      if (!isSuper) return R(403, { error: "Super administrator only" });
      const name = String(body.name || "").trim().slice(0, 80);
      const id = slug(body.id || name);
      const a = body.admin || {};
      const e = String(a.e || "").trim().toLowerCase();
      if (name.length < 3) return R(400, { error: "Enter the school name" });
      if (!id || id === "umar") return R(400, { error: "Choose a different short ID for this school" });
      if (schools.some((s) => s.id === id)) return R(409, { error: "A school with this short ID already exists" });
      if (!a.n || !e || String(a.p || "").length < 8) return R(400, { error: "Admin name, email and a password of 8+ characters are required" });
      if (users.some((u) => u.e === e)) return R(409, { error: "That admin email is already in use" });
      schools.push({ id, name, created: new Date().toISOString() });
      users.push(mkUser(String(a.n).slice(0, 80), e, String(a.p), "admin", id));
      await db.set("schools", schools);
      await db.set("users", users);
      return R(200, { id, name });
    }

    if (path === "/api/schools/status" && m === "POST") {
      if (!isSuper) return R(403, { error: "Platform owner only" });
      const sch = schools.find((s) => s.id === String(body.id || ""));
      if (!sch) return R(404, { error: "School not found" });
      sch.active = !!body.active;
      await db.set("schools", schools);
      return R(200, { id: sch.id, active: sch.active });
    }
    if (path === "/api/state" && (m === "GET" || m === "PUT")) {
      if (isSuper) return R(403, { error: "The platform owner cannot view or change a school's finance data" });
      if (!schools.some((s) => s.id === sc)) return R(isSuper ? 400 : 404, { error: isSuper ? "Choose a school first" : "School not found" });
      if (!isSuper && schools.find((s) => s.id === sc)?.active === false) return R(403, { error: "This school is paused by the platform owner." });
      const K = stateKey(sc);
      if (m === "GET") return R(200, (await db.get(K)) || { v: 0, data: DEFAULT });
      if (me.r === "viewer") return R(403, { error: "Read-only" });
      const cur = (await db.get(K)) || { v: 0, data: DEFAULT };
      if (body.v !== cur.v) return R(409, cur);
      const d = body.data || {};
      if (!Array.isArray(d.st) || !Array.isArray(d.ex) || !d.cl) return R(400, { error: "Bad data" });
      if (d.brand && JSON.stringify(d.brand).length > 400000) return R(400, { error: "School details are too large (logo too big)" });
      const next = { v: cur.v + 1, data: { cl: d.cl, st: d.st, ex: d.ex, seq: d.seq || 0, session: d.session, cur: d.cur, brand: d.brand } };
      await db.set(K, next);
      return R(200, { v: next.v });
    }

    if (path === "/api/password" && m === "POST") {
      const u = users.find((x) => x.e === me.e);
      if (!u || String(body.n || "").length < 8 || !same(hash(String(body.o || ""), u.salt), u.h)) return R(400, { error: "Rejected" });
      u.salt = crypto.randomBytes(16).toString("hex"); u.h = hash(body.n, u.salt);
      await db.set("users", users);
      return R(200, { ok: 1 });
    }

    if (path === "/api/users/reset" && m === "POST") {
      if (!canAdmin) return R(403, { error: "Forbidden" });
      const e = String(body.e || "").toLowerCase();
      const u = users.find((x) => x.e === e && x.sc === sc);
      if (!u) return R(404, { error: "Login not found in this school" });
      if (u.e === me.e) return R(400, { error: "Use Change my password for your own login" });
      if (String(body.p || "").length < 8) return R(400, { error: "New password must be at least 8 characters" });
      u.salt = crypto.randomBytes(16).toString("hex"); u.h = hash(String(body.p), u.salt);
      await db.set("users", users);
      return R(200, { ok: 1 });
    }
    if (path === "/api/users" && !canAdmin) return R(403, { error: "Forbidden" });
    if (path === "/api/users" && m === "GET") {
      const mine = users.filter((u) => u.sc === sc);
      return R(200, search.get("full") === "1" ? mine : mine.map(pub));
    }
    if (path === "/api/users" && m === "POST") {
      const e = String(body.e || "").toLowerCase();
      if (!body.n || !e || String(body.p || "").length < 8 || !ROLES.includes(body.r)) return R(400, { error: "Invalid details" });
      if (users.some((x) => x.e === e)) return R(409, { error: "Email already exists" });
      users.push(mkUser(body.n, e, body.p, body.r, sc));
      await db.set("users", users);
      return R(200, { ok: 1 });
    }
    if (path === "/api/users" && m === "DELETE") {
      const e = (search.get("e") || "").toLowerCase();
      if (e === me.e) return R(400, { error: "Cannot remove yourself" });
      const target = users.find((x) => x.e === e && x.sc === sc);
      if (!target) return R(404, { error: "Login not found in this school" });
      const next = users.filter((x) => !(x.e === e && x.sc === sc));
      if (target.r === "admin" && !next.some((u) => u.sc === sc && u.r === "admin")) return R(400, { error: "A school must keep at least one administrator" });
      await db.set("users", next);
      return R(200, { ok: 1 });
    }
    if (path === "/api/users/import" && m === "POST") {
      if (!canAdmin) return R(403, { error: "Forbidden" });
      const list = Array.isArray(body.users) ? body.users : [];
      let added = 0, updated = 0, skipped = 0;
      for (const x of list) {
        const e = String(x.e || "").toLowerCase();
        if (!e || !x.salt || !x.h || !ROLES.includes(x.r)) { skipped++; continue; }
        const rec = { n: String(x.n || e).slice(0, 80), e, r: x.r, sc, salt: String(x.salt), h: String(x.h) };
        const i = users.findIndex((u) => u.e === e);
        if (i >= 0 && users[i].sc !== sc) { skipped++; continue; }
        if (i >= 0) { users[i] = rec; updated++; } else { users.push(rec); added++; }
      }
      if (!users.some((u) => u.sc === sc && u.r === "admin")) return R(400, { error: "Backup would remove every administrator of this school. Import refused." });
      await db.set("users", users);
      return R(200, { added, updated, skipped });
    }
    return R(404, { error: "Not found" });
  } catch (err) {
    const msg = String(err.message || err);
    if (path === "/api/health") return R(503, { ok: false, database: "unreachable" });
    return R(503, { error: /fetch failed|timeout|aborted|ENOTFOUND|ECONNREFUSED|EAI_AGAIN/i.test(msg) ? "Cannot reach the database. In Supabase, check the project is not paused (Restore project), then try again." : "Server storage error: " + msg.slice(0, 120) });
  }
}
