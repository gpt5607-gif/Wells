// Sample content for the usability-test build (/ut). Nothing here is a real class, person or studio.
export const LANGS = ['en', 'zh', 'vi', 'ko'];
export const LANG_NAMES = { en: 'English', zh: '中文', vi: 'Tiếng Việt', ko: '한국어' };

export const PEOPLE = {
  mei: { n: 'Mei', from: 'cn', uni: 'Kookmin Univ.', line: 'pl_first' },
  minh: { n: 'Minh', from: 'vn', uni: 'Korea Univ.', line: 'pl_coffee' },
  aisha: { n: 'Aisha', from: 'id', uni: 'Sookmyung Univ.', line: 'pl_first' },
  lucas: { n: 'Lucas', from: 'br', uni: 'Hanyang Univ.', line: 'pl_coffee' },
  omar: { n: 'Omar', from: 'eg', uni: 'Yonsei Univ.', line: 'pl_friends' },
  sofia: { n: 'Sofia', from: 'es', uni: 'Hongik Univ.', line: 'pl_quiet' },
  priya: { n: 'Priya', from: 'in', uni: 'Sogang Univ.', line: 'pl_friends' },
  jonas: { n: 'Jonas', from: 'de', uni: 'SNU', line: 'pl_quiet' },
};

export const AREAS = ['seongbuk', 'sinchon', 'seongsu', 'gangnam'];
export const MOODS = ['stress', 'move', 'people', 'korean'];
export const TIMES = ['eve', 'morn', 'aft', 'any'];

// day: 0 = Sunday. mins: rough door-to-door minutes from AREAS, in that order (sample values).
export const CLASSES = [
  { id: 'yoga', type: 'yoga', area: 'a_seongbuk', day: 2, time: '19:00', slot: 'eve', dur: 60, moods: ['stress'], mins: [15, 35, 30, 45], host: 'Emma', people: ['mei', 'priya', 'jonas'], alone: [6, 8] },
  { id: 'tea', type: 'meditate', area: 'a_jongno', day: 6, time: '14:00', slot: 'aft', dur: 75, moods: ['stress', 'korean'], mins: [20, 25, 30, 40], host: 'Sora', people: ['sofia', 'minh'], alone: [5, 8] },
  { id: 'jjim', type: 'spa', area: 'a_yongsan', day: 0, time: '15:00', slot: 'aft', dur: 120, moods: ['stress', 'people', 'korean'], mins: [35, 25, 30, 35], host: 'Hana', people: ['aisha', 'mei'], alone: [7, 10] },
  { id: 'run', type: 'run', area: 'a_seongsu', day: 6, time: '09:00', slot: 'morn', dur: 90, moods: ['move', 'people'], mins: [30, 35, 10, 20], host: 'Daniel', people: ['lucas', 'minh', 'omar'], alone: [9, 12] },
  { id: 'pilates', type: 'pilates', area: 'a_hongdae', day: 3, time: '19:30', slot: 'eve', dur: 50, moods: ['move', 'stress'], mins: [35, 10, 30, 45], host: 'Yuna', people: ['sofia', 'aisha'], alone: [4, 6] },
  { id: 'hike', type: 'hike', area: 'a_bukhansan', day: 0, time: '08:00', slot: 'morn', dur: 180, moods: ['move', 'people', 'korean'], mins: [25, 50, 45, 60], host: 'Chris', people: ['jonas', 'omar', 'minh'], alone: [6, 10] },
  { id: 'defense', type: 'defense', area: 'a_sinchon', day: 4, time: '19:00', slot: 'eve', dur: 75, moods: ['move'], mins: [30, 10, 25, 40], host: 'Coach Kim', people: ['priya', 'lucas'], alone: [5, 8] },
  { id: 'stretch', type: 'yoga', area: 'a_itaewon', day: 5, time: '18:30', slot: 'eve', dur: 60, moods: ['stress', 'people'], mins: [35, 30, 20, 25], host: 'Jiwoo', people: ['lucas', 'aisha', 'sofia'], alone: [7, 10] },
];
export const TYPES = ['yoga', 'pilates', 'run', 'hike', 'meditate', 'spa', 'defense'];

// Same rule as priceOf() in api/_lib/app.js: first class 15,000, then 25,000, 10% off with a buddy.
export const PRICE = 25000, TRIAL = 15000;
export const priceOf = (first, buddy) => { const base = first ? TRIAL : PRICE; return base - (buddy ? base * 0.1 : 0); };

// key: [English, 中文, Tiếng Việt, 한국어]
export const T = {
  intro_h: ['Never go to a class alone in Seoul', '在首尔，\n上课不再一个人', 'Ở Seoul, không còn phải đi tập một mình', '서울에서 운동,\n이제 혼자 가지 마세요'],
  intro_p: ['Answer 3 quick questions. We’ll find a class in English and another student to go with.', '回答3个小问题，我们帮你找到英语授课的课程，还有一起去的同学。', 'Trả lời 3 câu hỏi nhanh. Chúng mình sẽ tìm lớp học bằng tiếng Anh và một bạn sinh viên đi cùng.', '질문 3개에 답하면 영어로 듣는 클래스와 같이 갈 유학생을 찾아드려요.'],
  intro_cta: ['Find my match', '开始匹配', 'Tìm lớp cho mình', '나에게 맞는 클래스 찾기'],
  intro_browse: ['Just look around', '先随便看看', 'Xem qua trước', '먼저 둘러볼게요'],

  q_mood: ['How are you feeling this week?', '这周感觉怎么样？', 'Tuần này bạn thấy thế nào?', '이번 주, 어떤 상태예요?'],
  m_stress: ['Tired. I need to unwind', '很累，想放松一下', 'Mệt, cần thư giãn', '지쳤어요. 좀 쉬고 싶어요'],
  m_move: ['Restless. I want to move', '坐不住，想动一动', 'Bứt rứt, muốn vận động', '몸이 근질근질해요'],
  m_people: ['A bit lonely. I want to meet people', '有点孤单，想认识人', 'Hơi cô đơn, muốn gặp mọi người', '조금 외로워요. 사람을 만나고 싶어요'],
  m_korean: ['Curious. Show me something Korean', '好奇，想体验韩国文化', 'Tò mò, muốn thử điều gì đó rất Hàn', '한국다운 걸 해보고 싶어요'],
  q_time: ['When are you usually free?', '你一般什么时候有空？', 'Bạn thường rảnh khi nào?', '보통 언제 시간이 돼요?'],
  t_eve: ['Weekday evenings', '工作日晚上', 'Tối trong tuần', '평일 저녁'],
  t_morn: ['Weekend mornings', '周末上午', 'Sáng cuối tuần', '주말 오전'],
  t_aft: ['Weekend afternoons', '周末下午', 'Chiều cuối tuần', '주말 오후'],
  t_any: ['Any time works', '都可以', 'Lúc nào cũng được', '언제든 괜찮아요'],
  q_area: ['Where will you leave from?', '你从哪里出发？', 'Bạn xuất phát từ đâu?', '어디에서 출발해요?'],
  o_seongbuk: ['Seongbuk (Kookmin, Korea Univ.)', '城北（国民大、高丽大）', 'Seongbuk (Kookmin, Korea Univ.)', '성북 (국민대, 고려대)'],
  o_sinchon: ['Sinchon & Hongdae (Yonsei, Hongik)', '新村、弘大（延世、弘益）', 'Sinchon, Hongdae (Yonsei, Hongik)', '신촌·홍대 (연세대, 홍익대)'],
  o_seongsu: ['Seongsu & Wangsimni (Hanyang)', '圣水、往十里（汉阳大）', 'Seongsu, Wangsimni (Hanyang)', '성수·왕십리 (한양대)'],
  o_gangnam: ['Gangnam & Gwanak (SNU)', '江南、冠岳（首尔大）', 'Gangnam, Gwanak (SNU)', '강남·관악 (서울대)'],
  n_seongbuk: ['Seongbuk', '城北', 'Seongbuk', '성북'], n_sinchon: ['Sinchon', '新村', 'Sinchon', '신촌'], n_seongsu: ['Seongsu', '圣水', 'Seongsu', '성수'], n_gangnam: ['Gangnam', '江南', 'Gangnam', '강남'],

  deck_h: ['{n} classes for you', '为你找到{n}个课程', '{n} lớp dành cho bạn', '나에게 맞는 클래스 {n}개'],
  deck_edit: ['Change answers', '修改答案', 'Sửa câu trả lời', '답변 바꾸기'],
  deck_pass: ['Not this one', '换一个', 'Không hợp', '다른 거 볼래요'],
  deck_like: ['I’d go', '想去', 'Mình muốn đi', '가고 싶어요'],
  deck_undo: ['Bring back the last one', '返回上一个', 'Xem lại lớp trước', '방금 넘긴 클래스 다시 보기'],
  deck_end_h: ['That’s all of them', '已经看完了', 'Hết rồi', '여기까지예요'],
  deck_end_p: ['Look again, or change an answer to see different classes.', '可以再看一遍，或修改答案看看别的课程。', 'Xem lại, hoặc sửa câu trả lời để thấy lớp khác.', '다시 보거나, 답변을 바꾸면 다른 클래스가 나와요.'],
  deck_again: ['Look again', '再看一遍', 'Xem lại', '다시 보기'],
  why: ['Why this fits you', '为什么适合你', 'Vì sao hợp với bạn', '이래서 잘 맞아요'],
  w_stress: ['Slow and calming', '节奏慢，能放松', 'Chậm rãi, thư giãn', '천천히 쉬어가는 시간'],
  w_move: ['Gets you moving', '让身体动起来', 'Vận động cơ thể', '몸을 제대로 움직여요'],
  w_people: ['Made for chatting and meeting people', '方便聊天、认识新朋友', 'Dễ trò chuyện và làm quen', '이야기 나누며 친해지기 좋아요'],
  w_korean: ['A very Korean experience', '地道的韩国体验', 'Trải nghiệm rất Hàn Quốc', '한국에서만 할 수 있는 경험'],
  w_time: ['When you’re free', '正好是你有空的时间', 'Đúng lúc bạn rảnh', '시간이 되는 날이에요'],
  w_mins: ['About {m} min from {a}', '从{a}出发约{m}分钟', 'Cách {a} khoảng {m} phút', '{a}에서 약 {m}분'],
  w_alone: ['{x} of {y} are coming alone', '{y}人中有{x}人独自参加', '{x}/{y} người đi một mình', '{y}명 중 {x}명이 혼자 와요'],
  with_going: ['{p} is going and wants company', '{p}也要去，正在找同伴', '{p} sẽ đi và đang tìm bạn đi cùng', '{p}님이 같이 갈 사람을 찾고 있어요'],

  who_h: ['Who do you want to go with?', '想和谁一起去？', 'Bạn muốn đi cùng ai?', '누구와 같이 갈까요?'],
  who_p: ['You meet at the entrance, and the host is there too.', '在门口见面，主办人也会在场。', 'Gặp nhau ở cửa, có cả người hướng dẫn.', '입구에서 만나고, 호스트도 함께 있어요.'],
  who_me: ['Just me', '我自己去', 'Mình đi một mình', '혼자 갈게요'],
  who_me_p: ['The host will welcome you', '主办人会迎接你', 'Người hướng dẫn sẽ đón bạn', '호스트가 맞이해 드려요'],
  who_off: ['10% off together', '结伴立减10%', 'Giảm 10% khi đi cùng', '같이 가면 10% 할인'],
  pl_first: ['First time too. Let’s walk in together', '我也是第一次，一起进去吧', 'Mình cũng lần đầu, vào cùng nhau nhé', '저도 처음이에요. 같이 들어가요'],
  pl_coffee: ['Up for coffee after?', '结束后喝杯咖啡？', 'Xong đi cà phê không?', '끝나고 커피 어때요?'],
  pl_friends: ['New here and looking for friends', '刚来首尔，想交朋友', 'Mới đến, muốn tìm bạn', '서울이 처음이라 친구를 찾아요'],
  pl_quiet: ['I’m a bit quiet, but friendly', '我有点安静，但很好相处', 'Mình hơi ít nói nhưng thân thiện', '낯을 가리지만 친해지면 달라요'],
  good_h: ['Good to know', '参加前须知', 'Cần biết trước', '미리 알아두세요'],
  g_lang: ['Taught in English', '英语授课', 'Dạy bằng tiếng Anh', '영어로 진행해요'],
  g_level: ['Beginners welcome', '零基础也可以', 'Người mới đều được', '처음이어도 괜찮아요'],
  g_meet: ['Meet at', '集合地点', 'Điểm hẹn', '만나는 곳'], g_bring: ['Bring', '需要带', 'Mang theo', '준비물'], g_host: ['Host', '主办人', 'Người hướng dẫn', '호스트'],
  mins: ['{m} min', '{m}分钟', '{m} phút', '{m}분'],
  first_price: ['First class price', '首次体验价', 'Giá buổi đầu', '첫 클래스 가격'], price: ['Class price', '课程价格', 'Giá lớp', '클래스 가격'],
  book_pick: ['Choose who to go with', '选择同伴', 'Chọn người đi cùng', '같이 갈 사람 고르기'],
  book_with: ['Book with {p}', '和{p}一起预约', 'Đặt chỗ cùng {p}', '{p}님과 예약하기'], book_solo: ['Book for one', '预约1人', 'Đặt 1 chỗ', '혼자 예약하기'],
  book_see: ['You’re booked. See your plan', '已预约，查看安排', 'Đã đặt. Xem kế hoạch', '예약했어요. 일정 보기'],
  save: ['Save', '收藏', 'Lưu', '저장'], saved: ['Saved', '已收藏', 'Đã lưu', '저장됨'], unsaved: ['Removed from saved', '已取消收藏', 'Đã bỏ lưu', '저장을 취소했어요'],
  saved_toast: ['Saved. Find it in My page', '已收藏，可在“我的”中查看', 'Đã lưu. Xem ở mục Của tôi', '저장했어요. 마이에서 볼 수 있어요'],

  pay_h: ['Check and book', '确认并预约', 'Kiểm tra và đặt', '확인하고 예약하기'],
  pay_name: ['Your first name', '你的名字', 'Tên của bạn', '이름'], pay_name_p: ['So {p} knows who to look for', '方便{p}找到你', 'Để {p} biết tìm ai', '{p}님이 알아볼 수 있게요'],
  pay_name_err: ['Type your first name to book.', '请先输入名字。', 'Nhập tên để đặt chỗ.', '예약하려면 이름을 적어주세요.'],
  pay_off: ['Going together', '结伴优惠', 'Đi cùng nhau', '같이 가기 할인'], pay_total: ['Total', '合计', 'Tổng cộng', '총 금액'],
  pay_note: ['This is a test. No money is charged.', '这是测试，不会真的扣款。', 'Đây là bản thử. Bạn không bị trừ tiền.', '테스트라서 실제로 결제되지 않아요.'],
  pay_cta: ['Book for {w}', '支付{w}并预约', 'Đặt chỗ {w}', '{w} 예약하기'],
  done_h: ['You and {p} are going!', '你和{p}约好了！', 'Bạn và {p} sẽ đi cùng nhau!', '{p}님과 같이 가요!'], done_h1: ['You’re going!', '预约成功！', 'Bạn đã có chỗ!', '예약했어요!'],
  done_say: ['Say hi to {p}', '和{p}打个招呼', 'Chào {p}', '{p}님에게 인사하기'], done_home: ['Go to home', '回到首页', 'Về trang chủ', '홈으로'],

  tab_home: ['Home', '首页', 'Trang chủ', '홈'], tab_explore: ['Classes', '课程', 'Lớp học', '클래스'], tab_chats: ['Chats', '聊天', 'Trò chuyện', '채팅'], tab_me: ['My page', '我的', 'Của tôi', '마이'],
  back: ['Back', '返回', 'Quay lại', '뒤로'], close: ['Close', '关闭', 'Đóng', '닫기'],
  home_hi: ['Hi, {n}', '你好，{n}', 'Chào {n}', '{n}님, 안녕하세요'], home_hi0: ['What would feel good this week?', '这周想做点什么？', 'Tuần này bạn muốn làm gì?', '이번 주, 뭐 하면 좋을까요?'],
  home_next: ['Your next class', '下一节课', 'Lớp sắp tới', '다음 클래스'], plan_view: ['See plan', '查看安排', 'Xem kế hoạch', '일정 보기'], msg_p: ['Message {p}', '给{p}发消息', 'Nhắn {p}', '{p}님에게 메시지'],
  home_match_h: ['Find a class and someone to go with', '找课程，也找同伴', 'Tìm lớp và bạn đi cùng', '클래스와 같이 갈 사람 찾기'], home_match_p: ['3 questions, less than a minute', '3个问题，不到1分钟', '3 câu hỏi, chưa đến 1 phút', '질문 3개, 1분이면 돼요'],
  home_soon: ['Coming up soon', '即将开始', 'Sắp diễn ra', '곧 시작하는 클래스'], see_all: ['See all', '查看全部', 'Xem tất cả', '전체 보기'],
  d_today: ['Today', '今天', 'Hôm nay', '오늘'], d_1: ['Tomorrow', '明天', 'Ngày mai', '내일'], d_n: ['In {n} days', '{n}天后', '{n} ngày nữa', '{n}일 뒤'],

  exp_ph: ['Search a class or area', '搜索课程或地区', 'Tìm lớp hoặc khu vực', '클래스나 지역 검색'], all: ['All', '全部', 'Tất cả', '전체'], any_time: ['Any time', '不限时间', 'Mọi lúc', '모든 시간'],
  exp_none: ['No class like that yet.', '还没有这样的课程。', 'Chưa có lớp như vậy.', '아직 그런 클래스가 없어요.'], exp_reset: ['Show all classes', '显示全部课程', 'Hiện tất cả', '전체 클래스 보기'],
  going_n: ['{n} looking for company', '{n}人在找同伴', '{n} người tìm bạn đi cùng', '{n}명이 같이 갈 사람을 찾아요'],

  chats_none: ['Book a class with someone and you can chat here.', '和别人一起预约后，可以在这里聊天。', 'Đặt lớp cùng ai đó để trò chuyện tại đây.', '누군가와 클래스를 예약하면 여기서 대화할 수 있어요.'],
  chat_ph: ['Write a message', '输入消息', 'Viết tin nhắn', '메시지 쓰기'], send: ['Send', '发送', 'Gửi', '보내기'], host: ['Host', '主办人', 'Người hướng dẫn', '호스트'],
  c_seed: ['Hi! I’m {p}. Want to meet 10 minutes early at the entrance?', '你好！我是{p}。要不要提前10分钟在门口见？', 'Chào! Mình là {p}. Gặp ở cửa sớm 10 phút nhé?', '안녕하세요! {p}예요. 10분 일찍 입구에서 만날까요?'],
  c_seedh: ['Hi! I’m {p}, your host. Message me if you need anything.', '你好！我是主办人{p}，有问题可以发消息给我。', 'Chào! Mình là {p}, người hướng dẫn. Cần gì cứ nhắn nhé.', '안녕하세요! 호스트 {p}예요. 궁금한 게 있으면 말해주세요.'],
  c_reply: ['Got it, thanks for telling me! See you at the entrance.', '收到，谢谢告诉我！门口见。', 'Ok, cảm ơn đã báo! Gặp ở cửa nhé.', '알겠어요, 알려줘서 고마워요! 입구에서 봐요.'],
  c_again: ['That was fun! Same time next week?', '很开心！下周同一时间再去？', 'Vui quá! Tuần sau cùng giờ nhé?', '재밌었어요! 다음 주 같은 시간에 또 갈까요?'],
  qr_ok: ['Sounds good!', '好的！', 'Được đó!', '좋아요!'], qr_late: ['I’m running late', '我会晚一点到', 'Mình đến trễ một chút', '조금 늦을 것 같아요'], qr_where: ['Where exactly?', '具体在哪里？', 'Chính xác ở đâu?', '정확히 어디예요?'],
  c_where: ['Meet here: {w}', '在这里见：{w}', 'Gặp ở đây: {w}', '여기서 만나요: {w}'],

  after_h: ['How was it with {p}?', '和{p}一起感觉怎么样？', 'Đi cùng {p} thế nào?', '{p}님과 함께한 클래스, 어땠어요?'], after_h1: ['How was the class?', '这节课怎么样？', 'Lớp học thế nào?', '클래스 어땠어요?'],
  r_love: ['Loved it', '很喜欢', 'Rất thích', '정말 좋았어요'], r_ok: ['It was OK', '还可以', 'Tạm ổn', '괜찮았어요'], r_no: ['Not for me', '不适合我', 'Không hợp', '저랑 안 맞았어요'],
  stamp_got: ['Added to your month', '已记入本月记录', 'Đã thêm vào tháng này', '이번 달 기록에 남겼어요'],
  stamp_p: ['{n} of 4 classes this month', '本月已完成{n}/4节', '{n}/4 lớp trong tháng này', '이번 달 4번 중 {n}번 다녀왔어요'],
  again_cta: ['Go again with {p}', '和{p}再去一次', 'Đi tiếp cùng {p}', '{p}님과 또 가기'], again_cta1: ['Go again next week', '下周再去', 'Tuần sau đi tiếp', '다음 주에 또 가기'], again_new: ['Try something new', '试试别的', 'Thử lớp khác', '새로운 클래스 찾기'],
  no_p: ['Thanks. Answer again and we’ll look for a better fit.', '谢谢。重新回答，我们帮你找更合适的。', 'Cảm ơn. Trả lời lại để tìm lớp hợp hơn nhé.', '알려줘서 고마워요. 다시 답하면 더 잘 맞는 걸 찾아볼게요.'],

  me_month: ['This month', '本月记录', 'Tháng này', '이번 달'], me_saved: ['Saved classes', '收藏的课程', 'Lớp đã lưu', '저장한 클래스'], me_saved0: ['Tap the heart on a class to keep it here.', '点击课程上的爱心，就会保存在这里。', 'Chạm vào trái tim để lưu lớp ở đây.', '클래스의 하트를 누르면 여기에 모여요.'],
  me_plans: ['Upcoming', '即将参加', 'Sắp tới', '예정된 클래스'], me_plans0: ['Nothing booked yet.', '还没有预约。', 'Chưa đặt lớp nào.', '아직 예약한 클래스가 없어요.'], me_lang: ['Language', '语言', 'Ngôn ngữ', '언어'],
  plan_h: ['Your plan', '你的安排', 'Kế hoạch của bạn', '내 일정'], plan_with: ['Going with', '同伴', 'Đi cùng', '같이 가는 사람'], cancel: ['Cancel booking', '取消预约', 'Hủy đặt chỗ', '예약 취소'], cancel_q: ['Cancel this class?', '要取消这节课吗？', 'Hủy lớp này?', '이 클래스를 취소할까요?'], cancel_yes: ['Yes, cancel', '确定取消', 'Có, hủy', '네, 취소할게요'], cancel_no: ['Keep it', '保留', 'Giữ lại', '그대로 둘게요'], canceled: ['Booking canceled', '已取消预约', 'Đã hủy', '예약을 취소했어요'],

  k_yoga: ['Yoga', '瑜伽', 'Yoga', '요가'], k_pilates: ['Pilates', '普拉提', 'Pilates', '필라테스'], k_run: ['Running', '跑步', 'Chạy bộ', '러닝'], k_hike: ['Hiking', '徒步', 'Leo núi', '등산'], k_meditate: ['Meditation', '冥想', 'Thiền', '명상'], k_spa: ['Spa', '汗蒸', 'Spa', '찜질방'], k_defense: ['Self-defense', '防身术', 'Tự vệ', '호신술'],
  a_seongbuk: ['Seongbuk', '城北', 'Seongbuk', '성북'], a_jongno: ['Jongno', '钟路', 'Jongno', '종로'], a_yongsan: ['Yongsan', '龙山', 'Yongsan', '용산'], a_seongsu: ['Seongsu', '圣水', 'Seongsu', '성수'], a_hongdae: ['Hongdae', '弘大', 'Hongdae', '홍대'], a_bukhansan: ['Bukhansan', '北汉山', 'Bukhansan', '북한산'], a_sinchon: ['Sinchon', '新村', 'Sinchon', '신촌'], a_itaewon: ['Itaewon', '梨泰院', 'Itaewon', '이태원'],
  f_cn: ['China', '中国', 'Trung Quốc', '중국'], f_vn: ['Vietnam', '越南', 'Việt Nam', '베트남'], f_id: ['Indonesia', '印度尼西亚', 'Indonesia', '인도네시아'], f_br: ['Brazil', '巴西', 'Brazil', '브라질'], f_eg: ['Egypt', '埃及', 'Ai Cập', '이집트'], f_es: ['Spain', '西班牙', 'Tây Ban Nha', '스페인'], f_in: ['India', '印度', 'Ấn Độ', '인도'], f_de: ['Germany', '德国', 'Đức', '독일'],

  c_yoga: ['Slow Yoga After Class', '下课后的舒缓瑜伽', 'Yoga chậm sau giờ học', '수업 끝나고 느린 요가'], c_tea: ['Temple Tea & Meditation', '寺院茶与冥想', 'Trà và thiền ở chùa', '사찰 차와 명상'], c_jjim: ['Your First Jjimjilbang', '第一次汗蒸房', 'Lần đầu đi jjimjilbang', '첫 찜질방 체험'], c_run: ['Easy Run & Coffee', '轻松跑步配咖啡', 'Chạy nhẹ và cà phê', '가볍게 달리고 커피'], c_pilates: ['Beginner Mat Pilates', '零基础垫上普拉提', 'Pilates thảm cho người mới', '처음 하는 매트 필라테스'], c_hike: ['Bukhansan Morning Hike', '北汉山晨间徒步', 'Leo núi Bukhansan buổi sáng', '북한산 아침 등산'], c_defense: ['Self-defense Basics', '防身术入门', 'Tự vệ cơ bản', '호신술 기초'], c_stretch: ['Stretch & Meet Night', '拉伸交友夜', 'Tối giãn cơ và làm quen', '스트레칭하고 친해지는 밤'],
  l_yoga: ['Studio entrance, 2F', '教室门口，2楼', 'Cửa phòng tập, tầng 2', '스튜디오 2층 입구'], l_tea: ['Temple main gate', '寺院正门', 'Cổng chính của chùa', '사찰 정문'], l_jjim: ['Front desk, 1F', '1楼前台', 'Quầy lễ tân, tầng 1', '1층 안내 데스크'], l_run: ['In front of the café', '咖啡店门口', 'Trước quán cà phê', '카페 앞'], l_pilates: ['Studio entrance, 3F', '教室门口，3楼', 'Cửa phòng tập, tầng 3', '스튜디오 3층 입구'], l_hike: ['Trailhead gate', '登山口', 'Cổng đường leo núi', '등산로 입구'], l_defense: ['Gym entrance, B1', '健身馆门口，地下1层', 'Cửa phòng tập, tầng B1', '체육관 지하 1층 입구'], l_stretch: ['Studio entrance, 4F', '教室门口，4楼', 'Cửa phòng tập, tầng 4', '스튜디오 4층 입구'],
  b_clothes: ['Comfortable clothes', '舒适的衣服', 'Quần áo thoải mái', '편한 옷'], b_none: ['Nothing. Clothes and towels are there', '什么都不用带，有衣服和毛巾', 'Không cần gì, có sẵn đồ và khăn', '빈손으로 오세요. 옷과 수건이 있어요'], b_run: ['Running shoes', '跑鞋', 'Giày chạy', '운동화'], b_hike: ['Warm layers, shoes with grip, water', '保暖衣物、防滑鞋、水', 'Áo ấm, giày chống trượt, nước', '따뜻한 옷, 미끄럼 없는 신발, 물'],
};
export const BRING = { yoga: 'b_clothes', tea: 'b_clothes', jjim: 'b_none', run: 'b_run', pilates: 'b_clothes', hike: 'b_hike', defense: 'b_clothes', stretch: 'b_clothes' };
