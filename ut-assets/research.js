// The usability-test layer around the app: setup, tasks, questions, logging and results.
// Results stay in this browser (localStorage). Names and chat text are never recorded.
import { LANGS, LANG_NAMES } from './data.js';
import { S, esc, onEvent, reset, render, goHome, ensureBooking, classIsOver } from './app.js';

const KEY = 'wells_ut_sessions', VER = 2; // 2 = circles. Results of the first version (choosing a buddy) are kept but not mixed in.
const box = document.getElementById('research'), bar = document.getElementById('testbar'), app = document.getElementById('app');
const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch { return []; } };
const store = (l) => { try { localStorage.setItem(KEY, JSON.stringify(l)); return true; } catch { return false; } };

/* [English, 中文, Tiếng Việt, 한국어] */
const X = {
  hello_h: ['Help us test wells', '请帮我们测试 wells', 'Giúp chúng mình thử wells', 'wells 테스트에 참여해 주셔서 고마워요'],
  hello_p: ['We are testing the app, not you. There are no wrong answers. Please say out loud what you are thinking.', '我们测试的是应用，不是你。没有对错之分，请边操作边说出你的想法。', 'Chúng mình thử ứng dụng, không phải thử bạn. Không có câu trả lời sai. Hãy nói ra điều bạn đang nghĩ.', '테스트하는 건 앱이지 여러분이 아니에요. 틀린 답은 없어요. 드는 생각을 소리 내어 말해 주세요.'],
  hello_r: ['We record taps, time and your answers. We do not record your name or messages.', '我们会记录点击、用时和你的回答，不会记录你的名字和聊天内容。', 'Chúng mình ghi lại thao tác chạm, thời gian và câu trả lời. Không ghi tên hay tin nhắn của bạn.', '누른 곳, 걸린 시간, 답변을 기록해요. 이름과 채팅 내용은 기록하지 않아요.'],
  begin: ['Start', '开始', 'Bắt đầu', '시작하기'], next: ['Next', '下一步', 'Tiếp', '다음'],
  task: ['Task {n} of 6', '任务 {n}/6', 'Nhiệm vụ {n}/6', '과제 {n}/6'], show: ['Read again', '再看一遍', 'Đọc lại', '과제 다시 보기'], done: ['I’m done', '我完成了', 'Mình xong rồi', '다 했어요'], goon: ['Keep going', '继续', 'Làm tiếp', '계속하기'],
  t1: ['Look at the first screen of an app. Don’t tap anything in it yet. When you have read it, press “I’m done”.', '请看这个应用的第一个画面，先不要点击。看完后请按“我完成了”。', 'Hãy xem màn hình đầu tiên của ứng dụng. Chưa cần chạm vào gì. Xem xong thì bấm “Mình xong rồi”.', '앱의 첫 화면을 봐 주세요. 아직 아무것도 누르지 마세요. 다 봤으면 “다 했어요”를 눌러 주세요.'],
  t2: ['Your exams are over and you are worn out. You want to do something good for yourself this week, but your friends are all busy. Use the app until you have a plan.', '考试结束了，你很疲惫。这周想为自己做点什么，但朋友们都很忙。请使用这个应用，直到定下一个计划。', 'Bạn vừa thi xong và rất mệt. Tuần này bạn muốn làm gì đó cho bản thân, nhưng bạn bè đều bận. Hãy dùng ứng dụng cho đến khi có kế hoạch.', '시험이 끝나고 많이 지쳤어요. 이번 주에 나를 위해 뭔가 하고 싶은데 친구들은 다 바빠요. 앱으로 계획을 하나 잡아 보세요.'],
  t3: ['It is the day of your class and your train is delayed. Let the people you are going with know.', '到了上课那天，地铁晚点了。请告诉和你一起上课的人。', 'Đến ngày học, tàu của bạn bị trễ. Hãy báo cho những người đi cùng.', '클래스 가는 날인데 지하철이 늦어지고 있어요. 같이 가는 사람들에게 알려 주세요.'],
  t4: ['A friend wants to try Pilates on a weekday evening. Find a class for them and keep it so you can show them later.', '有位朋友想在工作日晚上试试普拉提。请帮忙找一节课并留存下来，方便以后给朋友看。', 'Một người bạn muốn thử Pilates vào tối trong tuần. Hãy tìm một lớp và giữ lại để cho bạn ấy xem sau.', '친구가 평일 저녁에 필라테스를 해보고 싶대요. 맞는 클래스를 찾아서 나중에 보여줄 수 있게 남겨 두세요.'],
  t6: ['You are curious about a jjimjilbang (Korean sauna) but a little nervous. Find out what it was like for a student who has been.', '你对韩国汗蒸房感兴趣，但有点紧张。请找一找去过的学生是怎么说的。', 'Bạn tò mò về jjimjilbang (phòng xông hơi Hàn Quốc) nhưng hơi ngại. Hãy tìm xem một bạn sinh viên đã đi thấy thế nào.', '찜질방이 궁금하지만 조금 겁이 나요. 먼저 다녀온 유학생은 어땠는지 알아보세요.'],
  t5: ['The class is over and you are back home. Open the app and do whatever you feel like doing. Stop whenever you want.', '课程结束，你回到了家。打开应用，想做什么就做什么，随时可以停下。', 'Lớp học đã xong và bạn về nhà. Mở ứng dụng và làm bất cứ điều gì bạn thích. Dừng lúc nào cũng được.', '클래스가 끝나고 집에 왔어요. 앱을 열고 하고 싶은 걸 자유롭게 해 보세요. 언제든 멈춰도 돼요.'],
  how: ['How did it go?', '完成得怎么样？', 'Kết quả thế nào?', '어떻게 됐나요?'], yes: ['I finished it', '我完成了', 'Mình làm được', '해냈어요'], no: ['I couldn’t finish', '没能完成', 'Mình không làm được', '못 했어요'],
  seq: ['How easy or hard was it?', '这个任务容易还是困难？', 'Việc này dễ hay khó?', '얼마나 쉬웠나요?'], hard: ['Very hard', '非常难', 'Rất khó', '아주 어려움'], easy: ['Very easy', '非常容易', 'Rất dễ', '아주 쉬움'],
  q_what: ['What do you think this app does? Who is it for?', '你觉得这个应用是做什么的？适合谁用？', 'Bạn nghĩ ứng dụng này để làm gì? Dành cho ai?', '이 앱은 무엇을 해주는 앱 같아요? 누구를 위한 앱일까요?'],
  q_fun: ['Finding a match was fun.', '匹配的过程很有趣。', 'Quá trình tìm lớp phù hợp rất vui.', '나에게 맞는 클래스를 찾는 과정이 재밌었다.'],
  q_fit: ['The classes I saw suited me.', '推荐的课程适合我。', 'Các lớp được gợi ý hợp với mình.', '추천받은 클래스가 나에게 맞았다.'],
  q_alone: ['With this app I would go to a class even if my friends are busy.', '有了这个应用，朋友没空我也会去上课。', 'Có ứng dụng này, mình vẫn sẽ đi học dù bạn bè bận.', '이 앱이 있으면 친구가 바빠도 클래스에 갈 것 같다.'],
  q_circle: ['I liked being put in a group chat with everyone who booked.', '预约后自动进入同课程的群聊，我觉得很好。', 'Mình thích việc được vào nhóm chat với những người cùng đặt lớp.', '예약한 사람끼리 단체 채팅방에 들어가는 게 마음에 들었다.'],
  q_trust: ['I would feel safe meeting the people in the circle.', '和圈子里的人见面，我会觉得安心。', 'Mình thấy yên tâm khi gặp những người trong nhóm.', '서클 사람들과 만나도 안심될 것 같다.'],
  q_again: ['I want to use this app again next week.', '下周我还想用这个应用。', 'Tuần sau mình muốn dùng lại ứng dụng này.', '다음 주에도 이 앱을 쓰고 싶다.'],
  no5: ['Not at all', '完全不同意', 'Hoàn toàn không', '전혀 아니다'], yes5: ['Very much', '非常同意', 'Rất đúng', '매우 그렇다'],
  q_miss: ['If the app could keep only one thing, what should it be?', '如果只能保留一个功能，你会选哪个？', 'Nếu chỉ giữ lại một tính năng, bạn chọn gì?', '이 앱에 딱 하나만 남긴다면 무엇이어야 할까요?'],
  o_match: ['Matching by 3 questions', '3个问题匹配', 'Gợi ý qua 3 câu hỏi', '질문 3개로 추천받기'], o_circle: ['Group chat with people in my class', '同课程的群聊', 'Nhóm chat với người cùng lớp', '예약한 사람끼리의 서클'], o_friend: ['Friends', '朋友', 'Bạn bè', '친구'], o_feed: ['Feed', '动态', 'Bảng tin', '피드'], o_eng: ['Classes in English', '英语授课', 'Lớp bằng tiếng Anh', '영어로 듣는 클래스'], o_record: ['Monthly record', '每月记录', 'Ghi lại mỗi tháng', '이번 달 기록'],
  q_friend: ['How would you explain this app to a friend?', '你会怎么向朋友介绍这个应用？', 'Bạn sẽ giới thiệu ứng dụng này với bạn bè thế nào?', '친구에게 이 앱을 어떻게 설명할래요?'], q_bad: ['Where did you get stuck or feel unsure?', '哪里让你卡住或感到不确定？', 'Chỗ nào làm bạn bị vướng hoặc không chắc chắn?', '어디에서 막히거나 망설였나요?'],
  end_h: ['Thank you!', '谢谢你！', 'Cảm ơn bạn!', '고마워요!'], end_p: ['That’s everything. Please hand the phone back, or send us your result.', '全部完成。请把手机交还给我们，或把结果发给我们。', 'Vậy là xong. Hãy đưa lại điện thoại hoặc gửi kết quả cho chúng mình.', '모두 끝났어요. 휴대폰을 돌려주거나 결과를 보내 주세요.'], send: ['Copy my result', '复制结果', 'Sao chép kết quả', '결과 복사하기'], copied: ['Copied. Paste it in a message to us.', '已复制，请粘贴发送给我们。', 'Đã sao chép. Dán vào tin nhắn gửi cho chúng mình.', '복사했어요. 메시지에 붙여넣어 보내 주세요.'], copyfail: ['Select the text below and copy it.', '请选中下面的文字并复制。', 'Hãy chọn và sao chép đoạn dưới đây.', '아래 글자를 선택해서 복사해 주세요.'],
};
let lang = 'en';
const x = (k, v = {}) => esc((X[k][LANGS.indexOf(lang)] || X[k][0]).replace(/\{(\w+)\}/g, (_, n) => v[n]));

/* Success is judged by what happened in the app, not by what the participant says. */
const TASKS = [
  { id: 't1', ko: '첫인상', q: ['q_what'], look: true, ok: null },
  { id: 't2', ko: '클래스 찾고 예약', ok: (e) => e.type === 'booked' },
  { id: 't3', ko: '늦는다고 알리기', setup: () => { ensureBooking(); goHome(); }, ok: (e) => e.type === 'chat' },
  { id: 't4', ko: '필라테스 찾아 저장', setup: goHome, ok: (e) => e.type === 'save' && e.label === 'pilates' },
  { id: 't6', ko: '다녀온 사람 후기 찾기', setup: goHome, ok: (e) => e.type === 'screen' && e.label === 'feed' },
  { id: 't5', ko: '클래스 다녀온 뒤 자유 사용', setup: () => { classIsOver(); goHome(); }, free: true, ok: null },
];
const LIKERT = ['q_fun', 'q_fit', 'q_circle', 'q_alone', 'q_trust', 'q_again'];
const LIKERT_KO = { q_fun: '찾는 과정이 재밌었다', q_fit: '추천이 나에게 맞았다', q_circle: '단체 채팅방 입장이 좋았다', q_alone: '친구가 바빠도 갈 것 같다', q_trust: '만나도 안심될 것 같다', q_again: '다음 주에도 쓰고 싶다' };
const FEATS = ['o_match', 'o_circle', 'o_eng', 'o_friend', 'o_feed', 'o_record'];

let ses = null, cur = null; // cur = the running task: { def, rec, t0 }

onEvent((type, label, data) => {
  if (!cur || !cur.t0) return;
  const e = { t: Date.now() - cur.t0, type, label, ...(data ? { data } : {}) };
  cur.rec.events.push(e);
  if (cur.def.ok && cur.rec.okAt == null && cur.def.ok(e)) cur.rec.okAt = e.t;
});
const save = () => { const l = load().filter((s) => s.id !== ses.id); l.push(ses); if (!store(l)) alert('저장 공간이 부족해 기록을 저장하지 못했어요. 끝나고 결과 복사하기로 옮겨 주세요.'); };

function overlay(html) { app.inert = true; root(html); }
const root = (html) => { box.innerHTML = `<div class="r-in">${html}</div>`; box.hidden = false; box.scrollTop = 0; (box.querySelector('h1,h2') || box).setAttribute('tabindex', '-1'); (box.querySelector('h1,h2') || box).focus(); };
const hide = () => { box.hidden = true; box.innerHTML = ''; app.inert = false; };
const on = (sel, fn, ev = 'click') => box.querySelectorAll(sel).forEach((e) => e.addEventListener(ev, () => fn(e)));

/* ---------------- setup (moderator, Korean) ---------------- */
function setup() {
  bar.hidden = true; cur = null; ses = null;
  const n = load().length;
  overlay(`<h1>wells 사용성 테스트</h1><p>참가자 한 명당 20분쯤 걸려요. 과제 6개와 마지막 질문으로 이어집니다.</p>
    <label class="r-f"><b>참가자 번호</b><input id="pid" value="P${String(n + 1).padStart(2, '0')}" maxlength="12" autocomplete="off"></label>
    <div class="r-f"><b>참가자가 볼 언어</b><div class="r-ch" role="radiogroup" aria-label="참가자가 볼 언어">${LANGS.map((l) => `<button type="button" role="radio" aria-checked="${l === lang}" data-l="${l}">${LANG_NAMES[l]}</button>`).join('')}</div></div>
    <button type="button" class="r-cta" id="go">테스트 시작</button><button type="button" class="r-sec" id="free">과제 없이 둘러보기</button><button type="button" class="r-sec" id="res">결과 보기${n ? ` (${n}명)` : ''}</button>
    <p class="r-note">기록은 이 브라우저에만 저장돼요. 운영 앱의 회원과 예약에는 영향이 없어요.</p>`);
  on('[data-l]', (e) => { lang = e.dataset.l; box.querySelectorAll('[data-l]').forEach((b) => b.setAttribute('aria-checked', b === e)); });
  on('#go', () => begin(document.getElementById('pid').value.trim() || 'P'));
  on('#free', () => { reset(lang); hide(); });
  on('#res', results);
}

function begin(pid) {
  ses = { v: VER, id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6), pid, lang, at: new Date().toISOString(), wide: innerWidth > 480, tasks: [], end: null };
  reset(lang);
  overlay(`<h1>${x('hello_h')}</h1><p>${x('hello_p')}</p><p class="r-note">${x('hello_r')}</p><button type="button" class="r-cta" id="go">${x('begin')}</button>`);
  on('#go', () => intro(0));
}

function intro(i) {
  const def = TASKS[i];
  overlay(`<p class="r-n">${x('task', { n: i + 1 })}</p><h2>${x(def.id)}</h2><button type="button" class="r-cta" id="go">${x('begin')}</button>`);
  on('#go', () => {
    if (def.setup) def.setup();
    cur = { i, def, rec: { id: def.id, events: [], okAt: null }, t0: Date.now(), out: 0 };
    ses.lang = S.lang; hide(); render(); if (def.look) app.inert = true;
    cur.rec.events.push({ t: 0, type: 'screen', label: S.screen });
    bar.hidden = false;
    bar.innerHTML = `<button type="button" id="tb-r"><b>${x('task', { n: i + 1 })}</b><span>${x('show')}</span></button><button type="button" id="tb-d">${x('done')}</button>`;
    document.getElementById('tb-r').onclick = () => pause(`<p class="r-n">${x('task', { n: i + 1 })}</p><h2>${x(def.id)}</h2><button type="button" class="r-cta" id="go">${x('goon')}</button>`);
    document.getElementById('tb-d').onclick = finish;
  });
}
/* Time spent reading the task again does not count as task time. */
function pause(html) { const a = Date.now(); app.inert = true; root(html); on('#go', () => { cur.t0 += Date.now() - a; hide(); if (cur.def.look) app.inert = true; }); }

function finish() {
  const { def, rec, i } = cur, a = Date.now();
  rec.ms = a - cur.t0; bar.hidden = true;
  const scale = !def.look && !def.free;
  overlay(`<h2>${scale ? x('how') : def.look ? x('q_what') : x('seq')}</h2>
    ${def.look ? '<textarea id="ans" rows="4"></textarea>' : ''}
    ${scale ? `<div class="r-ch wide" data-g="said">${['yes', 'no'].map((k) => `<button type="button" aria-pressed="false" data-v="${k}">${x(k)}</button>`).join('')}</div><h2>${x('seq')}</h2>` : ''}
    ${def.look ? '' : `<div class="r-sc" data-g="seq">${[1, 2, 3, 4, 5, 6, 7].map((n) => `<button type="button" aria-pressed="false" data-v="${n}">${n}</button>`).join('')}</div><div class="r-ends"><span>1 ${x('hard')}</span><span>7 ${x('easy')}</span></div>`}
    <button type="button" class="r-cta" id="go" ${def.look ? '' : 'disabled'}>${x('next')}</button><button type="button" class="r-sec" id="ret">${x('goon')}</button>`);
  const got = {};
  picks(got, () => { document.getElementById('go').disabled = !(got.seq && (!scale || got.said)); });
  on('#ret', () => { cur.t0 += Date.now() - a; bar.hidden = false; hide(); if (def.look) app.inert = true; });
  on('#go', () => {
    if (def.look) rec.answer = document.getElementById('ans').value.trim();
    rec.said = got.said || null; rec.seq = got.seq ? +got.seq : null;
    ses.tasks.push(rec); cur = null; lang = S.lang; save();
    if (i < TASKS.length - 1) intro(i + 1); else questions();
  });
}
function picks(got, changed) { on('[data-g] button', (b) => { const g = b.parentElement; got[g.dataset.g] = b.dataset.v; g.querySelectorAll('button').forEach((o) => o.setAttribute('aria-pressed', o === b)); changed(); }); }

function questions() {
  const got = {};
  overlay(`${LIKERT.map((k) => `<h2>${x(k)}</h2><div class="r-sc" data-g="${k}">${[1, 2, 3, 4, 5].map((n) => `<button type="button" aria-pressed="false" data-v="${n}">${n}</button>`).join('')}</div><div class="r-ends"><span>1 ${x('no5')}</span><span>5 ${x('yes5')}</span></div>`).join('')}
    <h2>${x('q_miss')}</h2><div class="r-ch wide" data-g="miss">${FEATS.map((k) => `<button type="button" aria-pressed="false" data-v="${k}">${x(k)}</button>`).join('')}</div>
    <h2>${x('q_friend')}</h2><textarea id="friend" rows="3"></textarea><h2>${x('q_bad')}</h2><textarea id="bad" rows="3"></textarea><button type="button" class="r-cta" id="go" disabled>${x('next')}</button>`);
  picks(got, () => { document.getElementById('go').disabled = !(LIKERT.every((k) => got[k]) && got.miss); });
  on('#go', () => { ses.end = { ...Object.fromEntries(LIKERT.map((k) => [k, +got[k]])), miss: got.miss, friend: document.getElementById('friend').value.trim(), bad: document.getElementById('bad').value.trim() }; save(); end(); });
}
function end() {
  overlay(`<h1>${x('end_h')}</h1><p>${x('end_p')}</p><button type="button" class="r-cta" id="copy">${x('send')}</button><p id="cp" role="status"></p><textarea id="raw" rows="4" readonly hidden></textarea><button type="button" class="r-sec" id="home">진행자 화면으로</button>`);
  on('#copy', async () => { const code = encode(ses), cp = document.getElementById('cp');
    try { await navigator.clipboard.writeText(code); cp.textContent = X.copied[LANGS.indexOf(lang)]; }
    catch { const r = document.getElementById('raw'); r.hidden = false; r.value = code; r.select(); cp.textContent = X.copyfail[LANGS.indexOf(lang)]; } });
  on('#home', () => { history.replaceState(history.state, '', location.pathname); setup(); });
}
const encode = (s) => 'WELLS-UT:' + btoa(Array.from(new TextEncoder().encode(JSON.stringify(s)), (b) => String.fromCharCode(b)).join(""));
const decode = (c) => JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(c.replace(/\s/g, '').replace(/^WELLS-UT:/, '')), (ch) => ch.charCodeAt(0))));
/* Pasted results come from other phones: rebuild them field by field instead of trusting them. */
function clean(s) {
  const str = (v, n = 2000) => String(v ?? '').slice(0, n), num = (v, lo, hi) => (Number.isFinite(v) && v >= lo && v <= hi ? v : null);
  if (!s || !/^[a-z0-9]{6,24}$/.test(s.id) || !Array.isArray(s.tasks)) throw new Error('bad result');
  const tasks = s.tasks.filter((r) => r && TASKS.some((d) => d.id === r.id)).map((r) => ({ id: r.id, ms: num(r.ms, 0, 1e8) ?? 0, okAt: num(r.okAt, 0, 1e8), seq: num(r.seq, 1, 7), said: ['yes', 'no'].includes(r.said) ? r.said : null, answer: str(r.answer), events: (Array.isArray(r.events) ? r.events : []).slice(0, 5000).map((e) => ({ t: num(e.t, 0, 1e8) ?? 0, type: str(e.type, 20), label: str(e.label, 80), ...(e.data ? { data: { again: !!e.data.again } } : {}) })) }));
  const e = s.end, end_ = e && typeof e === 'object' ? { ...Object.fromEntries(LIKERT.map((k) => [k, num(e[k], 1, 5)])), miss: FEATS.includes(e.miss) ? e.miss : null, friend: str(e.friend), bad: str(e.bad) } : null;
  return { v: s.v === VER ? VER : 1, id: s.id, pid: str(s.pid, 12), lang: LANGS.includes(s.lang) ? s.lang : 'en', at: str(s.at, 30), wide: !!s.wide, tasks, end: end_ };
}

/* ---------------- results (moderator, Korean) ---------------- */
const median = (a) => { if (!a.length) return null; const b = [...a].sort((p, q) => p - q), m = b.length >> 1; return b.length % 2 ? b[m] : (b[m - 1] + b[m]) / 2; };
const mean = (a) => (a.length ? a.reduce((p, q) => p + q, 0) / a.length : null);
const sec = (ms) => (ms == null ? '-' : ms < 60000 ? Math.round(ms / 1000) + '초' : Math.floor(ms / 60000) + '분 ' + Math.round(ms % 60000 / 1000) + '초');
const NAME = { 'start': '매칭 시작', 'start:home': '매칭 시작 (홈)', 'start:after': '매칭 다시 (클래스 후)', 'browse': '둘러보기', 'tab:home': '홈 탭', 'tab:explore': '클래스 탭', 'tab:circles': '서클 탭', 'tab:feed': '피드 탭', 'sheet:compose': '글쓰기', 'tab:me': '마이 탭', 'back': '뒤로', 'phone-back': '휴대폰 뒤로가기' };
const VERB = { chat: '서클·메시지 열기', person: '사람 프로필', friend: '친구 추가', seg: '서클/친구 전환', cheer: '응원', share: '피드에 남기기', quick: '빠른 답장', send: '메시지 보내기', checkout: '예약하기', pay: '예약 확정', post: '글 올리기', plan: '일정 보기', open: '클래스 카드', type: '종류 필터', slot: '시간 필터', save: '하트', rate: '후기 버튼', answer: '질문 답변', like: '가고 싶어요', pass: '다른 거 볼래요' };
const tapName = (l) => NAME[l] || (VERB[l.split(':')[0]] ? VERB[l.split(':')[0]] : l);
const taps = (r) => r.events.filter((e) => e.type === 'tap');

function hbar(rows, max, fmtv) { return `<div class="hb">${rows.map(([l, v, note]) => `<div title="${esc(l)}: ${v == null ? '없음' : esc(fmtv(v))}"><span>${esc(l)}</span><i><u style="width:${v == null ? 0 : Math.max(v / max * 100, v ? 1 : 0)}%"></u></i><b>${v == null ? '-' : esc(fmtv(v))}${note ? ` <small>${esc(note)}</small>` : ''}</b></div>`).join('')}</div>`; }

function results() {
  const every = load(), l = every.filter((s) => s.v === VER), older = every.length - l.length, per = (id) => l.map((s) => s.tasks.find((r) => r.id === id)).filter(Boolean);
  const judged = TASKS.filter((d) => d.ok), full = l.filter((s) => s.end);
  const rate = (a, f) => (a.length ? a.filter(f).length / a.length * 100 : null), frac = (a, f) => `${a.filter(f).length}/${a.length}명`;
  const has = (type) => (r) => r.events.some((e) => e.type === type), booked = per('t2').filter(has('booked')), t5 = per('t5');
  const share = (label, a, f) => [label, rate(a, f), frac(a, f)];
  const first = (d) => { const c = {}; per(d.id).forEach((r) => { const f = taps(r)[0]; if (f) { const n = tapName(f.label); c[n] = (c[n] || 0) + 1; } }); return Object.entries(c).sort((a, b) => b[1] - a[1]); };
  const quotes = (get) => l.map((s) => [s.pid, get(s)]).filter((q) => q[1]).map(([p, q]) => `<li><b>${esc(p)}</b> ${esc(q)}</li>`).join('') || '<li>아직 답변이 없어요</li>';
  overlay(`<h1>테스트 결과</h1>${l.length ? `<p>참가자 ${l.length}명, 끝까지 마친 사람 ${full.length}명${l.length < 5 ? '. 5명 미만이면 비율보다 막힌 장면을 중심으로 보세요.' : ''}</p>${older ? `<p class="r-note">버디를 직접 고르던 이전 버전 기록 ${older}개는 섞지 않았어요.</p>` : ''}
    <h2>과제 성공률</h2><p class="r-note">앱에서 실제로 해냈는지로 판정해요.</p>${hbar(judged.map((d) => [d.ko, rate(per(d.id), (r) => r.okAt != null), frac(per(d.id), (r) => r.okAt != null)]), 100, (v) => Math.round(v) + '%')}
    <h2>성공까지 걸린 시간 (중앙값)</h2>${(() => { const rows = judged.map((d) => [d.ko, median(per(d.id).filter((r) => r.okAt != null).map((r) => r.okAt))]); return hbar(rows, Math.max(1, ...rows.map((r) => r[1] || 0)), sec); })()}
    <h2>쉬웠던 정도 (7점 만점 평균)</h2>${hbar(TASKS.slice(1).map((d) => [d.ko, mean(per(d.id).map((r) => r.seq).filter(Boolean))]), 7, (v) => v.toFixed(1))}
    <h2>눌러도 반응 없는 곳을 누른 횟수 (1인 평균)</h2>${(() => { const rows = TASKS.slice(1).map((d) => [d.ko, mean(per(d.id).map((r) => r.events.filter((e) => e.type === 'miss').length))]); return hbar(rows, Math.max(1, ...rows.map((r) => r[1] || 0)), (v) => v.toFixed(1) + '회'); })()}
    <h2>핵심 가치와 지속 의향</h2><p class="r-note">시키지 않아도 스스로 했는지 봐요. 위 두 줄은 예약에 성공한 사람 기준이에요.</p>${hbar([share('예약 직후 서클 열기', booked, has('circle')), share('예약 직후 첫 메시지 보내기', booked, has('chat')), share('다녀온 뒤 다시 예약', t5, has('booked')), share('다녀온 뒤 친구 추가', t5, has('friend')), share('다녀온 뒤 피드에 글쓰기', t5, has('post'))], 100, (v) => Math.round(v) + '%')}
    <h2>마지막 질문 (5점 만점 평균)</h2>${hbar(LIKERT.map((k) => [LIKERT_KO[k], mean(full.map((s) => s.end[k]).filter(Boolean))]), 5, (v) => v.toFixed(1))}
    <h2>하나만 남긴다면</h2>${hbar(FEATS.map((k) => [X[k][3], full.filter((s) => s.end.miss === k).length]), Math.max(1, full.length), (v) => v + '명')}
    <h2>과제마다 처음 누른 곳</h2><table><tbody>${TASKS.slice(1).map((d) => `<tr><th scope="row">${d.ko}</th><td>${first(d).map(([k, n]) => `${esc(k)} ${n}명`).join('<br>') || '-'}</td></tr>`).join('')}</tbody></table>
    <h2>첫 화면을 보고 이해한 내용</h2><ul class="qs">${quotes((s) => s.tasks.find((r) => r.id === 't1')?.answer)}</ul>
    <h2>친구에게 설명한다면</h2><ul class="qs">${quotes((s) => s.end?.friend)}</ul><h2>막히거나 망설인 곳</h2><ul class="qs">${quotes((s) => s.end?.bad)}</ul>
    <h2>참가자별 기록</h2>${l.map((s) => `<details><summary>${esc(s.pid)} · ${LANG_NAMES[s.lang]} · ${esc(s.at.slice(0, 10))}${s.end ? '' : ' · 중간에 멈춤'}</summary>${s.tasks.map((r) => { const d = TASKS.find((q) => q.id === r.id); return `<p><b>${d.ko}</b> ${sec(r.ms)}${d.ok ? (r.okAt != null ? ' · 성공' : ' · 실패') : ''}${r.said === 'yes' && r.okAt == null ? ' (본인은 했다고 생각함)' : ''}${r.seq ? ` · ${r.seq}점` : ''}<br><small>${taps(r).map((e) => esc(tapName(e.label))).join(' → ') || '누른 곳 없음'}</small></p>`; }).join('')}<button type="button" class="r-del" data-del="${s.id}">${esc(s.pid)} 기록 삭제</button></details>`).join('')}
    ${EMBED ? '' : '<button type="button" class="r-cta" id="csv">엑셀용 CSV 받기</button>'}<button type="button" class="${EMBED ? 'r-cta' : 'r-sec'}" id="tsv">표로 복사하기</button><p id="tsvm" role="status"></p><textarea id="tsvt" rows="4" readonly hidden></textarea>` : '<p>아직 결과가 없어요. 테스트를 한 번 진행하거나, 참가자가 보내준 결과를 아래에 붙여넣으세요.</p>'}
    <h2>다른 휴대폰의 결과 합치기</h2><textarea id="imp" rows="3" placeholder="WELLS-UT:로 시작하는 글자를 붙여넣으세요"></textarea><p id="impm" role="status"></p><button type="button" class="r-sec" id="add">결과 추가</button><button type="button" class="r-sec" id="ret">처음 화면으로</button>`);
  box.classList.add('res');
  const leave = (fn) => () => { box.classList.remove('res'); fn(); };
  on('#ret', leave(setup)); on('#csv', csv);
  on('#tsv', async () => { const m = document.getElementById('tsvm'), text = table().map((r) => r.map((v) => plain(v).replace(/\s+/g, ' ')).join('\t')).join('\n');
    try { await navigator.clipboard.writeText(text); m.textContent = '복사했어요. 엑셀이나 구글 시트에 붙여넣으세요.'; }
    catch { const e = document.getElementById('tsvt'); e.hidden = false; e.value = text; e.select(); m.textContent = '아래 글자를 직접 복사해 주세요.'; } });
  on('#add', () => { try { const s = clean(decode(document.getElementById('imp').value)); store(load().filter((o) => o.id !== s.id).concat(s)); results(); } catch { document.getElementById('impm').textContent = '결과를 읽지 못했어요. 글자가 처음부터 끝까지 복사됐는지 확인해 주세요.'; } });
  on('[data-del]', (b) => { if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = '한 번 더 누르면 삭제돼요'; return; } store(load().filter((s) => s.id !== b.dataset.del)); results(); });
}
const EMBED = self !== top; // shown inside another page, where downloads are blocked
/* A leading = + - @ would run as a formula in a spreadsheet. */
const plain = (v) => (/^[=+\-@\t\r]/.test(String(v)) ? "'" + v : String(v));
function table() {
  const head = ['참가자', '언어', '날짜', ...TASKS.flatMap((d) => [`${d.ko} 성공`, `${d.ko} 성공까지(초)`, `${d.ko} 전체 시간(초)`, `${d.ko} 쉬움(7)`, `${d.ko} 탭 수`, `${d.ko} 빈 곳 탭`, `${d.ko} 첫 탭`]), '예약 직후 서클 열기', '예약 직후 메시지', '다시 예약', '친구 추가', '피드 글쓰기', ...LIKERT.map((k) => LIKERT_KO[k]), '하나만 남긴다면', '첫 화면 이해', '친구에게 설명', '막힌 곳'];
  const rows = load().filter((s) => s.v === VER).map((s) => { const g = (id) => s.tasks.find((r) => r.id === id), yn = (v) => (v ? 'O' : 'X'), did = (id, type) => (g(id) ? yn(g(id).events.some((e) => e.type === type)) : '');
    return [s.pid, LANG_NAMES[s.lang], s.at.slice(0, 10), ...TASKS.flatMap((d) => { const r = g(d.id); return r ? [d.ok ? yn(r.okAt != null) : '', r.okAt == null ? '' : Math.round(r.okAt / 1000), Math.round(r.ms / 1000), r.seq ?? '', taps(r).length, r.events.filter((e) => e.type === 'miss').length, taps(r)[0] ? tapName(taps(r)[0].label) : ''] : Array(7).fill(''); }), did('t2', 'circle'), did('t2', 'chat'), did('t5', 'booked'), did('t5', 'friend'), did('t5', 'post'), ...LIKERT.map((k) => s.end?.[k] ?? ''), s.end?.miss ? X[s.end.miss][3] : '', g('t1')?.answer || '', s.end?.friend || '', s.end?.bad || '']; });
  return [head, ...rows];
}
function csv() {
  const cell = (v) => '"' + plain(v).replace(/"/g, '""') + '"';
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['\ufeff' + table().map((r) => r.map(cell).join(',')).join('\r\n')], { type: 'text/csv' })); a.download = 'wells-ut-results.csv'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}

/* /ut = setup · /ut?free = just the app · /ut?p=P03&lang=zh = start straight away (remote test link) */
const qs = new URLSearchParams(location.search);
if (LANGS.includes(qs.get('lang'))) lang = qs.get('lang');
reset(lang);
if (qs.has('free')) hide(); else if (qs.get('p')) begin(qs.get('p').slice(0, 12)); else setup();
