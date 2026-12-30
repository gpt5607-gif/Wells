// The usability-test layer around the app: setup, tasks, questions, logging and results.
// Results stay in this browser (localStorage). Names and chat text are never recorded.
(() => {
const LANGS = Object.keys(UT.LANG), LANG_NAMES = UT.LANG;
const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => '&#' + c.charCodeAt(0) + ';');
const KEY = 'wells_ut_sessions', VER = 4; // 4 = built on the real app. Results of earlier versions are kept but not mixed in.
const box = document.getElementById('research'), bar = document.getElementById('testbar'), app = ROOT;
const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch { return []; } };
const store = (l) => { try { localStorage.setItem(KEY, JSON.stringify(l)); return true; } catch { return false; } };

/* [English, 中文, Tiếng Việt, 한국어] */
const X = {
  hello_h: ['Help us test wells', '请帮我们测试 wells', 'Giúp chúng mình thử wells', 'wells 테스트에 참여해 주셔서 고마워요'],
  hello_p: ['We are testing the app, not you. There are no wrong answers. Please say out loud what you are thinking.', '我们测试的是应用，不是你。没有对错之分，请边操作边说出你的想法。', 'Chúng mình thử ứng dụng, không phải thử bạn. Không có câu trả lời sai. Hãy nói ra điều bạn đang nghĩ.', '테스트하는 건 앱이지 여러분이 아니에요. 틀린 답은 없어요. 드는 생각을 소리 내어 말해 주세요.'],
  hello_r: ['We record taps, time, words you search for and your answers. We do not record your name, email, password or messages.', '我们会记录点击、用时、搜索词和你的回答，不会记录你的名字、邮箱、密码和聊天内容。', 'Chúng mình ghi lại thao tác chạm, thời gian, từ khóa tìm kiếm và câu trả lời. Không ghi tên, email, mật khẩu hay tin nhắn của bạn.', '누른 곳, 걸린 시간, 검색한 단어, 답변을 기록해요. 이름, 이메일, 비밀번호, 채팅 내용은 기록하지 않아요.'],
  begin: ['Start', '开始', 'Bắt đầu', '시작하기'], next: ['Next', '下一步', 'Tiếp', '다음'],
  task: ['Task {n} of 7', '任务 {n}/7', 'Nhiệm vụ {n}/7', '과제 {n}/7'], show: ['Read again', '再看一遍', 'Đọc lại', '과제 다시 보기'], done: ['I’m done', '我完成了', 'Mình xong rồi', '다 했어요'], goon: ['Keep going', '继续', 'Làm tiếp', '계속하기'],
  t1: ['You have just opened a new app. Look through the first screens until you get an idea of what it is. Then press “I’m done” at the top.', '你刚打开一个新应用。请翻看开头的几个画面，直到大概了解它是什么。然后按上方的“我完成了”。', 'Bạn vừa mở một ứng dụng mới. Hãy xem các màn hình đầu tiên cho đến khi hiểu đó là ứng dụng gì. Sau đó bấm “Mình xong rồi” ở trên.', '새로운 앱을 처음 열었어요. 어떤 앱인지 감이 올 때까지 첫 화면들을 넘겨 보세요. 다 봤으면 위의 “다 했어요”를 눌러 주세요.'],
  t2: ['Get to the home screen. You can sign up or log in. If you log in, the email and password are already filled in.', '请进入主页。可以注册，也可以直接登录。登录时邮箱和密码已经填好。', 'Hãy vào màn hình chính. Bạn có thể đăng ký hoặc đăng nhập. Nếu đăng nhập, email và mật khẩu đã được điền sẵn.', '홈 화면까지 가 보세요. 가입해도 되고, 가입 없이 로그인만 해도 돼요. 로그인 정보는 미리 채워져 있어요.'],
  t3: ['You want to sign up for a wellness program this week, just for yourself. Use the app to make a plan.', '这周你想为自己报名一个健康课程。请用这个应用定下计划。', 'Tuần này bạn muốn đăng ký một chương trình wellness cho chính mình. Hãy dùng ứng dụng để lên kế hoạch.', '이번 주에 나를 위해 어떤 웰니스 프로그램을 신청해보려고 해요. 앱으로 계획을 잡아 보세요.'],
  t4: ['You want to make a friend. Add one in the app.', '你想交朋友。请在应用里添加一位好友。', 'Bạn muốn kết bạn. Hãy thêm một người bạn trong ứng dụng.', '친구를 만들고 싶어요. 앱에서 친구를 추가해 보세요.'],
  t5: ['It is the day of your class and your train is delayed. Let the people you are going with know.', '到了上课那天，地铁晚点了。请告诉和你一起上课的人。', 'Đến ngày học, tàu của bạn bị trễ. Hãy báo cho những người đi cùng.', '클래스 가는 날인데 지하철이 늦어지고 있어요. 같이 가는 사람들에게 알려 주세요.'],
  t7: ['The class is over and you are back home. Open the app and do whatever you feel like doing. Stop whenever you want.', '课程结束，你回到了家。打开应用，想做什么就做什么，随时可以停下。', 'Lớp học đã xong và bạn về nhà. Mở ứng dụng và làm bất cứ điều gì bạn thích. Dừng lúc nào cũng được.', '클래스가 끝나고 집에 왔어요. 앱을 열고 하고 싶은 걸 자유롭게 해 보세요. 언제든 멈춰도 돼요.'],
  t6: ['You are curious about a jjimjilbang (Korean sauna) but a little nervous. Your friend Aisha has been to one. Find out what it was like.', '你对韩国汗蒸房感兴趣，但有点紧张。你的朋友 Aisha 去过。请找一找那次体验怎么样。', 'Bạn tò mò về jjimjilbang (phòng xông hơi Hàn Quốc) nhưng hơi ngại. Aisha, bạn của bạn, đã đi rồi. Hãy tìm xem Aisha thấy thế nào.', '찜질방이 궁금하지만 조금 겁이 나요. 내 친구 Aisha가 먼저 다녀왔대요. 어땠는지 알아보세요.'],
  retry: ['Start this task over', '重新做这个任务', 'Làm lại nhiệm vụ này', '이 과제 처음부터 다시 하기'], tryout: ['Try a task again', '再试一次任务', 'Thử lại một nhiệm vụ', '과제 다시 해보기'], tryout_p: ['Just for trying. Nothing is recorded.', '只是试试，不会记录。', 'Chỉ để thử. Không ghi lại gì.', '연습이라 기록되지 않아요.'], tryout_x: ['Go back', '返回', 'Quay lại', '돌아가기'],
  ph: ['A few words are enough', '写几个字就可以', 'Vài từ là đủ', '짧게 적어도 괜찮아요'], ph_none: ['If nowhere, write “none”', '如果没有，请写“没有”', 'Nếu không có, hãy viết “không”', '없었다면 “없음”이라고 적어 주세요'], need: ['Answer everything to continue.', '全部回答后才能继续。', 'Trả lời hết để tiếp tục.', '모두 답하면 다음으로 넘어갈 수 있어요.'],
  how: ['How did it go?', '完成得怎么样？', 'Kết quả thế nào?', '어떻게 됐나요?'], yes: ['I finished it', '我完成了', 'Mình làm được', '해냈어요'], no: ['I couldn’t finish', '没能完成', 'Mình không làm được', '못 했어요'],
  seq: ['How easy or hard was it?', '这个任务容易还是困难？', 'Việc này dễ hay khó?', '얼마나 쉬웠나요?'], hard: ['Very hard', '非常难', 'Rất khó', '아주 어려움'], easy: ['Very easy', '非常容易', 'Rất dễ', '아주 쉬움'],
  q_what: ['What do you think this app does? Who is it for?', '你觉得这个应用是做什么的？适合谁用？', 'Bạn nghĩ ứng dụng này để làm gì? Dành cho ai?', '이 앱은 무엇을 해주는 앱 같아요? 누구를 위한 앱일까요?'],
  q_fun: ['Finding a class was fun.', '找课程的过程很有趣。', 'Quá trình tìm lớp rất vui.', '클래스를 찾는 과정이 재밌었다.'],
  q_fit: ['I found a class that suited me.', '我找到了适合自己的课程。', 'Mình tìm được lớp hợp với mình.', '나에게 맞는 클래스를 찾았다.'],
  q_alone: ['With this app I would go to a class even if my friends are busy.', '有了这个应用，朋友没空我也会去上课。', 'Có ứng dụng này, mình vẫn sẽ đi học dù bạn bè bận.', '이 앱이 있으면 친구가 바빠도 클래스에 갈 것 같다.'],
  q_circle: ['I liked being put in a group chat with everyone who booked.', '预约后自动进入同课程的群聊，我觉得很好。', 'Mình thích việc được vào nhóm chat với những người cùng đặt lớp.', '예약한 사람끼리 단체 채팅방에 들어가는 게 마음에 들었다.'],
  q_trust: ['I would feel safe meeting the people in the circle.', '和圈子里的人见面，我会觉得安心。', 'Mình thấy yên tâm khi gặp những người trong nhóm.', '서클 사람들과 만나도 안심될 것 같다.'],
  q_again: ['I want to use this app again next week.', '下周我还想用这个应用。', 'Tuần sau mình muốn dùng lại ứng dụng này.', '다음 주에도 이 앱을 쓰고 싶다.'],
  no5: ['Not at all', '完全不同意', 'Hoàn toàn không', '전혀 아니다'], yes5: ['Very much', '非常同意', 'Rất đúng', '매우 그렇다'],
  q_miss: ['If the app could keep only one thing, what should it be?', '如果只能保留一个功能，你会选哪个？', 'Nếu chỉ giữ lại một tính năng, bạn chọn gì?', '이 앱에 딱 하나만 남긴다면 무엇이어야 할까요?'],
  o_match: ['Wells Match', 'Wells Match（匹配）', 'Wells Match (gợi ý lớp)', 'Wells Match (맞는 클래스 추천)'], o_circle: ['Group chat with people in my class', '同课程的群聊', 'Nhóm chat với người cùng lớp', '예약한 사람끼리의 서클'], o_friend: ['Friends', '朋友', 'Bạn bè', '친구'], o_feed: ['Feed', '动态', 'Bảng tin', '피드'], o_eng: ['Classes in English', '英语授课', 'Lớp bằng tiếng Anh', '영어로 듣는 클래스'], o_record: ['Badges and my week', '徽章和我的一周', 'Huy hiệu và tuần của tôi', '배지와 이번 주 기록'],
  q_friend: ['How would you explain this app to a friend?', '你会怎么向朋友介绍这个应用？', 'Bạn sẽ giới thiệu ứng dụng này với bạn bè thế nào?', '친구에게 이 앱을 어떻게 설명할래요?'], q_bad: ['Where did you get stuck or feel unsure?', '哪里让你卡住或感到不确定？', 'Chỗ nào làm bạn bị vướng hoặc không chắc chắn?', '어디에서 막히거나 망설였나요?'],
  end_h: ['Thank you!', '谢谢你！', 'Cảm ơn bạn!', '고마워요!'], end_p: ['That’s everything. Please hand the phone back, or send us your result.', '全部完成。请把手机交还给我们，或把结果发给我们。', 'Vậy là xong. Hãy đưa lại điện thoại hoặc gửi kết quả cho chúng mình.', '모두 끝났어요. 휴대폰을 돌려주거나 결과를 보내 주세요.'], send: ['Copy my result', '复制结果', 'Sao chép kết quả', '결과 복사하기'], copied: ['Copied. Paste it in a message to us.', '已复制，请粘贴发送给我们。', 'Đã sao chép. Dán vào tin nhắn gửi cho chúng mình.', '복사했어요. 메시지에 붙여넣어 보내 주세요.'], copyfail: ['Select the text below and copy it.', '请选中下面的文字并复制。', 'Hãy chọn và sao chép đoạn dưới đây.', '아래 글자를 선택해서 복사해 주세요.'],
};
let lang = 'en';
const x = (k, v = {}) => esc((X[k][LANGS.indexOf(lang)] || X[k][0]).replace(/\{(\w+)\}/g, (_, n) => v[n]));

/* Success is judged by what happened in the app, not by what the participant says. */
const TASKS = [
  { id: 't1', ko: '첫인상', q: 'q_what', setup: () => UT.fresh('splash', lang), ok: null },
  { id: 't2', ko: '홈까지 가기', setup: () => UT.fresh('intro', lang), ok: (e) => e.type === 'joined' },
  { id: 't3', ko: '프로그램 찾아 예약', setup: () => UT.home(lang), ok: (e) => e.type === 'booked' },
  { id: 't4', ko: '친구 추가', setup: () => UT.home(lang), ok: (e) => e.type === 'friend' },
  { id: 't5', ko: '늦는다고 알리기', setup: () => { UT.ensureBooking(); UT.home(lang); }, ok: (e) => e.type === 'chat' && e.label === 'circle' },
  { id: 't6', ko: '친구 후기 찾기', setup: () => { UT.ensureFriend('aisha'); UT.home(lang); }, ok: (e) => e.type === 'screen' && e.label === 'feed' },
  { id: 't7', ko: '클래스 다녀온 뒤 자유 사용', setup: () => { UT.classIsOver(); UT.home(lang); }, free: true, ok: null },
];
const LIKERT = ['q_fun', 'q_fit', 'q_circle', 'q_alone', 'q_trust', 'q_again'];
const LIKERT_KO = { q_fun: '찾는 과정이 재밌었다', q_fit: '맞는 클래스를 찾았다', q_circle: '단체 채팅방 입장이 좋았다', q_alone: '친구가 바빠도 갈 것 같다', q_trust: '만나도 안심될 것 같다', q_again: '다음 주에도 쓰고 싶다' };
const FEATS = ['o_match', 'o_circle', 'o_eng', 'o_friend', 'o_feed', 'o_record'];

let ses = null, cur = null; // cur = the running task: { def, rec, t0 }

UT.onEvent((type, label, data) => {
  if (!cur || !cur.t0) return;
  const last = cur.rec.events.at(-1);
  if (type === 'type' && last && last.type === 'type' && last.label === label) { last.data = data; return; } /* one entry per field, not per letter */
  const e = { t: Date.now() - cur.t0, type, label, ...(data ? { data } : {}) };
  cur.rec.events.push(e);
  if (cur.def.ok && cur.rec.okAt == null && cur.def.ok(e)) cur.rec.okAt = e.t;
});
const save = () => { if (ses.practice) return; const l = load().filter((s) => s.id !== ses.id); l.push(ses); if (!store(l)) alert('저장 공간이 부족해 기록을 저장하지 못했어요. 끝나고 결과 복사하기로 옮겨 주세요.'); };

function overlay(html) { app.inert = true; root(html); }
const root = (html) => { box.innerHTML = `<div class="r-in">${html}</div>`; box.hidden = false; box.scrollTop = 0; (box.querySelector('h1,h2') || box).setAttribute('tabindex', '-1'); (box.querySelector('h1,h2') || box).focus(); };
const hide = () => { box.hidden = true; box.innerHTML = ''; app.inert = false; };
const on = (sel, fn, ev = 'click') => box.querySelectorAll(sel).forEach((e) => e.addEventListener(ev, () => fn(e)));

/* ---------------- setup (moderator, Korean) ---------------- */
function setup() {
  bar.hidden = true; cur = null; ses = null;
  const n = load().length;
  overlay(`<h1>wells 사용성 테스트</h1><p>참가자 한 명당 25분쯤 걸려요. 과제 7개와 마지막 질문으로 이어집니다.</p>
    <label class="r-f"><b>참가자 번호</b><input id="pid" value="P${String(n + 1).padStart(2, '0')}" maxlength="12" autocomplete="off"></label>
    <div class="r-f"><b>참가자가 볼 언어</b><div class="r-ch" role="radiogroup" aria-label="참가자가 볼 언어">${LANGS.map((l) => `<button type="button" role="radio" aria-checked="${l === lang}" data-l="${l}">${LANG_NAMES[l]}</button>`).join('')}</div></div>
    <button type="button" class="r-cta" id="go">테스트 시작</button><button type="button" class="r-sec" id="free">과제 없이 둘러보기</button><button type="button" class="r-sec" id="try">과제 골라서 해보기 (기록 안 함)</button><button type="button" class="r-sec" id="res">결과 보기${n ? ` (${n}명)` : ''}</button>
    <p class="r-note">기록은 이 브라우저에만 저장돼요. 운영 앱의 회원과 예약에는 영향이 없어요.</p>`);
  on('[data-l]', (e) => { lang = e.dataset.l; box.querySelectorAll('[data-l]').forEach((b) => b.setAttribute('aria-checked', b === e)); });
  on('#go', () => begin(document.getElementById('pid').value.trim() || 'P'));
  on('#free', () => { UT.fresh('splash', lang); hide(); });
  on('#try', () => practice(setup));
  on('#res', results);
}

function begin(pid) {
  ses = { v: VER, id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6), pid, lang, at: new Date().toISOString(), wide: innerWidth > 480, tasks: [], end: null };
  overlay(`<h1>${x('hello_h')}</h1><p>${x('hello_p')}</p><p class="r-note">${x('hello_r')}</p><button type="button" class="r-cta" id="go">${x('begin')}</button>`);
  on('#go', () => intro(0));
}

function intro(i) {
  const def = TASKS[i];
  overlay(`<p class="r-n">${x('task', { n: i + 1 })}</p><h2>${x(def.id)}</h2><button type="button" class="r-cta" id="go">${x('begin')}</button>`);
  on('#go', () => {
    if (ses.practice) UT.fresh('intro', lang);
    def.setup();
    cur = { i, def, rec: { id: def.id, lang, events: [], okAt: null }, snap: UT.snapshot(), t0: Date.now() };
    cur.rec.events.push({ t: 0, type: 'screen', label: UT.where() });
    hide(); bar.hidden = false;
    bar.innerHTML = `<button type="button" id="tb-r"><b>${x('task', { n: i + 1 })}</b><span>${x('show')}</span></button><button type="button" id="tb-d">${x('done')}</button>`;
    document.getElementById('tb-r').onclick = () => pause(`<p class="r-n">${x('task', { n: i + 1 })}</p><h2>${x(def.id)}</h2><button type="button" class="r-cta" id="go">${x('goon')}</button>${retryBtn()}`);
    document.getElementById('tb-d').onclick = finish;
  });
}
/* A tap where nothing happens. */
ROOT.addEventListener('click', (e) => { if (!e.target.closest('[data-h],[data-t],label')) UT.emit('miss', UT.where()); });
/* Time spent reading the task again does not count as task time. */
function pause(html) { const a = Date.now(); app.inert = true; root(html); on('#go', () => { cur.t0 += Date.now() - a; hide(); }); on('#retry', () => retry(a)); }
const retryBtn = () => `<button type="button" class="r-sec" id="retry">${x('retry')}</button>`;
/* Starting over puts the app back as it was. Time and taps of the first try stay in the record, so the results are not flattered. */
function retry(since) { const t = Date.now(); cur.t0 += t - since; cur.rec.events.push({ t: t - cur.t0, type: 'restart', label: '' }); bar.hidden = false; hide(); UT.restore(cur.snap); }

function finish() {
  const { def, rec, i } = cur, a = Date.now();
  rec.ms = a - cur.t0; bar.hidden = true;
  const scale = !def.q && !def.free;
  overlay(`<h2>${scale ? x('how') : def.q ? x('q_what') : x('seq')}</h2>
    ${def.q ? `<textarea id="ans" rows="4" aria-label="${x('q_what')}" placeholder="${x('ph')}"></textarea>` : ''}
    ${scale ? `<div class="r-ch wide" data-g="said">${['yes', 'no'].map((k) => `<button type="button" aria-pressed="false" data-v="${k}">${x(k)}</button>`).join('')}</div><h2>${x('seq')}</h2>` : ''}
    ${def.q ? '' : `<div class="r-sc" data-g="seq">${[1, 2, 3, 4, 5, 6, 7].map((n) => `<button type="button" aria-pressed="false" data-v="${n}">${n}</button>`).join('')}</div><div class="r-ends"><span>1 ${x('hard')}</span><span>7 ${x('easy')}</span></div>`}
    <button type="button" class="r-cta" id="go" disabled>${x('next')}</button><button type="button" class="r-sec" id="ret">${x('goon')}</button>${retryBtn()}`);
  on('#retry', () => retry(a));
  const got = {};
  const check = () => { document.getElementById('go').disabled = !(def.q ? wrote('ans') : got.seq && (!scale || got.said)); };
  picks(got, check); on('#ans', check, 'input');
  on('#ret', () => { cur.t0 += Date.now() - a; bar.hidden = false; hide(); });
  on('#go', () => {
    if (def.q) rec.answer = document.getElementById('ans').value.trim();
    rec.said = got.said || null; rec.seq = got.seq ? +got.seq : null;
    ses.tasks.push(rec); cur = null; lang = UT.lang() || lang; ses.lang = lang; save(); if (ses.practice) return ses.practice();
    if (i < TASKS.length - 1) intro(i + 1); else questions();
  });
}
const wrote = (id) => !!document.getElementById(id).value.trim();
function picks(got, changed) { on('[data-g] button', (b) => { const g = b.parentElement; got[g.dataset.g] = b.dataset.v; g.querySelectorAll('button').forEach((o) => o.setAttribute('aria-pressed', o === b)); changed(); }); }

function questions() {
  const got = {};
  overlay(`${LIKERT.map((k) => `<h2>${x(k)}</h2><div class="r-sc" data-g="${k}">${[1, 2, 3, 4, 5].map((n) => `<button type="button" aria-pressed="false" data-v="${n}">${n}</button>`).join('')}</div><div class="r-ends"><span>1 ${x('no5')}</span><span>5 ${x('yes5')}</span></div>`).join('')}
    <h2>${x('q_miss')}</h2><div class="r-ch wide" data-g="miss">${FEATS.map((k) => `<button type="button" aria-pressed="false" data-v="${k}">${x(k)}</button>`).join('')}</div>
    <h2>${x('q_friend')}</h2><textarea id="friend" rows="3" aria-label="${x('q_friend')}" placeholder="${x('ph')}"></textarea><h2>${x('q_bad')}</h2><textarea id="bad" rows="3" aria-label="${x('q_bad')}" placeholder="${x('ph_none')}"></textarea><p class="r-note">${x('need')}</p><button type="button" class="r-cta" id="go" disabled>${x('next')}</button>`);
  const check = () => { document.getElementById('go').disabled = !(LIKERT.every((k) => got[k]) && got.miss && wrote('friend') && wrote('bad')); };
  picks(got, check); on('#friend, #bad', check, 'input');
  on('#go', () => { ses.end = { ...Object.fromEntries(LIKERT.map((k) => [k, +got[k]])), miss: got.miss, friend: document.getElementById('friend').value.trim(), bad: document.getElementById('bad').value.trim() }; save(); end(); });
}
function end() {
  overlay(`<h1>${x('end_h')}</h1><p>${x('end_p')}</p><button type="button" class="r-cta" id="copy">${x('send')}</button><p id="cp" role="status"></p><textarea id="raw" rows="4" readonly hidden></textarea><button type="button" class="r-sec" id="try">${x('tryout')}</button><button type="button" class="r-sec" id="rep">이 테스트 다시 보기</button><button type="button" class="r-sec" id="home">진행자 화면으로</button>`);
  const mine = ses; on('#try', () => practice(() => { ses = mine; end(); })); on('#rep', () => replay(mine, 0, end));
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
  const tasks = s.tasks.filter((r) => r && TASKS.some((d) => d.id === r.id)).map((r) => ({ id: r.id, lang: LANGS.includes(r.lang) ? r.lang : null, ms: num(r.ms, 0, 1e8) ?? 0, okAt: num(r.okAt, 0, 1e8), seq: num(r.seq, 1, 7), said: ['yes', 'no'].includes(r.said) ? r.said : null, answer: str(r.answer), events: (Array.isArray(r.events) ? r.events : []).slice(0, 5000).map((e) => ({ t: num(e.t, 0, 1e8) ?? 0, type: str(e.type, 20), label: str(e.label, 80), ...(e.data ? { data: { ok: !!e.data.ok, ...(e.data.q === undefined ? {} : { q: str(e.data.q, 40) }) } } : {}) })) }));
  const e = s.end, end_ = e && typeof e === 'object' ? { ...Object.fromEntries(LIKERT.map((k) => [k, num(e[k], 1, 5)])), miss: FEATS.includes(e.miss) ? e.miss : null, friend: str(e.friend), bad: str(e.bad) } : null;
  return { v: s.v === VER ? VER : 1, id: s.id, pid: str(s.pid, 12), lang: LANGS.includes(s.lang) ? s.lang : 'en', at: str(s.at, 30), wide: !!s.wide, tasks, end: end_ };
}

/* ---------------- practice: one task at a time, nothing saved ---------------- */
function practice(leave) {
  bar.hidden = true; cur = null;
  overlay(`<h1>${x('tryout')}</h1><p>${x('tryout_p')}</p>${TASKS.map((d, i) => `<button type="button" class="r-task" data-i="${i}"><b>${i + 1}</b><span>${x(d.id)}</span></button>`).join('')}<button type="button" class="r-sec" id="ret">${x('tryout_x')}</button>`);
  on('[data-i]', (b) => { ses = { practice: () => practice(leave), tasks: [] }; intro(+b.dataset.i); });
  on('#ret', leave);
}

/* ---------------- replay: runs the recorded taps through the app again (moderator, Korean) ---------------- */
function replay(s, from, leave) {
  const mine = lang, sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  cur = null; hide(); app.inert = true; bar.hidden = false; bar.classList.add('play');
  let k = from, i = 0, speed = 1, paused = false, run = 0, busy = false, said = ''; /* run: goes up whenever the running playback has to stop */
  const rec = () => s.tasks[k], def = (r) => TASKS.find((d) => d.id === r.id);
  const says = (text) => { said = text; const el = document.getElementById('pl-s'); if (el) el.textContent = text; };
  const label = (e) => (e.type === 'restart' ? '과제를 처음부터 다시 시작' : e.type === 'miss' ? '반응 없는 곳 누름 (' + (SCREEN[e.label] || e.label) + ')' : e.type === 'type' ? '글자 입력 (내용은 기록 안 함)' : tapName(e.label));
  const shown = (e) => ['tap', 'miss', 'type', 'restart'].includes(e.type);
  let snap;
  /* The app animates between screens, so wait for the button to be there. */
  async function act(e) {
    if (e.type === 'restart') { UT.restore(snap); return true; }
    if (e.type !== 'tap' && e.type !== 'type') return true;
    for (let n = 0; n < 60; n++) { if (UT.play(e)) { await drawn(); return true; } await sleep(25); }
    return false;
  }
  /* Buttons belong to one drawing of the screen, so let the app draw before the next tap. */
  const drawn = async () => { await sleep(5); for (let n = 0; n < 2; n++) await new Promise((r) => { requestAnimationFrame(r); setTimeout(r, 100); }); };
  const open = (r) => { lang = r.lang || s.lang; def(r).setup(); snap = UT.snapshot(); };
  const quit = () => { run++; UT.setFast(false); bar.hidden = true; bar.classList.remove('play'); lang = mine; UT.fresh('intro', lang); leave(); };
  /* Earlier tasks run at full speed, so the app is in the state the participant saw. */
  async function jump(n) {
    const me = ++run; k = Math.max(0, Math.min(n, s.tasks.length - 1)); i = 0; busy = true; says(k ? '앞 과제를 빠르게 넘기는 중' : '시작'); draw();
    UT.fresh('intro', lang); UT.setFast(true);
    for (let j = 0; j < k; j++) { open(s.tasks[j]); await drawn(); for (const e of s.tasks[j].events) { await act(e); if (me !== run) return; } }
    UT.setFast(false); await drawn(); if (me !== run) return;
    open(rec()); busy = false; says('시작'); if (!paused) play();
  }
  async function play() {
    const me = ++run, stop = () => me !== run;
    await sleep(1000 / speed);
    for (;;) {
      if (stop()) return;
      const r = rec(); while (i < r.events.length && !shown(r.events[i])) i++;
      if (i >= r.events.length) {
        says(`끝 · ${def(r).ok ? (r.okAt != null ? '성공' : '실패') : def(r).q ? '첫인상' : '자유 사용'}${r.seq ? ` · 쉬움 ${r.seq}/7` : ''}`);
        if (k === s.tasks.length - 1) { paused = true; draw(); says('재생이 끝났어요'); return; }
        await sleep(1800 / speed); if (!stop()) jump(k + 1); return;
      }
      const e = r.events[i], prev = r.events.slice(0, i).filter(shown).at(-1), gap = e.t - (prev ? prev.t : 0);
      if (gap > 2500) says(`${sec(gap)} 동안 머무름`); /* long pauses are cut to 2.5 seconds, the real length is shown */
      await sleep(Math.max(500, Math.min(gap, 2500)) / speed); if (stop()) return;
      says(`${sec(e.t)} · ${label(e)}`);
      const el = (e.type === 'tap' || e.type === 'type') && UT.find(e); if (el) { el.scrollIntoView({ block: 'nearest', inline: 'nearest' }); el.classList.add('tapped'); }
      await sleep(600 / speed); if (stop()) return;
      i++; if (!await act(e) && !stop()) { says('이 부분은 똑같이 재생되지 않아요'); await sleep(900 / speed); }
    }
  }
  function draw() {
    bar.innerHTML = `<div class="pl-t"><b>${esc(s.pid)} · ${k + 1}/${s.tasks.length} ${def(rec()).ko}</b><span id="pl-s" role="status">${esc(said)}</span></div><button type="button" id="pl-x">닫기</button><div class="pl-b"><button type="button" id="pl-a" ${k ? '' : 'disabled'}>이전 과제</button><button type="button" id="pl-p">${paused ? '재생' : '멈춤'}</button><button type="button" id="pl-v">${speed}배속</button><button type="button" id="pl-n" ${k < s.tasks.length - 1 ? '' : 'disabled'}>다음 과제</button></div>`;
    const click = (id, fn) => { document.getElementById(id).onclick = fn; };
    click('pl-x', quit); click('pl-a', () => jump(k - 1)); click('pl-n', () => jump(k + 1));
    click('pl-v', () => { speed = speed === 1 ? 2 : speed === 2 ? 4 : 1; draw(); });
    click('pl-p', () => { paused = !paused; draw(); if (busy) return; if (paused) run++; else if (i >= rec().events.length) jump(k === s.tasks.length - 1 ? 0 : k); else play(); });
  }
  if (!s.tasks.length) return quit();
  jump(from);
}

/* ---------------- results (moderator, Korean) ---------------- */
const median = (a) => { if (!a.length) return null; const b = [...a].sort((p, q) => p - q), m = b.length >> 1; return b.length % 2 ? b[m] : (b[m - 1] + b[m]) / 2; };
const mean = (a) => (a.length ? a.reduce((p, q) => p + q, 0) / a.length : null);
const sec = (ms) => (ms == null ? '-' : ms < 60000 ? Math.round(ms / 1000) + '초' : Math.floor(ms / 60000) + '분 ' + Math.round(ms % 60000 / 1000) + '초');
const SCREEN = { splash: '시작 화면', intro: '소개', welcome: '환영', signup: '가입', verify: '이메일 확인', login: '로그인', prefs: '취향 질문', home: '홈', discover: '탐색', match: 'Wells Match', matches: 'Wells Match 결과', detail: '프로그램', checkout: '결제', booked: '예약 완료', circles: '서클 목록', circle: '서클 채팅', friends: '친구 목록', dm: '친구 채팅', feed: '피드', me: '마이' };
const NAME = { skipSplash: '시작 화면 넘기기', nextIntro: '소개 다음', 'swipe|next': '소개 밀어서 다음', 'swipe|back': '소개 밀어서 이전', goSignup: '가입하기', goLogin: '로그인으로', signupNext: '가입 다음', verifyNext: '코드 확인', resendCode: '코드 다시 받기', togglePw: '비밀번호 보기', authBack: '뒤로', prefNext: '취향 다음', prefBack: '취향 뒤로', finishPrefs: '취향 건너뛰기', goMatch: 'Wells Match', runMatch: '매칭 시작', editMatch: '조건 바꾸기', matchBack: '뒤로', openAreaSheet: '지역 바꾸기', goBack: '뒤로', apply: '예약하기', payNow: '결제', closeCheckout: '결제 뒤로', openSelRoom: '서클 열기', goCircle: '마이로', closeSheet: '완료 창 닫기', toggleSave: '하트', 'feat.open': '오늘의 추천', findFriends: '친구 찾기', openCompose: '글쓰기', postIt: '글 올리기', closeCompose: '글쓰기 취소', sendChat: '메시지 보내기', closeChat: '채팅 닫기', fbShare: '피드에 남기기', dismissFb: '후기 카드 닫기', showMap: '지도 보기', showList: '목록 보기', openFilters: '필터', logout: '로그아웃', openEdit: '프로필 수정' };
const VERB = { 'tb.go': '탭', 'c.open': '종류', 't.pick': '종류 필터', 'p.open': '프로그램', 'pinned.open': '지도 카드', 'pin.pick': '지도 핀', 's.pick': '시간 선택', 'ct.pick': '서클/친구 전환', 'cl.open': '채팅방 열기', 'b.toggle': '친구 추가/채팅', 'b.openProg': '친구의 프로그램', 'm.add': '친구 추가', 'q.pick': '빠른 답장', 'p.toggleLike': '좋아요', 'p.openTag': '글의 프로그램', 'o.pick': '후기', 'it.toggle': '취향', 'ap.toggle': '지역', 'dc.pick': '날짜', 'tc.pick': '시간대', 'ic.pick': '관심사', 'u.open': '예약한 프로그램', 'tm.toggle': '약관', 'pm.pick': '결제 수단' };
const TAB = { Home: '홈', Discover: '탐색', Feed: '피드', Circles: '서클', Friends: '친구', Me: '마이' };
const tapName = (l) => { const [h, n] = l.split('|'); return NAME[l] || NAME[h] || (VERB[h] ? VERB[h] + (n ? ': ' + (TAB[n] || n) : '') : n || l); };
const taps = (r) => r.events.filter((e) => e.type === 'tap');

function hbar(rows, max, fmtv) { return `<div class="hb">${rows.map(([l, v, note]) => `<div title="${esc(l)}: ${v == null ? '없음' : esc(fmtv(v))}"><span>${esc(l)}</span><i><u style="width:${v == null ? 0 : Math.max(v / max * 100, v ? 1 : 0)}%"></u></i><b>${v == null ? '-' : esc(fmtv(v))}${note ? ` <small>${esc(note)}</small>` : ''}</b></div>`).join('')}</div>`; }

function results() {
  const every = load(), l = every.filter((s) => s.v === VER), older = every.length - l.length, per = (id) => l.map((s) => s.tasks.find((r) => r.id === id)).filter(Boolean);
  const judged = TASKS.filter((d) => d.ok), full = l.filter((s) => s.end);
  const rate = (a, f) => (a.length ? a.filter(f).length / a.length * 100 : null), frac = (a, f) => `${a.filter(f).length}/${a.length}명`;
  const has = (type) => (r) => r.events.some((e) => e.type === type), booked = per('t3').filter(has('booked')), after = per('t7');
  const share = (label, a, f) => [label, rate(a, f), frac(a, f)];
  const first = (d) => { const c = {}; per(d.id).forEach((r) => { const f = taps(r)[0]; if (f) { const n = tapName(f.label); c[n] = (c[n] || 0) + 1; } }); return Object.entries(c).sort((a, b) => b[1] - a[1]); };
  const quotes = (get) => l.map((s) => [s.pid, get(s)]).filter((q) => q[1]).map(([p, q]) => `<li><b>${esc(p)}</b> ${esc(q)}</li>`).join('') || '<li>아직 답변이 없어요</li>';
  overlay(`<h1>테스트 결과</h1>${l.length ? `<p>참가자 ${l.length}명, 끝까지 마친 사람 ${full.length}명${l.length < 5 ? '. 5명 미만이면 비율보다 막힌 장면을 중심으로 보세요.' : ''}</p>${older ? `<p class="r-note">흐름이 달랐던 이전 버전 기록 ${older}개는 섞지 않았어요.</p>` : ''}
    <h2>과제 성공률</h2><p class="r-note">앱에서 실제로 해냈는지로 판정해요.</p>${hbar(judged.map((d) => [d.ko, rate(per(d.id), (r) => r.okAt != null), frac(per(d.id), (r) => r.okAt != null)]), 100, (v) => Math.round(v) + '%')}
    <h2>성공까지 걸린 시간 (중앙값)</h2>${(() => { const rows = judged.map((d) => [d.ko, median(per(d.id).filter((r) => r.okAt != null).map((r) => r.okAt))]); return hbar(rows, Math.max(1, ...rows.map((r) => r[1] || 0)), sec); })()}
    <h2>쉬웠던 정도 (7점 만점 평균)</h2>${hbar(TASKS.slice(1).map((d) => [d.ko, mean(per(d.id).map((r) => r.seq).filter(Boolean))]), 7, (v) => v.toFixed(1))}
    <h2>눌러도 반응 없는 곳을 누른 횟수 (1인 평균)</h2>${(() => { const rows = TASKS.slice(1).map((d) => [d.ko, mean(per(d.id).map((r) => r.events.filter((e) => e.type === 'miss').length))]); return hbar(rows, Math.max(1, ...rows.map((r) => r[1] || 0)), (v) => v.toFixed(1) + '회'); })()}
    <h2>핵심 가치와 지속 의향</h2><p class="r-note">시키지 않아도 스스로 했는지 봐요. 위 두 줄은 예약에 성공한 사람 기준이에요.</p>${hbar([share('예약 직후 서클 열기', booked, has('circle')), share('예약 직후 첫 메시지 보내기', booked, has('chat')), share('다녀온 뒤 다시 예약', after, has('booked')), share('다녀온 뒤 친구 추가', after, has('friend')), share('다녀온 뒤 피드에 글쓰기', after, has('post'))], 100, (v) => Math.round(v) + '%')}
    <h2>마지막 질문 (5점 만점 평균)</h2>${hbar(LIKERT.map((k) => [LIKERT_KO[k], mean(full.map((s) => s.end[k]).filter(Boolean))]), 5, (v) => v.toFixed(1))}
    <h2>하나만 남긴다면</h2>${hbar(FEATS.map((k) => [X[k][3], full.filter((s) => s.end.miss === k).length]), Math.max(1, full.length), (v) => v + '명')}
    <h2>과제마다 처음 누른 곳</h2><table><tbody>${TASKS.slice(1).map((d) => `<tr><th scope="row">${d.ko}</th><td>${first(d).map(([k, n]) => `${esc(k)} ${n}명`).join('<br>') || '-'}</td></tr>`).join('')}</tbody></table>
    <h2>처음 보고 이해한 내용</h2><ul class="qs">${quotes((s) => s.tasks.find((r) => r.id === 't1')?.answer)}</ul>
    <h2>친구에게 설명한다면</h2><ul class="qs">${quotes((s) => s.end?.friend)}</ul><h2>막히거나 망설인 곳</h2><ul class="qs">${quotes((s) => s.end?.bad)}</ul>
    <h2>참가자별 기록</h2>${l.map((s) => `<details><summary>${esc(s.pid)} · ${LANG_NAMES[s.lang]} · ${esc(s.at.slice(0, 10))}${s.end ? '' : ' · 중간에 멈춤'}</summary>${s.tasks.map((r) => { const d = TASKS.find((q) => q.id === r.id); return `<p><b>${d.ko}</b> ${sec(r.ms)}${d.ok ? (r.okAt != null ? ' · 성공' : ' · 실패') : ''}${r.said === 'yes' && r.okAt == null ? ' (본인은 했다고 생각함)' : ''}${r.seq ? ` · ${r.seq}점` : ''}<br><small>${taps(r).map((e) => esc(tapName(e.label))).join(' → ') || '누른 곳 없음'}</small></p>`; }).join('')}<button type="button" class="r-sec r-rep" data-rep="${s.id}">화면으로 다시 보기</button><button type="button" class="r-del" data-del="${s.id}">${esc(s.pid)} 기록 삭제</button></details>`).join('')}
    ${EMBED ? '' : '<button type="button" class="r-cta" id="csv">엑셀용 CSV 받기</button>'}<button type="button" class="${EMBED ? 'r-cta' : 'r-sec'}" id="tsv">표로 복사하기</button><p id="tsvm" role="status"></p><textarea id="tsvt" rows="4" readonly hidden></textarea>` : '<p>아직 결과가 없어요. 테스트를 한 번 진행하거나, 참가자가 보내준 결과를 아래에 붙여넣으세요.</p>'}
    <h2>다른 휴대폰의 결과 합치기</h2><textarea id="imp" rows="3" placeholder="WELLS-UT:로 시작하는 글자를 붙여넣으세요"></textarea><p id="impm" role="status"></p><button type="button" class="r-sec" id="add">결과 추가</button><button type="button" class="r-sec" id="ret">처음 화면으로</button>`);
  box.classList.add('res');
  const leave = (fn) => () => { box.classList.remove('res'); fn(); };
  on('#ret', leave(setup)); on('#csv', csv);
  on('#tsv', async () => { const m = document.getElementById('tsvm'), text = table().map((r) => r.map((v) => plain(v).replace(/\s+/g, ' ')).join('\t')).join('\n');
    try { await navigator.clipboard.writeText(text); m.textContent = '복사했어요. 엑셀이나 구글 시트에 붙여넣으세요.'; }
    catch { const e = document.getElementById('tsvt'); e.hidden = false; e.value = text; e.select(); m.textContent = '아래 글자를 직접 복사해 주세요.'; } });
  on('#add', () => { try { const s = clean(decode(document.getElementById('imp').value)); store(load().filter((o) => o.id !== s.id).concat(s)); results(); } catch { document.getElementById('impm').textContent = '결과를 읽지 못했어요. 글자가 처음부터 끝까지 복사됐는지 확인해 주세요.'; } });
  on('[data-rep]', (b) => { box.classList.remove('res'); replay(l.find((s) => s.id === b.dataset.rep), 0, results); });
  on('[data-del]', (b) => { if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = '한 번 더 누르면 삭제돼요'; return; } store(load().filter((s) => s.id !== b.dataset.del)); results(); });
}
const EMBED = self !== top; // shown inside another page, where downloads are blocked
/* A leading = + - @ would run as a formula in a spreadsheet. */
const plain = (v) => (/^[=+\-@\t\r]/.test(String(v)) ? "'" + v : String(v));
function table() {
  const head = ['참가자', '언어', '날짜', ...TASKS.flatMap((d) => [`${d.ko} 성공`, `${d.ko} 성공까지(초)`, `${d.ko} 전체 시간(초)`, `${d.ko} 쉬움(7)`, `${d.ko} 탭 수`, `${d.ko} 빈 곳 탭`, `${d.ko} 첫 탭`]), '예약 직후 서클 열기', '예약 직후 메시지', '다시 예약', '친구 추가', '피드 글쓰기', ...LIKERT.map((k) => LIKERT_KO[k]), '하나만 남긴다면', '첫 화면 이해', '친구에게 설명', '막힌 곳'];
  const rows = load().filter((s) => s.v === VER).map((s) => { const g = (id) => s.tasks.find((r) => r.id === id), yn = (v) => (v ? 'O' : 'X'), did = (id, type) => (g(id) ? yn(g(id).events.some((e) => e.type === type)) : '');
    return [s.pid, LANG_NAMES[s.lang], s.at.slice(0, 10), ...TASKS.flatMap((d) => { const r = g(d.id); return r ? [d.ok ? yn(r.okAt != null) : '', r.okAt == null ? '' : Math.round(r.okAt / 1000), Math.round(r.ms / 1000), r.seq ?? '', taps(r).length, r.events.filter((e) => e.type === 'miss').length, taps(r)[0] ? tapName(taps(r)[0].label) : ''] : Array(7).fill(''); }), did('t3', 'circle'), did('t3', 'chat'), did('t7', 'booked'), did('t7', 'friend'), did('t7', 'post'), ...LIKERT.map((k) => s.end?.[k] ?? ''), s.end?.miss ? X[s.end.miss][3] : '', g('t1')?.answer || '', s.end?.friend || '', s.end?.bad || '']; });
  return [head, ...rows];
}
function csv() {
  const cell = (v) => '"' + plain(v).replace(/"/g, '""') + '"';
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['\ufeff' + table().map((r) => r.map(cell).join(',')).join('\r\n')], { type: 'text/csv' })); a.download = 'wells-ut-results.csv'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}

/* /ut = setup · /ut?free = just the app · /ut?p=P03&lang=zh = start straight away (remote test link) */
const qs = new URLSearchParams(location.search);
if (LANGS.includes(qs.get('lang'))) lang = qs.get('lang');
if (qs.has('free')) { UT.fresh('splash', lang); hide(); } else if (qs.get('p')) begin(qs.get('p').slice(0, 12)); else setup();

/* The keyboard: keep the message field above it (iPhones cover the page instead of making it smaller). */
const vv = window.visualViewport;
if (vv) vv.addEventListener('resize', () => { const open = vv.scale === 1 && innerWidth <= 480 && screen.height - vv.height > 260 && /^(INPUT|TEXTAREA)$/.test(document.activeElement.tagName); document.documentElement.classList.toggle('kb', open); document.documentElement.style.setProperty('--kb', open ? vv.height + 'px' : '100dvh'); if (open) scrollTo(0, 0); });
})();
