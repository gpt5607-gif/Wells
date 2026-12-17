// WELLS API: routing, auth, bookings, admin. Errors are { error: { code, message } }.
import { query, tx } from './db.js';
import { hashPassword, checkPassword, sha, newToken, newCode } from './crypto.js';
import { mailReady, sendMail } from './mail.js';

class Fail extends Error { constructor(status, code, message) { super(message); this.status = status; this.code = code; } }
const fail = (status, code, message) => { throw new Fail(status, code, message); };

/* ---------------- input ---------------- */
const str = (v, max) => (typeof v === 'string' ? v.trim().slice(0, max) : '');
const email = (v) => {
  const e = str(v, 255).toLowerCase();
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(e)) fail(400, 'bad_email', 'Enter a valid email address.');
  return e;
};
const newPassword = (v) => {
  if (typeof v !== 'string' || v.length < 8 || v.length > 200 || !/[A-Za-z]/.test(v) || !/\d/.test(v)) fail(400, 'weak_password', 'Password needs 8+ characters with letters and numbers.');
  return v;
};
const isObj = (v) => !!v && typeof v === 'object' && !Array.isArray(v);
const uuid = (v) => (/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/.test(v) ? v : fail(404, 'not_found', 'Not found.'));

async function readBody(req) {
  if (req.method === 'GET') return {};
  // Browsers cannot send this type cross-site without a CORS preflight, which we never allow.
  if (!/^application\/json\b/.test(req.headers['content-type'] || '')) fail(415, 'json_only', 'Send JSON.');
  let body;
  try {
    if (req.body !== undefined) body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body; // parsed by Vercel
    else {
      const parts = []; let size = 0;
      for await (const c of req) { size += c.length; if (size > 50000) fail(413, 'too_large', 'Request too large.'); parts.push(c); }
      body = JSON.parse(Buffer.concat(parts).toString() || '{}');
    }
  } catch (e) { if (e instanceof Fail) throw e; fail(400, 'bad_json', 'Invalid request.'); }
  return isObj(body) ? body : fail(400, 'bad_json', 'Invalid request.');
}

/* ---------------- limits, sessions ---------------- */
const onVercel = () => !!process.env.VERCEL;
const ip = (req) => String((onVercel() && req.headers['x-real-ip']) || (req.socket && req.socket.remoteAddress) || 'unknown');

async function limit(key, max, minutes) {
  const [r] = await query(
    `insert into rate_limits (key, count, resets_at) values ($1, 1, now() + $2 * interval '1 minute')
     on conflict (key) do update set
       count = case when rate_limits.resets_at < now() then 1 else rate_limits.count + 1 end,
       resets_at = case when rate_limits.resets_at < now() then excluded.resets_at else rate_limits.resets_at end
     returning count`, [key, minutes]);
  if (r.count > max) fail(429, 'too_many', 'Too many tries. Please wait a few minutes.');
}

const KINDS = { app: { cookie: 'wells_session', secs: 30 * 86400 }, admin: { cookie: 'wells_admin', secs: 12 * 3600 } };
const cookie = (kind, value, maxAge) => `${KINDS[kind].cookie}=${value}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${maxAge}${onVercel() ? '; Secure' : ''}`;
const readCookie = (req, kind) => {
  const name = KINDS[kind].cookie + '=';
  const hit = String(req.headers.cookie || '').split(';').map((c) => c.trim()).find((c) => c.startsWith(name));
  return hit ? hit.slice(name.length) : '';
};
async function startSession(res, userId, kind, q = query) {
  const token = newToken(), { secs } = KINDS[kind];
  await q("insert into sessions (token_hash, user_id, kind, expires_at) values ($1, $2, $3, now() + $4 * interval '1 second')", [sha(token), userId, kind, secs]);
  res.setHeader('set-cookie', cookie(kind, token, secs));
}
async function endSession(req, res, kind) {
  const token = readCookie(req, kind);
  if (token) await query('delete from sessions where token_hash = $1 or expires_at < now()', [sha(token)]);
  res.setHeader('set-cookie', cookie(kind, '', 0));
}
async function sessionUser(req, kind) {
  const token = readCookie(req, kind);
  if (!token) return null;
  const [u] = await query(
    `select u.* from sessions s join users u on u.id = s.user_id
     where s.token_hash = $1 and s.kind = $2 and s.expires_at > now() and u.status = 'active'`, [sha(token), kind]);
  return u && (kind !== 'admin' || u.role === 'admin') ? u : null;
}
const need = async (req, kind) => (await sessionUser(req, kind)) || fail(401, 'login_required', 'Please log in.');

async function login(req, res, body, kind) {
  const e = kind === 'admin' ? str(body.id, 255).toLowerCase() : email(body.email), pw = typeof body.pw === 'string' ? body.pw.slice(0, 200) : '';
  await limit('login-ip:' + ip(req), 60, 15);
  await limit('login:' + kind + ':' + e + ':' + ip(req), 10, 15);
  const [found] = await query('select * from users where email = $1', [e]);
  const u = found && (kind !== 'admin' || found.role === 'admin') ? found : null;
  if (!(await checkPassword(pw, u && u.pw_hash))) fail(401, 'bad_login', kind === 'admin' ? 'ID or password is wrong.' : 'Email or password is wrong.');
  if (u.status !== 'active') fail(403, 'suspended', 'This account is suspended. Contact support.');
  await startSession(res, u.id, kind);
  return u;
}

/* ---------------- shapes sent to the browser ---------------- */
const publicProgram = (p) => ({ id: p.id, title: p.title, type: p.type, area: p.area, date: p.on_date, slots: p.slots, dur: p.dur, price: p.price, host: p.host, english: p.english, beginner: p.beginner, buddyDeal: p.buddy_deal, hidden: p.hidden, custom: p.custom });
const booking = (b) => ({ id: b.id, programId: b.program_id, programTitle: b.program_title, area: b.area, slot: b.slot, when: b.when_label, amount: b.amount, firstTrial: b.first_trial, buddy: b.buddy, method: b.method, status: b.status, createdAt: b.created_at });
async function me(u) {
  const rows = await query("select * from bookings where user_id = $1 and status in ('confirmed','attended') order by created_at", [u.id]);
  return { user: { id: u.id, email: u.email, name: u.name, uni: u.uni, nat: u.nat, prefs: u.prefs, profile: u.profile }, bookings: rows.map(booking) };
}

/* ---------------- email ---------------- */
const localDev = () => process.env.WELLS_LOCAL === '1' && !onVercel();
const showCodes = () => !mailReady() && (localDev() || process.env.DEMO_EMAIL_CODES === '1');
async function deliverCode(to, code) {
  if (!mailReady()) return { demoCode: code };
  await sendMail(to, 'Your WELLS code: ' + code, `Your WELLS verification code is ${code}.\n\nIt works for 10 minutes. If you did not sign up, ignore this email.`);
  return {};
}
const needMail = () => { if (!mailReady() && !showCodes()) fail(503, 'mail_off', 'Email is not set up yet. Please try again later.'); };
async function limitMail(req, to) { await limit('mail-ip:' + ip(req), 40, 60); await limit('mail:' + to, 5, 60); }

// Never built from the Host header: a forged one would put an attacker's address in the reset email.
const appUrl = () => (process.env.APP_URL || (process.env.VERCEL_PROJECT_PRODUCTION_URL ? 'https://' + process.env.VERCEL_PROJECT_PRODUCTION_URL : 'http://localhost:5173')).replace(/\/$/, '');

/* ---------------- pricing (mirrors the checkout screen) ---------------- */
const TRIAL_PRICE = 15000;
function priceOf(program, first, buddy) {
  const base = first ? Math.min(TRIAL_PRICE, program.price) : program.price;
  return base - (buddy && program.buddy_deal ? Math.round(base * 0.1) : 0);
}

/* ---------------- class dates: Seoul time, as text, so they sort and compare as strings ---------------- */
const seoulNow = () => new Date().toLocaleString('sv-SE', { timeZone: 'Asia/Seoul' }); // 2026-12-17 17:30:00
const validDate = (d) => /^20\d\d-\d\d-\d\d$/.test(d) && !isNaN(Date.parse(d)) && new Date(d).toISOString().startsWith(d); // no 30 Feb
const dayLabel = (d) => { const x = new Date(d), f = (o) => x.toLocaleString('en-US', { ...o, timeZone: 'UTC' }); return `${f({ weekday: 'short' })} ${x.getUTCDate()} ${f({ month: 'short' })}`; }; // Sat 20 Dec

/* ---------------- admin program form ---------------- */
const TYPES = ['Yoga', 'Pilates', 'Run', 'Meditate', 'Hike', 'Massage', 'Barre', 'Fitness', 'Defense'];
function programInput(b, oldDate) {
  const price = Number(b.price);
  const slots = Array.isArray(b.slots) ? [...new Set(b.slots.map((s) => str(s, 5)))].slice(0, 12) : [];
  const title = str(b.title, 120), area = str(b.area, 60), date = str(b.date, 10);
  if (!title) fail(400, 'bad_title', 'Enter a title.');
  if (!TYPES.includes(b.type)) fail(400, 'bad_type', 'Pick a type.');
  if (!area) fail(400, 'bad_area', 'Enter an area.');
  if (!Number.isInteger(price) || price < 0 || price > 10000000) fail(400, 'bad_price', 'Check the price.');
  if (!slots.length || !slots.every((s) => /^([01]\d|2[0-3]):[0-5]\d$/.test(s))) fail(400, 'bad_slots', 'Times must look like 19:00.');
  if (!validDate(date)) fail(400, 'bad_date', 'Pick a date.');
  if (date !== oldDate && date < seoulNow().slice(0, 10)) fail(400, 'past_date', 'This date has passed.');
  return [title, b.type, area, slots.sort(), str(b.dur, 40), price, str(b.host, 80), !!b.english, !!b.beginner, !!b.buddyDeal, date];
}
const isUnique = (e) => !!e && e.code === '23505';

/* ---------------- routes ---------------- */
const ROUTES = {
  'GET health': async () => { await query('select 1'); return { ok: true, mail: mailReady() }; },

  'GET programs': async () => ({ programs: (await query('select * from programs order by sort')).map(publicProgram) }),

  'GET auth/me': async (req) => { const u = await sessionUser(req, 'app'); return u ? me(u) : { user: null, bookings: [] }; },

  'POST auth/check-email': async (req, res, b) => {
    const e = email(b.email);
    await limit('check:' + ip(req), 60, 15);
    return { taken: (await query('select 1 from users where email = $1', [e])).length > 0 };
  },

  'POST auth/signup': async (req, res, b) => {
    const e = email(b.email), pw = newPassword(b.pw);
    const data = { name: str(b.name, 40), uni: str(b.uni, 60), nat: str(b.nat, 60), marketing: !!b.marketing };
    if (!data.name) fail(400, 'bad_name', 'Enter your first name.');
    if (!data.uni || !data.nat) fail(400, 'bad_profile', 'Pick your university and where you’re from.');
    if (b.agreed !== true) fail(400, 'terms', 'Please agree to the required terms.');
    needMail();
    await limitMail(req, e);
    if ((await query('select 1 from users where email = $1', [e])).length) fail(409, 'email_taken', 'This email is already registered. Try logging in.');
    const code = newCode();
    data.pwHash = await hashPassword(pw);
    await query("delete from pending_signups where expires_at < now() - interval '1 hour'");
    // The id stays in this browser: a code only completes the sign-up it was sent for.
    const [p] = await query("insert into pending_signups (email, code_hash, data, expires_at) values ($1, $2, $3, now() + interval '10 minutes') returning id", [e, sha(code), JSON.stringify(data)]);
    return { signupId: p.id, ...(await deliverCode(e, code)) };
  },

  'POST auth/resend': async (req, res, b) => {
    const id = uuid(str(b.signupId, 36));
    needMail();
    const [p] = await query('select email from pending_signups where id = $1', [id]);
    if (!p) fail(400, 'signup_expired', 'This sign-up expired. Please start again.');
    await limitMail(req, p.email);
    const code = newCode();
    await query("update pending_signups set code_hash = $2, attempts = 0, expires_at = now() + interval '10 minutes' where id = $1", [id, sha(code)]);
    return deliverCode(p.email, code);
  },

  'POST auth/verify': async (req, res, b) => {
    const id = uuid(str(b.signupId, 36));
    await limit('verify:' + ip(req), 60, 15);
    const [p] = await query('update pending_signups set attempts = attempts + 1 where id = $1 and expires_at > now() returning *', [id]);
    if (!p || p.attempts > 5) fail(400, 'code_expired', 'This code expired. Tap “Resend code”.');
    if (sha(str(b.code, 6)) !== p.code_hash) fail(400, 'bad_code', 'That code isn’t right. Try again.');
    const d = p.data;
    let u;
    try {
      u = await tx(async (q) => {
        const [row] = await q('insert into users (email, pw_hash, name, uni, nat, marketing, terms_agreed_at) values ($1,$2,$3,$4,$5,$6,now()) returning *', [p.email, d.pwHash, d.name, d.uni, d.nat, d.marketing]);
        await q('delete from pending_signups where email = $1', [p.email]);
        return row;
      });
    } catch (e) { if (isUnique(e)) fail(409, 'email_taken', 'This email is already registered. Try logging in.'); throw e; }
    await startSession(res, u.id, 'app');
    return me(u);
  },

  'POST auth/login': async (req, res, b) => me(await login(req, res, b, 'app')),
  'POST auth/logout': async (req, res) => { await endSession(req, res, 'app'); return { ok: true }; },

  'POST auth/forgot': async (req, res, b) => {
    const e = email(b.email);
    if (!mailReady() && !localDev()) fail(503, 'mail_off', 'Email is not set up yet. Please try again later.');
    await limitMail(req, e);
    const [u] = await query("select id from users where email = $1 and status = 'active'", [e]);
    if (u) {
      const token = newToken();
      await query('delete from password_resets where user_id = $1 or expires_at < now()', [u.id]);
      await query("insert into password_resets (token_hash, user_id, expires_at) values ($1, $2, now() + interval '30 minutes')", [sha(token), u.id]);
      const link = appUrl() + '/app#reset=' + token;
      if (mailReady()) await sendMail(e, 'Reset your WELLS password', `Open this link to set a new password. It works for 30 minutes.\n\n${link}\n\nIf you did not ask for this, ignore this email.`);
      else console.log('[dev] reset link for ' + e + ': ' + link);
    }
    return { ok: true }; // same answer whether or not the account exists
  },

  'POST auth/reset': async (req, res, b) => {
    const pw = newPassword(b.pw);
    await limit('reset:' + ip(req), 20, 15);
    const hash = await hashPassword(pw);
    await tx(async (q) => {
      const [r] = await q('delete from password_resets where token_hash = $1 and expires_at > now() returning user_id', [sha(str(b.token, 100))]);
      if (!r) fail(400, 'bad_link', 'This link expired. Please ask for a new one.');
      await q('update users set pw_hash = $2 where id = $1', [r.user_id, hash]);
      await q('delete from sessions where user_id = $1', [r.user_id]);
    });
    return { ok: true };
  },

  'PATCH me': async (req, res, b) => {
    const u = await need(req, 'app');
    const prefs = isObj(b.prefs) ? b.prefs : u.prefs;
    const profile = isObj(b.profile) ? { area: str(b.profile.area, 60), tags: isObj(b.profile.tags) ? b.profile.tags : {} } : u.profile;
    const name = (isObj(b.profile) && str(b.profile.name, 40)) || u.name;
    if (JSON.stringify([prefs, profile]).length > 5000) fail(413, 'too_large', 'Request too large.');
    const [row] = await query('update users set prefs = $2, profile = $3, name = $4 where id = $1 returning *', [u.id, prefs && JSON.stringify(prefs), profile && JSON.stringify(profile), name]);
    return me(row);
  },

  'POST bookings': async (req, res, b) => {
    const u = await need(req, 'app');
    if (!['card', 'apple', 'kakao'].includes(b.method)) fail(400, 'bad_method', 'Pick a payment method.');
    const buddy = !!b.buddy, slot = str(b.slot, 5);
    try {
      return await tx(async (q) => {
        await q('select 1 from users where id = $1 for update', [u.id]); // one trial price per person, even with parallel requests
        const [p] = await q('select * from programs where id = $1 and not hidden for share', [str(b.programId, 60)]);
        if (!p) fail(404, 'no_program', 'This program is no longer available.');
        if (!p.on_date) fail(409, 'no_date', 'The date is not set yet. Please check back soon.');
        if (b.date !== p.on_date) fail(409, 'date_changed', 'The date changed. Please check it and try again.');
        if (!p.slots.includes(slot)) fail(409, 'no_slot', 'This time is no longer available.');
        if (p.on_date + ' ' + slot <= seoulNow()) fail(409, 'started', 'This class has already started.');
        const active = await q("select program_id from bookings where user_id = $1 and status in ('confirmed','attended')", [u.id]);
        if (active.some((x) => x.program_id === p.id)) fail(409, 'already_booked', 'You already booked this program.');
        const first = active.length === 0, amount = priceOf(p, first, buddy);
        if (b.amount !== amount) fail(409, 'price_changed', 'The price changed. Please check it and try again.');
        const [row] = await q(
          `insert into bookings (user_id, program_id, program_title, area, slot, when_label, amount, first_trial, buddy, method)
           values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10) returning *`,
          [u.id, p.id, p.title, p.area, slot, dayLabel(p.on_date) + ' · ' + slot, amount, first, buddy, b.method]);
        return { booking: booking(row) };
      });
    } catch (e) { if (isUnique(e)) fail(409, 'already_booked', 'You already booked this program.'); throw e; }
  },

  /* ---- admin ---- */
  'POST admin/login': async (req, res, b) => ({ id: (await login(req, res, b, 'admin')).email }),
  'POST admin/logout': async (req, res) => { await endSession(req, res, 'admin'); return { ok: true }; },

  'GET admin/data': async (req) => {
    const a = await need(req, 'admin');
    const users = await query("select id, email, name, uni, nat, marketing, status, prefs, created_at from users where role = 'student' order by created_at desc");
    const bookings = await query('select b.*, u.email, u.name from bookings b left join users u on u.id = b.user_id order by b.created_at desc');
    const programs = await query('select * from programs order by sort');
    return {
      admin: a.email,
      users: users.map(({ created_at, ...u }) => ({ ...u, createdAt: created_at })),
      bookings: bookings.map((b) => ({ ...booking(b), userEmail: b.email || '', userName: b.name || '' })),
      programs: programs.map(publicProgram)
    };
  },

  'PATCH admin/users/:id': async (req, res, b, id) => {
    await need(req, 'admin');
    if (!['active', 'suspended'].includes(b.status)) fail(400, 'bad_status', 'Bad status.');
    const rows = await query("update users set status = $2 where id = $1 and role = 'student' returning id", [uuid(id), b.status]);
    if (!rows.length) fail(404, 'not_found', 'Not found.');
    if (b.status === 'suspended') await query('delete from sessions where user_id = $1', [id]);
    return { ok: true };
  },
  'DELETE admin/users/:id': async (req, res, b, id) => {
    await need(req, 'admin');
    const rows = await query("delete from users where id = $1 and role = 'student' returning id", [uuid(id)]);
    return rows.length ? { ok: true } : fail(404, 'not_found', 'Not found.');
  },
  'PATCH admin/bookings/:id': async (req, res, b, id) => {
    await need(req, 'admin');
    if (!['confirmed', 'attended', 'cancelled', 'refunded'].includes(b.status)) fail(400, 'bad_status', 'Bad status.');
    let rows;
    try { rows = await query('update bookings set status = $2, updated_at = now() where id = $1 returning id', [uuid(id), b.status]); }
    catch (e) { if (isUnique(e)) fail(409, 'already_booked', 'This student has another active booking for the same program.'); throw e; }
    return rows.length ? { ok: true } : fail(404, 'not_found', 'Not found.');
  },
  'POST admin/programs': async (req, res, b) => {
    await need(req, 'admin');
    const [row] = await query(
      `insert into programs (id,title,type,area,slots,dur,price,host,english,beginner,buddy_deal,on_date,custom)
       values ('c_' || replace(gen_random_uuid()::text,'-',''),$1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,true) returning *`, programInput(b));
    return { program: publicProgram(row) };
  },
  'PATCH admin/programs/:id': async (req, res, b, id) => {
    await need(req, 'admin');
    if (typeof b.hidden === 'boolean') {
      const [row] = await query('update programs set hidden = $2 where id = $1 returning *', [id, b.hidden]);
      return row ? { program: publicProgram(row) } : fail(404, 'not_found', 'Not found.');
    }
    return tx(async (q) => {
      const [old] = await q('select * from programs where id = $1 for update', [id]);
      if (!old) fail(404, 'not_found', 'Not found.');
      const input = programInput(b, old.on_date), date = input.at(-1);
      if (date !== old.on_date) {
        const booked = await q("select 1 from bookings where program_id = $1 and status in ('confirmed','attended') limit 1", [id]);
        // A past class keeps its date: its bookings are history. The next class is a new program.
        if (old.on_date && old.on_date < seoulNow().slice(0, 10) && booked.length) fail(409, 'class_over', 'This class is over. Add a new program for the next date.');
        await q("update bookings set when_label = $2 || ' · ' || slot, updated_at = now() where program_id = $1 and status in ('confirmed','attended')", [id, dayLabel(date)]);
      }
      const [row] = await q('update programs set title=$2,type=$3,area=$4,slots=$5,dur=$6,price=$7,host=$8,english=$9,beginner=$10,buddy_deal=$11,on_date=$12 where id = $1 returning *', [id, ...input]);
      return { program: publicProgram(row) };
    });
  }
};

function match(method, path) {
  if (ROUTES[method + ' ' + path]) return [ROUTES[method + ' ' + path]];
  const i = path.lastIndexOf('/');
  const r = ROUTES[method + ' ' + path.slice(0, i) + '/:id'];
  return r ? [r, path.slice(i + 1)] : null;
}

const sameHost = (origin, host) => { try { return new URL(origin).host === host; } catch { return false; } };

export async function handle(req, res) {
  const send = (status, data) => {
    res.statusCode = status;
    res.setHeader('content-type', 'application/json; charset=utf-8');
    res.setHeader('cache-control', 'no-store');
    res.end(JSON.stringify(data));
  };
  try {
    const url = new URL(req.url, 'http://x');
    // Vercel's rewrite passes the path as ?__path=; the local server calls us with the original URL.
    const path = (url.searchParams.get('__path') || url.pathname.replace(/^\/api\/?/, '')).replace(/^\/|\/$/g, '');
    const hit = match(req.method, path) || fail(404, 'not_found', 'Not found.');
    if (req.method !== 'GET' && req.headers.origin && !sameHost(req.headers.origin, req.headers.host)) fail(403, 'bad_origin', 'Request blocked.');
    send(200, await hit[0](req, res, await readBody(req), hit[1]));
  } catch (e) {
    if (e instanceof Fail) return send(e.status, { error: { code: e.code, message: e.message } });
    console.error(req.method, String(req.url).split('?')[0], e);
    send(500, { error: { code: 'server', message: 'Something went wrong. Please try again.' } });
  }
}
