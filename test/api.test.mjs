// End-to-end API tests over HTTP against an in-memory Postgres.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { handle } from '../api/_lib/app.js';
import { useDriver, query } from '../api/_lib/db.js';
import { localDriver } from '../scripts/local-db.mjs';
import { SCHEMA } from '../api/_lib/schema.js';
import { PROGRAMS } from './programs.mjs';

for (const k of ['MAIL_USER', 'MAIL_APP_PASSWORD', 'GMAIL_USER', 'GMAIL_APP_PASSWORD', 'RESEND_API_KEY', 'MAIL_FROM', 'DEMO_EMAIL_CODES', 'VERCEL', 'APP_URL']) delete process.env[k];
process.env.WELLS_LOCAL = '1';
delete process.env.ADMIN_EMAIL;
process.env.ADMIN_ID = 'WellsAdmin';
process.env.ADMIN_PASSWORD = 'test-admin-1';

const INSERT = 'insert into programs (id,title,type,area,day,slots,dur,price,host,english,beginner,buddy_deal) values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12)';
const inDays = (n) => new Date(Date.now() + n * 864e5).toLocaleDateString('sv-SE', { timeZone: 'Asia/Seoul' });
const DATE = inDays(7);
let base, server, driver;
before(async () => {
  driver = await localDriver();
  useDriver(driver);
  for (const p of PROGRAMS) await query(INSERT, p);
  await query('update programs set on_date = $1', [DATE]);
  server = http.createServer(handle);
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  base = 'http://127.0.0.1:' + server.address().port + '/api/';
});
after(async () => { server.close(); await driver.close(); });

// One browser: keeps its own cookies.
function browser() {
  const jar = {};
  return async (method, path, body, headers = {}) => {
    const r = await fetch(base + path, {
      method, headers: { 'content-type': 'application/json', cookie: Object.entries(jar).map(([k, v]) => k + '=' + v).join('; '), ...headers },
      body: method === 'GET' ? undefined : JSON.stringify(body || {})
    });
    for (const c of r.headers.getSetCookie()) { const [k, v] = c.split(';')[0].split('='); jar[k] = v; }
    const data = await r.json();
    return { status: r.status, code: data.error && data.error.code, ...data };
  };
}
const person = (email, more) => ({ email, pw: 'abc12345', name: 'Linh', uni: 'Kookmin', nat: 'Vietnam', agreed: true, ...more });
async function join(email) {
  const b = browser(), s = await b('POST', 'auth/signup', person(email));
  assert.equal(s.status, 200, JSON.stringify(s));
  const v = await b('POST', 'auth/verify', { signupId: s.signupId, code: s.demoCode });
  assert.equal(v.status, 200, JSON.stringify(v));
  return b;
}
async function admin() {
  const b = browser();
  assert.equal((await b('POST', 'admin/login', { id: 'wellsadmin', pw: 'test-admin-1' })).status, 200);
  return b;
}
const clearLimits = () => query('delete from rate_limits');

test('sign-up needs the right code, then stays logged in', async () => {
  const b = browser();
  assert.equal((await b('POST', 'auth/signup', person('a@x.kr', { pw: 'short' }))).code, 'weak_password');
  assert.equal((await b('POST', 'auth/signup', person('a@x.kr', { agreed: false }))).code, 'terms');
  const s = await b('POST', 'auth/signup', person('A@X.kr'));
  assert.match(s.demoCode, /^\d{6}$/);
  const wrong = s.demoCode === '000000' ? '000001' : '000000';
  assert.equal((await b('POST', 'auth/verify', { signupId: s.signupId, code: wrong })).code, 'bad_code');
  assert.equal((await b('GET', 'auth/me')).user, null);
  assert.equal((await b('POST', 'auth/verify', { signupId: s.signupId, code: s.demoCode })).user.email, 'a@x.kr');
  assert.equal((await b('GET', 'auth/me')).user.name, 'Linh');
  assert.equal((await b('POST', 'auth/check-email', { email: 'a@x.kr' })).taken, true);
  assert.equal((await b('POST', 'auth/signup', person('a@x.kr'))).code, 'email_taken');
  const [row] = await query("select * from users where email = 'a@x.kr'");
  assert.ok(row.pw_hash.startsWith('s1$') && !JSON.stringify(row).includes('abc12345'));
});

test('a code stops working after 5 wrong tries; resend gives a new one', async () => {
  const b = browser(), s = await b('POST', 'auth/signup', person('tries@x.kr'));
  const wrong = s.demoCode === '000000' ? '000001' : '000000';
  for (let i = 0; i < 5; i++) assert.equal((await b('POST', 'auth/verify', { signupId: s.signupId, code: wrong })).code, 'bad_code');
  assert.equal((await b('POST', 'auth/verify', { signupId: s.signupId, code: s.demoCode })).code, 'code_expired');
  const r = await b('POST', 'auth/resend', { signupId: s.signupId });
  assert.equal((await b('POST', 'auth/verify', { signupId: s.signupId, code: r.demoCode })).status, 200);
});

test('production without email never reveals codes or reset links', async () => {
  process.env.VERCEL = '1';
  try {
    const b = browser();
    assert.equal((await b('POST', 'auth/signup', person('prod@x.kr'))).code, 'mail_off');
    assert.equal((await b('POST', 'auth/forgot', { email: 'a@x.kr' })).code, 'mail_off');
    process.env.DEMO_EMAIL_CODES = '1';
    assert.match((await b('POST', 'auth/signup', person('prod@x.kr'))).demoCode, /^\d{6}$/);
    assert.equal((await b('POST', 'auth/forgot', { email: 'a@x.kr' })).code, 'mail_off');
  } finally { delete process.env.VERCEL; delete process.env.DEMO_EMAIL_CODES; }
});

test('login, logout, and login limits', async () => {
  await clearLimits(); await join('login@x.kr');
  const b = browser();
  assert.equal((await b('POST', 'auth/login', { email: 'login@x.kr', pw: 'nope12345' })).code, 'bad_login');
  assert.equal((await b('POST', 'auth/login', { email: 'nobody@x.kr', pw: 'nope12345' })).code, 'bad_login');
  assert.equal((await b('POST', 'auth/login', { email: 'Login@x.kr', pw: 'abc12345' })).user.email, 'login@x.kr');
  await b('POST', 'auth/logout');
  assert.equal((await b('GET', 'auth/me')).user, null);
  let last; for (let i = 0; i < 11; i++) last = await b('POST', 'auth/login', { email: 'login@x.kr', pw: 'nope12345' });
  assert.equal(last.code, 'too_many');
  await clearLimits();
});

test('password reset works once and ends old sessions', async () => {
  const b = await join('reset@x.kr');
  const lines = [], log = console.log; console.log = (m) => lines.push(String(m));
  try { await b('POST', 'auth/forgot', { email: 'reset@x.kr' }); } finally { console.log = log; }
  const token = lines.join('').split('#reset=')[1];
  assert.ok(token);
  assert.equal((await b('POST', 'auth/reset', { token, pw: 'newpass99' })).status, 200);
  assert.equal((await b('GET', 'auth/me')).user, null);
  assert.equal((await b('POST', 'auth/reset', { token, pw: 'newpass99' })).code, 'bad_link');
  assert.equal((await b('POST', 'auth/login', { email: 'reset@x.kr', pw: 'newpass99' })).status, 200);
});

test('preferences and profile are saved', async () => {
  const b = await join('prefs@x.kr');
  await b('PATCH', 'me', { prefs: { act: { Yoga: true } } });
  await b('PATCH', 'me', { profile: { name: 'Lan', area: 'Jongno', tags: { Hiking: true } } });
  const { user } = await b('GET', 'auth/me');
  assert.deepEqual([user.name, user.prefs, user.profile], ['Lan', { act: { Yoga: true } }, { area: 'Jongno', tags: { Hiking: true } }]);
});

test('the server decides the price', async () => {
  const b = await join('book@x.kr');
  const book = (programId, slot, amount, buddy = false) => b('POST', 'bookings', { programId, date: DATE, slot, amount, buddy, method: 'card' });
  assert.equal((await browser()('POST', 'bookings', { programId: 'p1' })).code, 'login_required');
  assert.equal((await book('p1', '16:00', 100)).code, 'price_changed');
  assert.equal((await book('p1', '03:00', 15000)).code, 'no_slot');
  const one = await book('p1', '16:00', 13500, true); // trial 15,000 less buddy 10%
  assert.deepEqual([one.booking.amount, one.booking.firstTrial], [13500, true]);
  assert.equal((await book('p1', '17:30', 25000)).code, 'already_booked');
  assert.equal((await book('p2', '08:00', 15000)).code, 'price_changed');
  assert.equal((await book('p2', '08:00', 25000, true)).booking.amount, 25000); // p2 has no buddy deal
  assert.equal((await b('GET', 'auth/me')).bookings.length, 2);
});

test('parallel bookings get only one trial price', async () => {
  const b = await join('race@x.kr');
  const r = await Promise.all(['p4', 'p5', 'p7'].map((programId, i) => b('POST', 'bookings', { programId, date: DATE, slot: ['19:00', '06:00', '19:00'][i], amount: 15000, buddy: false, method: 'card' })));
  assert.equal(r.filter((x) => x.status === 200).length, 1);
});

test('students cannot use admin routes', async () => {
  const b = await join('sneaky@x.kr');
  assert.equal((await b('GET', 'admin/data')).status, 401);
  assert.equal((await b('POST', 'admin/programs', {})).status, 401);
  assert.equal((await b('POST', 'admin/login', { id: 'sneaky@x.kr', pw: 'abc12345' })).code, 'bad_login');
  const jar = browser(); // an app cookie value sent as the admin cookie
  const [s] = await query("select 1 from sessions where kind = 'admin'"); assert.equal(s, undefined);
  assert.equal((await jar('GET', 'admin/data', null, { cookie: 'wells_admin=forged' })).status, 401);
});

test('admin: suspend, refund, edit, hide, add, delete', async () => {
  await clearLimits();
  const s = await join('target@x.kr'), a = await admin();
  await s('POST', 'bookings', { programId: 'p3', date: DATE, slot: '19:30', amount: 15000, buddy: false, method: 'kakao' });
  let d = await a('GET', 'admin/data');
  const u = d.users.find((x) => x.email === 'target@x.kr'), bk = d.bookings.find((x) => x.userEmail === 'target@x.kr');
  assert.ok(!JSON.stringify(d).includes('pw_hash') && !d.users.some((x) => x.email === 'wellsadmin'));

  assert.equal((await a('PATCH', 'admin/bookings/' + bk.id, { status: 'refunded' })).status, 200);
  assert.equal((await s('GET', 'auth/me')).bookings.length, 0);

  const form = { title: 'Tea', type: 'Meditate', area: 'Jongno', date: DATE, slots: ['10:00'], dur: '1 h', price: 10000, host: 'Mina', english: true, beginner: true, buddyDeal: false };
  assert.equal((await a('POST', 'admin/programs', { ...form, slots: ['soon'] })).code, 'bad_slots');
  assert.equal((await a('POST', 'admin/programs', { ...form, price: -1 })).code, 'bad_price');
  const made = await a('POST', 'admin/programs', form);
  assert.equal((await s('POST', 'bookings', { programId: made.program.id, date: DATE, slot: '10:00', amount: 10000, method: 'card' })).status, 200);
  assert.equal((await a('PATCH', 'admin/programs/p6', { ...form, price: 40000 })).program.price, 40000);
  await a('PATCH', 'admin/programs/p6', { hidden: true });
  assert.equal((await s('POST', 'bookings', { programId: 'p6', slot: '10:00', amount: 40000, method: 'card' })).code, 'no_program');

  await a('PATCH', 'admin/users/' + u.id, { status: 'suspended' });
  assert.equal((await s('GET', 'auth/me')).user, null);
  assert.equal((await s('POST', 'auth/login', { email: 'target@x.kr', pw: 'abc12345' })).code, 'suspended');

  assert.equal((await a('DELETE', 'admin/users/' + u.id)).status, 200);
  d = await a('GET', 'admin/data');
  assert.ok(!d.users.some((x) => x.id === u.id));
  assert.equal(d.bookings.find((x) => x.id === bk.id).userEmail, ''); // record kept, person removed
});

test('class dates: set by the admin, checked when booking', async () => {
  await clearLimits();
  const s = await join('dates@x.kr'), a = await admin();
  const form = { title: 'Tea', type: 'Meditate', area: 'Jongno', slots: ['23:59', '00:00'], dur: '', price: 10000, host: '', english: true, beginner: true, buddyDeal: false };
  for (const [date, code] of [[undefined, 'bad_date'], ['2027-02-30', 'bad_date'], ['soon', 'bad_date'], [inDays(-1), 'past_date']]) assert.equal((await a('POST', 'admin/programs', { ...form, date })).code, code);
  const { program: p } = await a('POST', 'admin/programs', { ...form, date: '2030-12-21' });
  assert.deepEqual([p.date, p.slots], ['2030-12-21', ['00:00', '23:59']]);
  const book = (date, slot = '23:59') => s('POST', 'bookings', { programId: p.id, date, slot, amount: 10000, method: 'card' });
  assert.equal((await book(DATE)).code, 'date_changed');
  await a('PATCH', 'admin/programs/' + p.id, { ...form, date: inDays(0) });
  assert.equal((await book(inDays(0), '00:00')).code, 'started');
  await a('PATCH', 'admin/programs/' + p.id, { ...form, date: '2030-12-21' });
  assert.equal((await book('2030-12-21')).booking.when, 'Sat 21 Dec · 23:59');
  const when = async () => (await a('GET', 'admin/data')).bookings.find((b) => b.programId === p.id).when;
  await a('PATCH', 'admin/programs/' + p.id, { ...form, date: '2031-01-04' }); // bookings move with the class
  assert.equal(await when(), 'Sat 4 Jan · 23:59');
  await query('update programs set on_date = $2 where id = $1', [p.id, inDays(-1)]);
  assert.equal((await a('PATCH', 'admin/programs/' + p.id, { ...form, date: DATE })).code, 'class_over');
  assert.equal((await a('PATCH', 'admin/programs/' + p.id, { ...form, title: 'Tea 2', date: inDays(-1) })).program.title, 'Tea 2');
  await query('update programs set on_date = null where id = $1', [p.id]);
  assert.equal((await (await join('dates2@x.kr'))('POST', 'bookings', { programId: p.id, date: null, slot: '23:59', amount: 10000, method: 'card' })).code, 'no_date');
});

test('cross-site and non-JSON writes are blocked; the Vercel rewrite path works', async () => {
  const b = browser();
  assert.equal((await b('POST', 'auth/logout', {}, { origin: 'https://evil.example' })).code, 'bad_origin');
  assert.equal((await b('POST', 'auth/logout', {}, { 'content-type': 'text/plain' })).code, 'json_only');
  assert.equal((await b('GET', 'index?__path=programs')).programs.length >= 12, true);
  assert.equal((await b('GET', 'nope')).status, 404);
});

// Last: it switches to another database.
test('an existing database loses the demo programs once; real programs and booking records stay', async () => {
  const old = await localDriver();
  await old.tx((t) => t.exec(SCHEMA));
  for (const p of PROGRAMS) await old.query(INSERT, p);
  await old.query("insert into programs (id,title,type,area,slots,price,custom) values ('c_real','Real','Yoga','Gangnam',array['10:00'],20000,true)");
  const book = "insert into bookings (program_id,program_title,area,slot,when_label,amount,first_trial,buddy,method,status) values ($1,$2,'x','10:00','x',1,false,false,'card',$3)";
  await old.query(book, ['p1', 'Demo', 'confirmed']);
  await old.query(book, ['p2', 'Refunded', 'refunded']);
  await old.query(book, ['c_real', 'Real', 'confirmed']);
  try {
    useDriver(old);
    const state = async () => [(await query('select id from programs')).map((p) => p.id), (await query('select program_title t, program_id p, status s from bookings order by t')).map((b) => [b.t, b.p, b.s])];
    const want = [['c_real'], [['Demo', null, 'cancelled'], ['Real', 'c_real', 'confirmed'], ['Refunded', null, 'refunded']]];
    assert.deepEqual(await state(), want);
    useDriver(old); // next cold start
    assert.deepEqual(await state(), want);
  } finally { useDriver(driver); await old.close(); }
});
