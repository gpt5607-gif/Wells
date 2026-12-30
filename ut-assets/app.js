// The Wells app as participants see it in a usability test. No server: everything lives in S and is gone on reload.
import { T, LANGS, LANG_NAMES, PEOPLE, AREAS, MOODS, TIMES, CLASSES, TYPES, BRING, PRICE, TRIAL, POSTS, CIRCLE_SEED } from './data.js';

/* The one-file build (scripts/build-ut.mjs) carries its pictures in window.UT_FILES. */
const BASE = window.UT_FILES ? '' : new URL('.', import.meta.url).href;
const file = (n) => (window.UT_FILES ? window.UT_FILES[n] : BASE + n), pic = (id) => file(`img/${id}.jpg`);
const LOCALE = { en: 'en-US', zh: 'zh-CN', vi: 'vi-VN', ko: 'ko-KR' };
const root = document.getElementById('app');
const listeners = [];
export const onEvent = (fn) => listeners.push(fn);
const emit = (type, label, data) => listeners.forEach((fn) => fn(type, label, data));

const fresh = (lang) => ({ lang, screen: 'intro', stack: [], q: 0, ans: {}, deck: [], di: 0, fromMatch: false, cid: null, friends: {}, likes: {}, posts: [], seg: 'circles', person: null, draft: '', unread: {}, name: '', saved: {}, bookings: [], bid: null, chats: {}, chatWith: null, sheet: null, err: '', type: 'all', slot: 'any', query: '', rated: null });
export let S = fresh('en');

export const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const tr = (lang, key, v = {}) => { const r = T[key]; if (!r) throw new Error('No text for ' + key); return (r[LANGS.indexOf(lang)] || r[0]).replace(/\{(\w+)\}/g, (_, k) => v[k]); };
const t = (key, v) => esc(tr(S.lang, key, v));

/* ---------------- dates and derived data ---------------- */
const cls = (id) => CLASSES.find((c) => c.id === id);
const seoulToday = () => new Date(new Date().toLocaleString('sv-SE', { timeZone: 'Asia/Seoul' }).slice(0, 10) + 'T00:00:00Z');
const addDays = (d, n) => new Date(d.getTime() + n * 864e5);
const nextDate = (c) => { const d = seoulToday(); return addDays(d, ((c.day - d.getUTCDay() + 6) % 7) + 1); }; // 1 to 7 days ahead
const fmt = (d, o) => d.toLocaleString(LOCALE[S.lang], { timeZone: 'UTC', ...o });
const when = (c, d) => fmt(d || nextDate(c), { weekday: 'short', month: 'short', day: 'numeric' }) + ' · ' + c.time;
const inDays = (d) => { const n = Math.round((d - seoulToday()) / 864e5); return n === 0 ? t('d_today') : n === 1 ? t('d_1') : t('d_n', { n }); };
const won = (n) => '₩' + n.toLocaleString('en-US');
const active = () => S.bookings.filter((b) => b.status !== 'canceled');
const upcoming = () => S.bookings.filter((b) => b.status === 'up').sort((a, b) => a.date - b.date);
const booked = (cid) => upcoming().find((b) => b.cid === cid);
const isFirst = () => !active().length;
const price = () => (isFirst() ? TRIAL : PRICE);
/* Chats: 'c:<class>' is the circle of everyone who booked it, a person id is a direct message with a friend. */
const isCircle = (k) => k.startsWith('c:');
const nameOf = (who, c) => (who === 'host' ? c.host : PEOPLE[who].n);
const circleOf = (cid) => active().filter((b) => b.cid === cid).at(-1);
const goingTo = (p) => CLASSES.filter((c) => c.people.includes(p)).sort((a, b) => nextDate(a) - nextDate(b));
const unread = () => Object.values(S.unread).some(Boolean);

function match() {
  const { mood, time, area } = S.ans, ai = AREAS.indexOf(area);
  const score = (c) => (c.moods.includes(mood) ? 4 : 0) + (time === 'any' || c.slot === time ? 3 : 0) - c.mins[ai] / 20;
  return CLASSES.filter((c) => !booked(c.id)).sort((a, b) => score(b) - score(a)).slice(0, 4).map((c) => c.id);
}
/* Only reasons that are true for this person's answers. */
function reasons(c) {
  const { mood, time, area } = S.ans, r = [];
  if (c.moods.includes(mood)) r.push(['heart', t('w_' + mood)]);
  if (time && time !== 'any' && c.slot === time) r.push(['cal', t('w_time')]);
  if (area) r.push(['pin', t('w_mins', { m: c.mins[AREAS.indexOf(area)], a: tr(S.lang, 'n_' + area) })]);
  r.push(['two', t('w_alone', { x: c.alone[0], y: c.alone[1] })]);
  return r;
}

/* ---------------- small pieces ---------------- */
const P = {
  back: 'M15 5l-7 7 7 7', close: 'M6 6l12 12M18 6L6 18', next: 'M9 5l7 7-7 7', check: 'M5 12.5l4.5 4.5L19 7.5', undo: 'M8 5L4 9l4 4M4 9h10a5.5 5.5 0 0 1 0 11h-3',
  heart: 'M12 20s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7a4.3 4.3 0 0 1 7.5 2.8C19.5 15.4 12 20 12 20z',
  cal: 'M5 6.5h14v13H5zM5 10.5h14M9 4v4M15 4v4', pin: 'M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11zM12 12.3a2.3 2.3 0 1 0 0-4.6 2.3 2.3 0 0 0 0 4.6',
  two: 'M8.5 11.5a3 3 0 1 0 0-6 3 3 0 0 0 0 6M3 19c.6-3 2.7-4.7 5.5-4.7S13.4 16 14 19M16 11.5a2.5 2.5 0 1 0 0-5M17 14.5c2.2.2 3.6 1.7 4 4.5',
  home: 'M4 11l8-6.5 8 6.5v8.5h-5.5v-6h-5v6H4z', explore: 'M11 17.5a6.5 6.5 0 1 0 0-13 6.5 6.5 0 0 0 0 13M20 20l-4.3-4.3', chats: 'M4.5 5.5h15v10.5H11l-4.5 3.5V16h-2z', me: 'M12 12a3.8 3.8 0 1 0 0-7.6 3.8 3.8 0 0 0 0 7.6M5 20c.8-3.6 3.5-5.5 7-5.5s6.2 1.9 7 5.5',
  circles: 'M9 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6M3.5 19c.6-3 2.7-4.7 5.5-4.7s4.9 1.7 5.5 4.7M16 11a2.5 2.5 0 1 0 0-5M17 14.3c2 .3 3.2 1.7 3.7 4.200', feed: 'M5 4.5h14v15H5zM8.5 9h7M8.5 12.5h7M8.5 16h4',
  lang: 'M4 6h9M8.5 4v2M6 6c.5 3 2.5 5.5 5.5 7M11.5 6c-.8 3.5-3 6-6.5 7.5M13 20l3.8-9 3.7 9M14.3 17h5', level: 'M5 19v-5M12 19V9.5M19 19V5', bag: 'M8 8V6.5a4 4 0 0 1 8 0V8M5.5 8h13l-1 12h-11z', host: 'M12 4l2.4 4.9 5.4.8-3.9 3.8.9 5.4L12 16.4l-4.8 2.5.9-5.4L4.2 9.7l5.4-.8z',
};
const icon = (k, size = 20, fill) => `<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="${fill || 'none'}" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="${P[k]}"/></svg>`;
const initial = (ch, size) => `<span class="face face-h" style="--s:${size}px" aria-hidden="true">${esc(ch)}</span>`;
const face = (k, size = 40) => `<img class="face" style="--s:${size}px" src="${pic('p-' + k)}" alt="">`;
const faces = (ids, size = 26) => `<span class="faces">${ids.map((k) => face(k, size)).join('')}</span>`;
const someone = (c) => t('ci_with', { a: PEOPLE[c.people[0]].n, b: PEOPLE[c.people[1]].n, n: c.people.length - 2, t: c.people.length });
/* data-a = action, data-v = value. Every tap is logged as "action:value". */
const btn = (a, v, cls_, html, extra = '') => `<button type="button" class="${cls_}" data-a="${a}" data-v="${v == null ? '' : v}" ${extra}>${html}</button>`;
const heart = (c) => { const on = !!S.saved[c.id]; return btn('save', c.id, 'round heart' + (on ? ' on' : ''), icon('heart', 22, on ? 'currentColor' : 'none'), `aria-pressed="${on}" aria-label="${t(on ? 'saved' : 'save')}"`); };
const top = (title, right = '') => `<header class="top">${btn('back', '', 'round', icon('back'), `aria-label="${t('back')}"`)}<h1 class="top-t">${title || ''}</h1><span class="top-r">${right}</span></header>`;
const row = (c, d) => `<article class="row"><button type="button" class="row-b" data-a="open" data-v="${c.id}"><img src="${pic(c.id)}" alt=""><span class="row-t"><b>${t('c_' + c.id)}</b><span>${when(c, d)}</span><span>${t('a_' + area(c))}${S.ans.area ? ' · ' + t('mins', { m: c.mins[AREAS.indexOf(S.ans.area)] }) : ''}</span><span class="row-w">${faces(c.people.slice(0, 3))}${t('ci_n', { n: c.people.length })}</span></span></button>${heart(c)}</article>`;
const area = (c) => c.area.slice(2);

/* ---------------- screens ---------------- */
const SCREENS = {
  intro: () => `<main class="intro"><img class="intro-img" src="${pic('intro')}" alt=""><img class="intro-logo" src="${file('logo.svg')}" alt="wells"><div class="intro-b"><h1>${t('intro_h')}</h1><p>${t('intro_p')}</p>${btn('start', '', 'cta', t('intro_cta'))}${btn('browse', '', 'text', t('intro_browse'))}</div></main>`,

  quiz: () => {
    const Q = [['mood', MOODS, 'm_'], ['time', TIMES, 't_'], ['area', AREAS, 'o_']][S.q], [k, opts, pre] = Q;
    return `<div class="page">${top('', `<span class="count">${S.q + 1} / 3</span>`)}<div class="prog" aria-hidden="true"><i style="width:${(S.q + 1) / 3 * 100}%"></i></div><main class="quiz"><h2>${t('q_' + k)}</h2><div class="opts">${opts.map((o) => btn('answer', o, 'opt' + (S.ans[k] === o ? ' on' : ''), `<span>${t(pre + o)}</span>${icon('next', 18)}`)).join('')}</div></main></div>`;
  },

  deck: () => {
    const left = S.deck.slice(S.di), c = left[0] && cls(left[0]);
    const undo = S.di ? btn('undo', '', 'text small', icon('undo', 18) + t('deck_undo')) : '';
    if (!c) return `<div class="page">${top('')}<main class="empty"><h2>${t('deck_end_h')}</h2><p>${t('deck_end_p')}</p>${btn('again', '', 'cta', t('deck_again'))}${btn('start', '', 'ghost', t('deck_edit'))}${btn('tab', 'explore', 'text', t('see_all'))}</main></div>`;
    return `<div class="page">${top('', btn('start', '', 'pill', t('deck_edit')))}<main class="deck"><h2>${t('deck_h', { n: S.deck.length })} <span class="count">${S.di + 1} / ${S.deck.length}</span></h2>
      <div class="cards">${left[1] ? `<div class="card under" aria-hidden="true"><img src="${pic(left[1])}" alt=""></div>` : ''}
      <article class="card" id="card"><button type="button" class="card-b" data-a="like" data-v="${c.id}" data-how="card"><img src="${pic(c.id)}" alt="" draggable="false"><span class="card-t"><b>${t('c_' + c.id)}</b><span>${when(c)} · ${t(c.area)}</span></span></button>
        <div class="with">${faces(c.people.slice(0, 3), 40)}<span>${t('ci_n', { n: c.people.length })}<small>${someone(c)}</small></span></div>
        <ul class="why" aria-label="${t('why')}">${reasons(c).map(([i, x]) => `<li>${icon(i, 18)}${x}</li>`).join('')}</ul></article></div>
      <div class="deck-b">${btn('pass', c.id, 'ghost', t('deck_pass'))}${btn('like', c.id, 'cta', t('deck_like'))}</div><div class="undo">${undo}</div></main></div>`;
  },

  detail: () => {
    const c = cls(S.cid), b = booked(c.id);
    return `<div class="page"><div class="scroll detail"><div class="hero"><img src="${pic(c.id)}" alt="">${btn('back', '', 'round', icon('back'), `aria-label="${t('back')}"`)}${heart(c)}</div>
      <main><h1>${t('c_' + c.id)}</h1><p class="lead">${when(c)} · ${t(c.area)} · ${t('mins', { m: c.dur })}</p>
      <ul class="chips"><li>${icon('lang', 18)}${t('g_lang')}</li><li>${icon('level', 18)}${t('g_level')}</li></ul>
      <section class="circle"><h2>${t('ci_h')}</h2><div class="mem">${c.people.map((k) => btn('person', k, '', `${face(k, 44)}<span>${PEOPLE[k].n}</span>`)).join('')}</div>${b ? '' : `<p>${t('ci_p')}</p>`}</section>
      <section><h2>${t('good_h')}</h2><dl class="facts">${facts(c)}</dl></section></main></div>
      <footer class="bar">${b ? btn('plan', b.id, 'cta', t('book_see')) : `<div class="bar-p"><b>${won(price())}</b><small>${t(isFirst() ? 'first_price' : 'price')}</small></div>${btn('checkout', c.id, 'cta', t('book'))}`}</footer></div>`;
  },

  booked: () => { const b = S.bookings.find((x) => x.id === S.bid), c = cls(b.cid);
    return `<div class="page"><main class="booked"><div class="ring">${initial((S.name[0] || '').toUpperCase(), 76)}${c.people.slice(0, 4).map((k) => face(k, 62)).join('')}</div><h1>${t('done_h')}</h1><p class="sub">${someone(c)}</p><div class="plan"><b>${t('c_' + c.id)}</b><span>${icon('cal', 18)}${when(c, b.date)}</span><span>${icon('pin', 18)}${t('l_' + c.id)}, ${t(c.area)}</span></div>${btn('chat', 'c:' + c.id, 'cta', t('done_open'))}${btn('tab', 'home', 'ghost', t('done_home'))}</main></div>`; },

  home: () => {
    const over = S.bookings.find((b) => b.status === 'over'), nxt = upcoming()[0];
    let hero = '';
    if (over) hero = checkin(over);
    else if (S.rated) hero = afterCard();
    else if (nxt) { const c = cls(nxt.cid); hero = `<section class="next"><h2>${t('home_next')}</h2><button type="button" class="next-c" data-a="plan" data-v="${nxt.id}"><img src="${pic(c.id)}" alt=""><span class="next-t"><span class="pill lime">${inDays(nxt.date)}</span><b>${t('c_' + c.id)}</b><span>${when(c, nxt.date)} · ${t(c.area)}</span></span></button><div class="two">${btn('plan', nxt.id, 'ghost', t('plan_view'))}${btn('chat', 'c:' + c.id, 'dark', `${icon('circles', 20)}${t('ci_open')}`)}</div></section>`; }
    const soon = CLASSES.filter((c) => !booked(c.id)).sort((a, b) => nextDate(a) - nextDate(b)).slice(0, 3);
    return tabbed(`<header class="hd"><img src="${file('logo.svg')}" alt="wells"></header><h1 class="hello">${S.name ? t('home_hi', { n: S.name }) : t('home_hi0')}</h1>${hero}
      ${btn('start', 'home', 'matchcta' + (hero ? ' quiet' : ''), `<span><b>${t('home_match_h')}</b><small>${t('home_match_p')}</small></span>${icon('next', 22)}`)}
      <section><div class="sec"><h2>${t('home_soon')}</h2>${btn('tab', 'explore', 'text small', t('see_all'))}</div>${soon.map((c) => row(c)).join('')}</section>`);
  },

  explore: () => {
    const q = S.query.trim().toLowerCase();
    const list = CLASSES.filter((c) => (S.type === 'all' || c.type === S.type) && (S.slot === 'any' || c.slot === S.slot)
      && (!q || ['c_' + c.id, c.area, 'k_' + c.type].some((k) => T[k].some((x) => x.toLowerCase().includes(q))))).sort((a, b) => nextDate(a) - nextDate(b));
    const chip = (a, v, label, on) => btn(a, v, 'chip' + (on ? ' on' : ''), label, `aria-pressed="${on}"`);
    return tabbed(`<h1 class="hello">${t('tab_explore')}</h1><label class="search">${icon('explore')}<input id="q" type="search" value="${esc(S.query)}" placeholder="${t('exp_ph')}" aria-label="${t('exp_ph')}" autocomplete="off"></label>
      <div class="chiprow">${chip('type', 'all', t('all'), S.type === 'all')}${TYPES.map((x) => chip('type', x, t('k_' + x), S.type === x)).join('')}</div>
      <div class="chiprow">${chip('slot', 'any', t('any_time'), S.slot === 'any')}${TIMES.slice(0, 3).map((x) => chip('slot', x, t('t_' + x), S.slot === x)).join('')}</div>
      <section id="results">${list.map((c) => row(c)).join('') || `<div class="none"><p>${t('exp_none')}</p>${btn('reset', '', 'ghost', t('exp_reset'))}</div>`}</section>`);
  },

  circles: () => { const ks = Object.keys(S.chats).reverse(), mine = Object.keys(S.friends).filter((k) => S.friends[k]), more = Object.keys(PEOPLE).filter((k) => !S.friends[k]);
    const seg = (k, label) => btn('seg', k, S.seg === k ? 'on' : '', label, `aria-pressed="${S.seg === k}"`);
    const personRow = (k) => { const g = goingTo(k)[0]; return `<div class="prow">${btn('person', k, 'prow-b', `${face(k, 52)}<span><b>${PEOPLE[k].n}</b><small>${t('f_' + PEOPLE[k].from)} · ${esc(PEOPLE[k].uni)}</small><span>${t('fr_goes', { c: tr(S.lang, 'c_' + g.id) })}</span></span>`)}${S.friends[k] ? btn('chat', k, 'round', icon('chats', 20), `aria-label="${t('fr_msg')}"`) : btn('friend', k, 'pill', t('fr_add'))}</div>`; };
    const list = ks.map((k) => { const m = S.chats[k].at(-1), c = isCircle(k) && cls(k.slice(2)); return btn('chat', k, 'chatrow', `${c ? `<img class="thumb" src="${pic(c.id)}" alt="">` : face(k, 56)}<span><b>${c ? t('c_' + c.id) : PEOPLE[k].n}</b><span>${msgText(m, c)}</span></span>${S.unread[k] ? '<i class="dot"></i>' : ''}`); }).join('');
    return tabbed(`<h1 class="hello">${t('tab_circles')}</h1><div class="seg">${seg('circles', t('tab_circles'))}${seg('friends', t('seg_friends'))}</div>${S.seg === 'circles'
      ? list || `<div class="none"><p>${t('ci_none')}</p>${btn('start', '', 'cta', t('intro_cta'))}</div>`
      : `<section class="first"><h2>${t('fr_mine')}</h2>${mine.map(personRow).join('') || `<p class="sub">${t('fr_none')}</p>`}</section>${more.length ? `<section><h2>${t('fr_more')}</h2>${more.map(personRow).join('')}</section>` : ''}`}`); },

  feed: () => { const all = S.posts.concat(POSTS);
    return tabbed(`<div class="sec"><h1 class="hello">${t('tab_feed')}</h1>${btn('sheet', 'compose', 'pill', t('feed_new'))}</div>${all.map((p) => { const c = p.cid && cls(p.cid), on = !!S.likes[p.id];
      return `<article class="post"><header>${p.by === 'me' ? `${initial((S.name[0] || tr(S.lang, 'you')[0]).toUpperCase(), 42)}<span><b>${esc(S.name || tr(S.lang, 'you'))}</b><small>${t('ago_now')}</small></span>` : btn('person', p.by, 'prow-b', `${face(p.by, 42)}<span><b>${PEOPLE[p.by].n}</b><small>${t('f_' + PEOPLE[p.by].from)} · ${p.ago < 24 ? t('ago_h', { n: p.ago }) : t('ago_d', { n: Math.floor(p.ago / 24) })}</small></span>`)}</header>
        <p>${p.key || p.by !== 'me' ? t(p.text) : esc(p.text)}</p>${c ? btn('open', c.id, 'ptag', `<img src="${pic(c.id)}" alt=""><span><b>${t('c_' + c.id)}</b><small>${when(c)}</small></span>${icon('next', 18)}`) : ''}
        ${btn('cheer', p.id, 'cheer' + (on ? ' on' : ''), `${icon('heart', 18, on ? 'currentColor' : 'none')}${t('cheer')} ${p.likes + (on ? 1 : 0)}`, `aria-pressed="${on}"`)}</article>`; }).join('')}`); },

  chat: () => { const k = S.chatWith, c = isCircle(k) && cls(k.slice(2)), b = c && circleOf(c.id), quick = c ? ['qr_first', S.ans.area ? 'qr_go' : 'qr_go0', 'qr_late', 'qr_where'] : ['qr_go0'];
    let prev = null;
    const msgs = S.chats[k].map((m) => { if (m.sys) { prev = null; return `<p class="sys">${msgText(m, c)}</p>`; }
      if (m.me) { prev = 'me'; return `<p class="mine">${msgText(m, c)}</p>`; }
      if (!c) return `<p>${msgText(m, c)}</p>`;
      const head = prev !== m.who; prev = m.who;
      return `<div class="gm">${head ? (m.who === 'host' ? initial(c.host[0], 34) : btn('person', m.who, '', face(m.who, 34), `aria-label="${PEOPLE[m.who].n}"`)) : '<i></i>'}<div>${head ? `<small>${esc(nameOf(m.who, c))}${m.who === 'host' ? ' · ' + t('host') : ''}</small>` : ''}<p>${msgText(m, c)}</p></div></div>`; }).join('');
    return `<div class="page">${top(c ? `<span class="ct">${t('c_' + c.id)}<small>${t('ci_mem', { n: c.people.length + 1 })}</small></span>` : `${face(k, 32)} ${PEOPLE[k].n}`)}${b ? btn('plan', b.id, 'chatplan', `${icon('cal', 20)}<span><b>${when(c, b.date)}</b><small>${t('l_' + c.id)}, ${t(c.area)}</small></span>${icon('next', 18)}`) : ''}<main class="msgs scroll" id="msgs" aria-live="polite">${msgs}</main>
      <div class="chiprow quick">${quick.map((q) => btn('quick', q, 'chip', t(q, { a: S.ans.area ? tr(S.lang, 'n_' + S.ans.area) : '' }))).join('')}</div>
      <form class="compose" data-form="chat"><input id="msg" type="text" placeholder="${t('chat_ph')}" aria-label="${t('chat_ph')}" autocomplete="off" maxlength="300"><button class="dark" type="submit" data-a="send" data-v="">${t('send')}</button></form></div>`; },

  plan: () => { const b = S.bookings.find((x) => x.id === S.bid), c = cls(b.cid);
    return `<div class="page">${top(t('plan_h'))}<main class="scroll planp"><img class="planimg" src="${pic(c.id)}" alt=""><h2>${t('c_' + c.id)}</h2><dl class="facts"><div><dt>${icon('cal')}</dt><dd>${when(c, b.date)}</dd></div>${facts(c)}</dl>
      <section class="withbox">${faces(c.people.slice(0, 4), 40)}<span><small>${t('ci_h')}</small><b>${t('ci_mem', { n: c.people.length + 1 })}</b></span></section>${btn('chat', 'c:' + c.id, 'cta', t('ci_open'))}${b.status === 'up' ? btn('sheet', 'cancel', 'text danger', t('cancel')) : ''}</main></div>`; },

  me: () => { const sv = CLASSES.filter((c) => S.saved[c.id]), up = upcoming();
    return tabbed(`<h1 class="hello">${S.name ? esc(S.name) : t('tab_me')}</h1><section><h2>${t('me_month')}</h2>${stamps()}</section>
      <section><h2>${t('me_plans')}</h2>${up.map((b) => btn('plan', b.id, 'chatrow', `<img class="thumb" src="${pic(b.cid)}" alt=""><span><b>${t('c_' + b.cid)}</b><span>${when(cls(b.cid), b.date)}</span></span>`)).join('') || `<p class="sub">${t('me_plans0')}</p>`}</section>
      <section><h2>${t('me_saved')}</h2>${sv.map((c) => row(c)).join('') || `<p class="sub">${t('me_saved0')}</p>`}</section>
      <section><h2>${t('me_lang')}</h2><div class="chiprow">${LANGS.map((l) => btn('lang', l, 'chip' + (S.lang === l ? ' on' : ''), LANG_NAMES[l], `aria-pressed="${S.lang === l}"`)).join('')}</div></section>`); },
};
const msgText = (m, c) => (m.key ? t(m.key, { p: m.sys ? S.name : c ? c.host : '', a: S.ans.area ? tr(S.lang, 'n_' + S.ans.area) : '', w: c ? tr(S.lang, 'l_' + c.id) : '' }) : esc(m.text));
const facts = (c) => [['pin', 'g_meet', `${t('l_' + c.id)}, ${t(c.area)}`], ['bag', 'g_bring', t(BRING[c.id])], ['host', 'g_host', esc(c.host)]].map(([i, k, v]) => `<div><dt>${icon(i)}<span>${t(k)}</span></dt><dd>${v}</dd></div>`).join('');
const checkin = (b) => `<section class="after"><img class="face" style="--s:84px" src="${pic(b.cid)}" alt=""><h2>${t('after_h', { c: tr(S.lang, 'c_' + b.cid) })}</h2><div class="rates">${['love', 'ok', 'no'].map((r) => btn('rate', r, 'ghost', t('r_' + r))).join('')}</div></section>`;
const afterCard = () => { const b = S.bookings.find((x) => x.id === S.rated.id), c = cls(b.cid);
  const again = `<div class="see"><h3>${t('see_h')}</h3><p class="sub">${t('see_p')}</p><div class="mem">${c.people.map((k) => { const on = !!S.friends[k]; return btn('friend', k, on ? 'on' : '', `${face(k, 44)}<span>${PEOPLE[k].n}</span>${on ? `<i>${icon('check', 14)}</i>` : ''}`, `aria-pressed="${on}"`); }).join('')}</div></div>`;
  return `<section class="after"><h2>${t('stamp_got')}</h2>${stamps(true)}${again}${S.rated.r === 'no' ? `<p>${t('no_p')}</p>${btn('start', 'after', 'cta', t('again_new'))}`
    : `<div class="say">${face(c.people[0], 40)}<p>${t('ci_again')}</p></div>${btn('rebook', b.id, 'cta', t('again_cta'))}${btn('share', b.cid, 'text', t('share_cta'))}`}</section>`; };
const stamps = (pop) => { const done = S.bookings.filter((b) => b.status === 'done');
  return `<div class="stamps"${pop ? ' data-pop' : ''}>${[0, 1, 2, 3].map((i) => (done[i] ? `<span class="stamp on"><img src="${pic(done[i].cid)}" alt=""></span>` : `<span class="stamp">${i + 1}</span>`)).join('')}</div><p class="sub">${t('stamp_p', { n: done.length })}</p>`; };
const tabbed = (html) => `<div class="page"><main class="scroll tabbed">${html}</main><nav class="tabs">${['home', 'explore', 'circles', 'feed', 'me'].map((k) => btn('tab', k, S.screen === k ? 'on' : '', icon(k, 24) + (k === 'circles' && unread() ? '<i class="dot"></i>' : '') + `<span>${t('tab_' + k)}</span>`, S.screen === k ? 'aria-current="page"' : '')).join('')}</nav></div>`;

const SHEETS = {
  checkout: () => { const c = cls(S.cid), d = S.again && S.again.date;
    return `<h2>${t('pay_h')}</h2><p class="lead">${t('c_' + c.id)}<br>${when(c, d)}</p><form data-form="pay"><label class="field"><b>${t('pay_name')}</b><small>${t('pay_name_p')}</small><input id="name" type="text" value="${esc(S.name)}" autocomplete="off" maxlength="20" ${S.err ? 'aria-invalid="true" aria-describedby="nerr"' : ''}></label>${S.err ? `<p class="err" id="nerr" role="alert">${t(S.err)}</p>` : ''}
      <dl class="sum"><div class="tot"><dt>${t(isFirst() ? 'first_price' : 'price')}</dt><dd>${won(price())}</dd></div></dl><button type="submit" class="cta" data-a="pay" data-v="${c.id}">${t('pay_cta', { w: won(price()) })}</button><p class="sub c">${t('pay_note')}</p></form>`; },
  person: () => { const k = S.person, p = PEOPLE[k], on = !!S.friends[k], shared = goingTo(k).some((c) => circleOf(c.id));
    return `<div class="prof">${face(k, 92)}<h2>${p.n}</h2><p class="sub">${t('f_' + p.from)} · ${esc(p.uni)}${shared ? ' · ' + t('in_circle') : ''}</p><p>${t(p.line)}</p></div>${on ? btn('chat', k, 'cta', t('fr_msg')) : btn('friend', k, 'cta', t('fr_add'))}
      <h3>${t('fr_going')}</h3>${goingTo(k).slice(0, 3).map((c) => btn('open', c.id, 'ptag', `<img src="${pic(c.id)}" alt=""><span><b>${t('c_' + c.id)}</b><small>${when(c)} · ${t(c.area)}</small></span>${icon('next', 18)}`)).join('')}`; },
  compose: () => `<h2>${t('feed_new')}</h2><form data-form="post"><textarea id="post" rows="5" maxlength="500" placeholder="${t('feed_ph')}" aria-label="${t('feed_new')}">${esc(S.draft)}</textarea>${S.err ? `<p class="err" role="alert">${t(S.err)}</p>` : ''}<button type="submit" class="cta" data-a="post" data-v="">${t('feed_post')}</button></form>`,
  cancel: () => `<h2>${t('cancel_q')}</h2>${btn('cancel', S.bid, 'dark wide', t('cancel_yes'))}${btn('closesheet', '', 'ghost wide', t('cancel_no'))}`,
};

/* ---------------- render ---------------- */
let last = '', lastSheet = null;
export function render() {
  const key = S.screen + (S.screen === 'quiz' ? S.q : '') + (S.screen === 'detail' ? S.cid : '');
  const same = key === last, old = root.querySelector('.scroll'), y = same && old ? old.scrollTop : 0;
  const xs = same ? [...root.querySelectorAll('.chiprow')].map((e) => e.scrollLeft) : [];
  const f = document.activeElement, fid = root.contains(f) && f.id, pos = fid && f.selectionStart;
  const typed = same && document.getElementById('msg')?.value; // a reply arriving must not wipe what is being typed
  document.documentElement.lang = S.lang;
  root.innerHTML = SCREENS[S.screen]() + (S.sheet ? `<div class="dim" data-a="closesheet" data-v="dim"></div><section class="sheet${S.sheet === lastSheet ? ' still' : ''}" role="dialog" aria-modal="true">${btn('closesheet', '', 'round x', icon('close'), `aria-label="${t('close')}"`)}${SHEETS[S.sheet]()}</section>` : '');
  root.classList.toggle('still', same);
  if (typed) document.getElementById('msg').value = typed;
  if (S.sheet) root.firstElementChild.inert = true;
  const sc = root.querySelector('.scroll'); if (sc) sc.scrollTop = S.screen === 'chat' ? sc.scrollHeight : y;
  root.querySelectorAll('.chiprow').forEach((e, i) => { if (xs[i]) e.scrollLeft = xs[i]; });
  if (fid) { const e = document.getElementById(fid); if (e) { e.focus(); try { e.setSelectionRange(pos, pos); } catch { /* not a text field */ } } }
  if (!same) { last = key; emit('screen', key); }
  lastSheet = S.sheet;
  bindCard();
}
const set = (o) => { Object.assign(S, o); render(); };
const go = (screen, o = {}) => { S.stack.push({ screen: S.screen, q: S.q, cid: S.cid, bid: S.bid, chatWith: S.chatWith }); set({ screen, sheet: null, err: '', ...o }); };
const back = () => { if (S.sheet) return set({ sheet: null, err: '' }); const p = S.stack.pop(); if (p) return set({ ...p }); if (!['intro', 'home'].includes(S.screen)) set({ screen: 'home' }); };
/* The phone's back gesture moves inside the app instead of leaving the test. */
history.pushState({ ut: 1 }, '');
addEventListener('popstate', () => { history.pushState({ ut: 1 }, ''); if (!root.inert) { emit('tap', 'phone-back'); back(); } });

let toastTimer;
function toast(msg) { const e = document.getElementById('toast'); e.textContent = msg; e.classList.add('on'); clearTimeout(toastTimer); toastTimer = setTimeout(() => e.classList.remove('on'), 2200); }

function say(k, m) {
  const s = S; // a later reset must not receive this reply
  s.chats[k].push({ me: true, ...m }); emit('chat', k); render();
  const c = isCircle(k) && cls(k.slice(2));
  const back = { qr_first: 're_first', qr_go: 're_go', qr_go0: 're_go', qr_late: 're_late', qr_where: 'c_where' }[m.key] || 're_any';
  arrive(k, { who: back === 'c_where' ? 'host' : c ? c.people[back === 're_go' ? 1 : 0] : k, key: back }, 1100);
}
function arrive(k, m, ms) { const s = S; setTimeout(() => { if (S !== s || !s.chats[k]) return; s.chats[k].push(m); if (S.screen !== 'chat' || S.chatWith !== k) s.unread[k] = true; if (!S.sheet) render(); }, ms); }
function book(cid, date) {
  const b = { id: 'b' + (S.bookings.length + 1), cid, date, status: 'up' }, k = 'c:' + cid, c = cls(cid);
  S.bookings.push(b);
  /* Booking opens the circle. Booking the same class again keeps the same circle. */
  if (!S.chats[k]) { S.chats[k] = [...CIRCLE_SEED(c), { sys: true, key: 'ci_joined' }]; S.unread[k] = true; arrive(k, { who: c.people[2], key: 'ci_hello' }, 1500); }
  return b;
}
const pass = () => set({ di: S.di + 1 });
const openClass = (cid) => go('detail', { cid });

const ACT = {
  start: () => go('quiz', { q: 0 }), browse: () => go('home', { stack: [] }), back,
  answer: (v) => { S.ans[['mood', 'time', 'area'][S.q]] = v; if (S.q < 2) go('quiz', { q: S.q + 1 }); else { S.deck = match(); S.di = 0; S.stack = S.stack.filter((x) => x.screen !== 'quiz' && x.screen !== 'deck'); S.screen = S.stack.length ? S.stack.pop().screen : 'home'; go('deck'); } },
  pass, undo: () => set({ di: S.di - 1 }), again: () => set({ di: 0 }), like: openClass, open: openClass,
  save: (v) => { S.saved[v] = !S.saved[v]; if (S.saved[v]) emit('save', v); toast(tr(S.lang, S.saved[v] ? 'saved_toast' : 'unsaved')); render(); },
  checkout: () => set({ sheet: 'checkout', again: null, err: '' }),
  rebook: (v) => { const b = S.bookings.find((x) => x.id === v), c = cls(b.cid); const d = nextDate(c); set({ sheet: 'checkout', cid: b.cid, again: { date: d <= b.date ? addDays(b.date, 7) : d } }); },
  pay: () => { const n = document.getElementById('name').value.trim(); if (!n) return set({ err: 'pay_name_err', name: '' });
    const c = cls(S.cid), again = S.again; S.name = n; const b = book(c.id, again ? again.date : nextDate(c));
    emit('booked', c.id, { again: !!again });
    Object.assign(S, { rated: null, again: null, stack: [], screen: 'home' }); go('booked', { bid: b.id }); },
  plan: (v) => go('plan', { bid: v }), chat: (v) => { if (!S.chats[v]) S.chats[v] = [{ who: v, key: 'dm_seed' }]; S.unread[v] = false; if (isCircle(v)) emit('circle', v); go('chat', { chatWith: v }); },
  seg: (v) => set({ seg: v }), person: (v) => set({ sheet: 'person', person: v }),
  friend: (v) => { S.friends[v] = !S.friends[v]; if (S.friends[v]) { emit('friend', v); toast(tr(S.lang, 'fr_toast', { p: PEOPLE[v].n })); } render(); },
  cheer: (v) => { S.likes[v] = !S.likes[v]; render(); },
  share: (v) => { S.postCid = v; set({ screen: 'feed', stack: [{ screen: 'home' }], sheet: 'compose' }); },
  post: () => { const text = S.draft.trim(); if (!text) return set({ err: 'feed_err' }); S.posts.unshift({ id: 'me' + S.posts.length, by: 'me', cid: S.postCid || null, text, likes: 0 }); emit('post', ''); toast(tr(S.lang, 'feed_done')); set({ draft: '', postCid: null, sheet: null, err: '' }); },
  quick: (v) => say(S.chatWith, { key: v }), send: () => { const e = document.getElementById('msg'), text = e.value.trim(); if (text) { e.value = ''; say(S.chatWith, { text }); } },
  tab: (v) => { if (v === S.screen) return; set({ screen: v, stack: v === 'home' ? [] : [{ screen: 'home' }], sheet: null, ...(v === 'circles' ? { seg: 'circles' } : {}), ...(v === 'explore' ? { type: 'all', slot: 'any', query: '' } : {}) }); },
  type: (v) => set({ type: v }), slot: (v) => set({ slot: v }), reset: () => set({ type: 'all', slot: 'any', query: '' }),
  rate: (v) => { const b = S.bookings.find((x) => x.status === 'over'); b.status = 'done'; emit('rated', v); set({ rated: { id: b.id, r: v } }); },
  sheet: (v) => { S.postCid = null; set({ sheet: v, err: '' }); }, closesheet: () => set({ sheet: null, err: '' }),
  cancel: (v) => { const b = S.bookings.find((x) => x.id === v); b.status = 'canceled'; if (!circleOf(b.cid)) { delete S.chats['c:' + b.cid]; delete S.unread['c:' + b.cid]; } emit('canceled', v); S.stack = []; toast(tr(S.lang, 'canceled')); set({ screen: 'home', sheet: null }); },
  lang: (v) => set({ lang: v }),
};

/* ---------------- input ---------------- */
let dragged = false;
root.addEventListener('click', (e) => {
  if (dragged) { dragged = false; return; }
  const el = e.target.closest('[data-a]');
  if (!el) { if (!e.target.closest('input, label')) emit('miss', e.target.textContent.trim().slice(0, 40) || e.target.tagName.toLowerCase()); return; }
  emit('tap', el.dataset.a + (el.dataset.v ? ':' + el.dataset.v : ''));
  if (el.type !== 'submit') ACT[el.dataset.a](el.dataset.v);
});
root.addEventListener('submit', (e) => { e.preventDefault(); ACT[{ pay: 'pay', post: 'post', chat: 'send' }[e.target.dataset.form]](); });
root.addEventListener('input', (e) => {
  if (e.target.id === 'q' && !e.isComposing) set({ query: e.target.value });
  if (e.target.id === 'name') S.name = e.target.value;
  if (e.target.id === 'post') S.draft = e.target.value;
});
root.addEventListener('compositionend', (e) => { if (e.target.id === 'q') set({ query: e.target.value }); });
root.addEventListener('keydown', (e) => { if (e.key === 'Escape' && S.sheet) ACT.closesheet(); });

/* Swipe: left = pass, right = I'd go. The two buttons do the same. */
function bindCard() {
  const el = document.getElementById('card'); if (!el) return;
  let x0 = null, dx = 0;
  el.addEventListener('pointerdown', (e) => { x0 = e.clientX; dx = 0; dragged = false; });
  el.addEventListener('pointermove', (e) => { if (x0 === null) return; dx = e.clientX - x0; if (Math.abs(dx) > 8) { if (!dragged) el.setPointerCapture(e.pointerId); dragged = true; el.style.transition = 'none'; el.style.transform = `translateX(${dx}px) rotate(${dx / 28}deg)`; } });
  const end = () => { if (x0 === null) return; x0 = null; if (!dragged) return; setTimeout(() => { dragged = false; }, 0); el.style.transition = '';
    if (Math.abs(dx) < 90) { el.style.transform = ''; return; }
    const id = S.deck[S.di]; el.style.transform = `translateX(${Math.sign(dx) * 460}px) rotate(${Math.sign(dx) * 14}deg)`; emit('tap', (dx > 0 ? 'like:' : 'pass:') + id + ' (swipe)');
    setTimeout(() => (dx > 0 ? openClass(id) : pass()), 180); };
  el.addEventListener('pointerup', end); el.addEventListener('pointercancel', end);
}

/* ---------------- used by research.js ---------------- */
export const reset = (lang) => { S = fresh(lang); last = ''; render(); };
export const goHome = () => { document.getElementById('toast').classList.remove('on'); S.stack = []; set({ screen: 'home', sheet: null }); };
/* A plan to test with, for people who did not manage to book. */
export const ensureBooking = () => { if (!upcoming().length) { const c = cls('yoga'); S.name ||= 'Alex'; book('yoga', nextDate(c)); } };
export const classIsOver = () => { ensureBooking(); const b = upcoming()[0]; b.status = 'over'; b.date = seoulToday(); };
