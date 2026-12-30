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
  { id: 'yoga', type: 'yoga', area: 'a_seongbuk', day: 2, time: '19:00', slot: 'eve', dur: 60, moods: ['stress'], mins: [15, 35, 30, 45], host: 'Emma', people: ['mei', 'priya', 'jonas', 'aisha', 'lucas'], alone: [4, 5] },
  { id: 'tea', type: 'meditate', area: 'a_jongno', day: 6, time: '14:00', slot: 'aft', dur: 75, moods: ['stress', 'korean'], mins: [20, 25, 30, 40], host: 'Sora', people: ['minh', 'sofia', 'omar', 'mei'], alone: [3, 4] },
  { id: 'jjim', type: 'spa', area: 'a_yongsan', day: 0, time: '15:00', slot: 'aft', dur: 120, moods: ['stress', 'people', 'korean'], mins: [35, 25, 30, 35], host: 'Hana', people: ['aisha', 'mei', 'lucas', 'priya', 'minh', 'sofia'], alone: [4, 6] },
  { id: 'run', type: 'run', area: 'a_seongsu', day: 6, time: '09:00', slot: 'morn', dur: 90, moods: ['move', 'people'], mins: [30, 35, 10, 20], host: 'Daniel', people: ['lucas', 'minh', 'omar', 'jonas', 'sofia'], alone: [5, 5] },
  { id: 'pilates', type: 'pilates', area: 'a_hongdae', day: 3, time: '19:30', slot: 'eve', dur: 50, moods: ['move', 'stress'], mins: [35, 10, 30, 45], host: 'Yuna', people: ['sofia', 'aisha', 'priya', 'mei'], alone: [3, 4] },
  { id: 'hike', type: 'hike', area: 'a_bukhansan', day: 0, time: '08:00', slot: 'morn', dur: 180, moods: ['move', 'people', 'korean'], mins: [25, 50, 45, 60], host: 'Chris', people: ['jonas', 'omar', 'minh', 'lucas', 'aisha'], alone: [3, 5] },
  { id: 'defense', type: 'defense', area: 'a_sinchon', day: 4, time: '19:00', slot: 'eve', dur: 75, moods: ['move'], mins: [30, 10, 25, 40], host: 'Coach Kim', people: ['priya', 'lucas', 'mei', 'jonas'], alone: [3, 4] },
  { id: 'stretch', type: 'yoga', area: 'a_itaewon', day: 5, time: '18:30', slot: 'eve', dur: 60, moods: ['stress', 'people'], mins: [35, 30, 20, 25], host: 'Jiwoo', people: ['lucas', 'aisha', 'sofia', 'minh', 'omar', 'priya'], alone: [5, 6] },
];
export const TYPES = ['yoga', 'pilates', 'run', 'hike', 'meditate', 'spa', 'defense'];

// First class 15,000, then 25,000, as in the live app. No buddy discount here: nobody picks a buddy, a booking joins the class circle.
export const PRICE = 25000, TRIAL = 15000;

// The circle (group chat of everyone who booked a class) before you join. who: person id, or 'host'.
export const CIRCLE_SEED = (c) => [{ who: 'host', key: 'ci_host' }, { who: c.people[0], key: 'ci_first' }, { who: c.people[1], key: 'ci_early' }];

export const POSTS = [
  { id: 'f1', by: 'aisha', cid: 'jjim', ago: 3, text: 'po_jjim', likes: 21 },
  { id: 'f2', by: 'lucas', cid: 'run', ago: 6, text: 'po_run', likes: 12 },
  { id: 'f3', by: 'mei', cid: 'yoga', ago: 20, text: 'po_yoga', likes: 17 },
  { id: 'f4', by: 'jonas', cid: 'hike', ago: 26, text: 'po_hike', likes: 9 },
  { id: 'f5', by: 'sofia', cid: 'pilates', ago: 49, text: 'po_pilates', likes: 8 },
];

// key: [English, 中文, Tiếng Việt, 한국어]
export const T = {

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

  book_see: ['You’re booked. See your plan', '已预约，查看安排', 'Đã đặt. Xem kế hoạch', '예약했어요. 일정 보기'],
  save: ['Save', '收藏', 'Lưu', '저장'], saved: ['Saved', '已收藏', 'Đã lưu', '저장됨'], unsaved: ['Removed from saved', '已取消收藏', 'Đã bỏ lưu', '저장을 취소했어요'],
  saved_toast: ['Saved. Find it in My page', '已收藏，可在“我的”中查看', 'Đã lưu. Xem ở mục Của tôi', '저장했어요. 마이에서 볼 수 있어요'],

  pay_h: ['Check and book', '确认并预约', 'Kiểm tra và đặt', '확인하고 예약하기'],
  pay_name: ['Your first name', '你的名字', 'Tên của bạn', '이름'],
  pay_name_err: ['Type your first name to book.', '请先输入名字。', 'Nhập tên để đặt chỗ.', '예약하려면 이름을 적어주세요.'],

  pay_note: ['This is a test. No money is charged.', '这是测试，不会真的扣款。', 'Đây là bản thử. Bạn không bị trừ tiền.', '테스트라서 실제로 결제되지 않아요.'],
  pay_cta: ['Book for {w}', '支付{w}并预约', 'Đặt chỗ {w}', '{w} 예약하기'],

 done_home: ['Go to home', '回到首页', 'Về trang chủ', '홈으로'],

  tab_home: ['Home', '首页', 'Trang chủ', '홈'], tab_explore: ['Classes', '课程', 'Lớp học', '클래스'], tab_me: ['My page', '我的', 'Của tôi', '마이'],
  back: ['Back', '返回', 'Quay lại', '뒤로'], close: ['Close', '关闭', 'Đóng', '닫기'],
  home_hi: ['Hi, {n}', '你好，{n}', 'Chào {n}', '{n}님, 안녕하세요'], home_hi0: ['What would feel good this week?', '这周想做点什么？', 'Tuần này bạn muốn làm gì?', '이번 주, 뭐 하면 좋을까요?'],
  home_next: ['Your next class', '下一节课', 'Lớp sắp tới', '다음 클래스'], plan_view: ['See plan', '查看安排', 'Xem kế hoạch', '일정 보기'],
 home_match_p: ['3 questions, less than a minute', '3个问题，不到1分钟', '3 câu hỏi, chưa đến 1 phút', '질문 3개, 1분이면 돼요'],
  home_soon: ['Coming up soon', '即将开始', 'Sắp diễn ra', '곧 시작하는 클래스'], see_all: ['See all', '查看全部', 'Xem tất cả', '전체 보기'],
  d_today: ['Today', '今天', 'Hôm nay', '오늘'], d_1: ['Tomorrow', '明天', 'Ngày mai', '내일'], d_n: ['In {n} days', '{n}天后', '{n} ngày nữa', '{n}일 뒤'],

  exp_ph: ['Search a class or area', '搜索课程或地区', 'Tìm lớp hoặc khu vực', '클래스나 지역 검색'], all: ['All', '全部', 'Tất cả', '전체'], any_time: ['Any time', '不限时间', 'Mọi lúc', '모든 시간'],
  exp_none: ['No class like that yet.', '还没有这样的课程。', 'Chưa có lớp như vậy.', '아직 그런 클래스가 없어요.'], exp_reset: ['Show all classes', '显示全部课程', 'Hiện tất cả', '전체 클래스 보기'],

  chat_ph: ['Write a message', '输入消息', 'Viết tin nhắn', '메시지 쓰기'], send: ['Send', '发送', 'Gửi', '보내기'], host: ['Host', '主办人', 'Người hướng dẫn', '호스트'],

 qr_late: ['I’m running late', '我会晚一点到', 'Mình đến trễ một chút', '조금 늦을 것 같아요'], qr_where: ['Where exactly?', '具体在哪里？', 'Chính xác ở đâu?', '정확히 어디예요?'],
  c_where: ['Meet here: {w}', '在这里见：{w}', 'Gặp ở đây: {w}', '여기서 만나요: {w}'],

  r_love: ['Loved it', '很喜欢', 'Rất thích', '정말 좋았어요'], r_ok: ['It was OK', '还可以', 'Tạm ổn', '괜찮았어요'], r_no: ['Not for me', '不适合我', 'Không hợp', '저랑 안 맞았어요'],
  stamp_got: ['Added to your month', '已记入本月记录', 'Đã thêm vào tháng này', '이번 달 기록에 남겼어요'],
  stamp_p: ['{n} of 4 classes this month', '本月已完成{n}/4节', '{n}/4 lớp trong tháng này', '이번 달 4번 중 {n}번 다녀왔어요'],
 again_new: ['Try something new', '试试别的', 'Thử lớp khác', '새로운 클래스 찾기'],
  no_p: ['Thanks. Answer again and we’ll look for a better fit.', '谢谢。重新回答，我们帮你找更合适的。', 'Cảm ơn. Trả lời lại để tìm lớp hợp hơn nhé.', '알려줘서 고마워요. 다시 답하면 더 잘 맞는 걸 찾아볼게요.'],

  me_month: ['This month', '本月记录', 'Tháng này', '이번 달'], me_saved: ['Saved classes', '收藏的课程', 'Lớp đã lưu', '저장한 클래스'], me_saved0: ['Tap the heart on a class to keep it here.', '点击课程上的爱心，就会保存在这里。', 'Chạm vào trái tim để lưu lớp ở đây.', '클래스의 하트를 누르면 여기에 모여요.'],
  me_plans: ['Upcoming', '即将参加', 'Sắp tới', '예정된 클래스'], me_plans0: ['Nothing booked yet.', '还没有预约。', 'Chưa đặt lớp nào.', '아직 예약한 클래스가 없어요.'], me_lang: ['Language', '语言', 'Ngôn ngữ', '언어'],
  plan_h: ['Your plan', '你的安排', 'Kế hoạch của bạn', '내 일정'], cancel: ['Cancel booking', '取消预约', 'Hủy đặt chỗ', '예약 취소'], cancel_q: ['Cancel this class?', '要取消这节课吗？', 'Hủy lớp này?', '이 클래스를 취소할까요?'], cancel_yes: ['Yes, cancel', '确定取消', 'Có, hủy', '네, 취소할게요'], cancel_no: ['Keep it', '保留', 'Giữ lại', '그대로 둘게요'], canceled: ['Booking canceled', '已取消预约', 'Đã hủy', '예약을 취소했어요'],

  k_yoga: ['Yoga', '瑜伽', 'Yoga', '요가'], k_pilates: ['Pilates', '普拉提', 'Pilates', '필라테스'], k_run: ['Running', '跑步', 'Chạy bộ', '러닝'], k_hike: ['Hiking', '徒步', 'Leo núi', '등산'], k_meditate: ['Meditation', '冥想', 'Thiền', '명상'], k_spa: ['Spa', '汗蒸', 'Spa', '찜질방'], k_defense: ['Self-defense', '防身术', 'Tự vệ', '호신술'],
  a_seongbuk: ['Seongbuk', '城北', 'Seongbuk', '성북'], a_jongno: ['Jongno', '钟路', 'Jongno', '종로'], a_yongsan: ['Yongsan', '龙山', 'Yongsan', '용산'], a_seongsu: ['Seongsu', '圣水', 'Seongsu', '성수'], a_hongdae: ['Hongdae', '弘大', 'Hongdae', '홍대'], a_bukhansan: ['Bukhansan', '北汉山', 'Bukhansan', '북한산'], a_sinchon: ['Sinchon', '新村', 'Sinchon', '신촌'], a_itaewon: ['Itaewon', '梨泰院', 'Itaewon', '이태원'],
  f_cn: ['China', '中国', 'Trung Quốc', '중국'], f_vn: ['Vietnam', '越南', 'Việt Nam', '베트남'], f_id: ['Indonesia', '印度尼西亚', 'Indonesia', '인도네시아'], f_br: ['Brazil', '巴西', 'Brazil', '브라질'], f_eg: ['Egypt', '埃及', 'Ai Cập', '이집트'], f_es: ['Spain', '西班牙', 'Tây Ban Nha', '스페인'], f_in: ['India', '印度', 'Ấn Độ', '인도'], f_de: ['Germany', '德国', 'Đức', '독일'],

  c_yoga: ['Slow Yoga After Class', '下课后的舒缓瑜伽', 'Yoga chậm sau giờ học', '수업 끝나고 느린 요가'], c_tea: ['Temple Tea & Meditation', '寺院茶与冥想', 'Trà và thiền ở chùa', '사찰 차와 명상'], c_jjim: ['Your First Jjimjilbang', '第一次汗蒸房', 'Lần đầu đi jjimjilbang', '첫 찜질방 체험'], c_run: ['Easy Run & Coffee', '轻松跑步配咖啡', 'Chạy nhẹ và cà phê', '가볍게 달리고 커피'], c_pilates: ['Beginner Mat Pilates', '零基础垫上普拉提', 'Pilates thảm cho người mới', '처음 하는 매트 필라테스'], c_hike: ['Bukhansan Morning Hike', '北汉山晨间徒步', 'Leo núi Bukhansan buổi sáng', '북한산 아침 등산'], c_defense: ['Self-defense Basics', '防身术入门', 'Tự vệ cơ bản', '호신술 기초'], c_stretch: ['Stretch & Meet Night', '拉伸交友夜', 'Tối giãn cơ và làm quen', '스트레칭하고 친해지는 밤'],
  l_yoga: ['Studio entrance, 2F', '教室门口，2楼', 'Cửa phòng tập, tầng 2', '스튜디오 2층 입구'], l_tea: ['Temple main gate', '寺院正门', 'Cổng chính của chùa', '사찰 정문'], l_jjim: ['Front desk, 1F', '1楼前台', 'Quầy lễ tân, tầng 1', '1층 안내 데스크'], l_run: ['In front of the café', '咖啡店门口', 'Trước quán cà phê', '카페 앞'], l_pilates: ['Studio entrance, 3F', '教室门口，3楼', 'Cửa phòng tập, tầng 3', '스튜디오 3층 입구'], l_hike: ['Trailhead gate', '登山口', 'Cổng đường leo núi', '등산로 입구'], l_defense: ['Gym entrance, B1', '健身馆门口，地下1层', 'Cửa phòng tập, tầng B1', '체육관 지하 1층 입구'], l_stretch: ['Studio entrance, 4F', '教室门口，4楼', 'Cửa phòng tập, tầng 4', '스튜디오 4층 입구'],
  b_clothes: ['Comfortable clothes', '舒适的衣服', 'Quần áo thoải mái', '편한 옷'], b_none: ['Nothing. Clothes and towels are there', '什么都不用带，有衣服和毛巾', 'Không cần gì, có sẵn đồ và khăn', '빈손으로 오세요. 옷과 수건이 있어요'], b_run: ['Running shoes', '跑鞋', 'Giày chạy', '운동화'], b_hike: ['Warm layers, shoes with grip, water', '保暖衣物、防滑鞋、水', 'Áo ấm, giày chống trượt, nước', '따뜻한 옷, 미끄럼 없는 신발, 물'],
  /* circles, friends, feed */
  intro_h: ['Book a class in Seoul, get a group to go with', '在首尔预约课程，\n认识一起去的伙伴', 'Đặt lớp ở Seoul, có ngay hội đi cùng', '클래스를 예약하면\n같이 갈 친구들이 생겨요'],
  intro_p: ['Answer 3 quick questions and pick a class in English. Everyone who books it joins one group chat.', '回答3个小问题，选一节英语授课的课程。预约同一节课的人会进入同一个群聊。', 'Trả lời 3 câu hỏi và chọn lớp dạy bằng tiếng Anh. Ai đặt cùng lớp sẽ vào chung một nhóm chat.', '질문 3개에 답하고 영어로 듣는 클래스를 골라요. 같은 클래스를 예약한 사람끼리 단체 채팅방이 열려요.'],
  home_match_h: ['Find a class that fits you', '找到适合你的课程', 'Tìm lớp hợp với bạn', '나에게 맞는 클래스 찾기'],
  tab_circles: ['Circles', '圈子', 'Nhóm', '서클'], tab_feed: ['Feed', '动态', 'Bảng tin', '피드'], seg_friends: ['Friends', '朋友', 'Bạn bè', '친구'],
  ci_n: ['{n} people booked', '已有{n}人预约', '{n} người đã đặt', '{n}명이 예약했어요'], ci_with: ['{a}, {b} and {n} more', '{a}、{b}等{t}人', '{a}, {b} và {n} người nữa', '{a}, {b}님 외 {n}명'],
  ci_h: ['Your circle for this class', '这节课的圈子', 'Nhóm của lớp này', '이 클래스의 서클'], ci_p: ['Book and you join their group chat right away. The host is in it too.', '预约后立即加入他们的群聊，主办人也在里面。', 'Đặt chỗ là vào nhóm chat của họ ngay. Người hướng dẫn cũng ở đó.', '예약하면 바로 이 사람들의 단체 채팅방에 들어가요. 호스트도 함께 있어요.'],
  book: ['Book', '预约', 'Đặt chỗ', '예약하기'], pay_name_p: ['Your circle sees this name', '圈子里的人会看到这个名字', 'Nhóm sẽ thấy tên này', '서클 사람들에게 보이는 이름이에요'],
  done_h: ['You’re in! Meet your circle', '预约成功！认识一下你的圈子', 'Xong rồi! Gặp nhóm của bạn nhé', '예약 완료! 서클에 들어왔어요'], done_open: ['Say hi to the circle', '去圈子打个招呼', 'Chào cả nhóm', '서클에 인사하기'], ci_open: ['Open circle', '打开圈子', 'Mở nhóm', '서클 열기'],
  ci_mem: ['{n} people and the host', '{n}人和主办人', '{n} người và người hướng dẫn', '{n}명과 호스트'], ci_joined: ['{p} joined the circle', '{p}加入了圈子', '{p} đã vào nhóm', '{p}님이 서클에 들어왔어요'], you: ['You', '你', 'Bạn', '나'],
  ci_none: ['Book a class and its group chat opens here.', '预约课程后，群聊会出现在这里。', 'Đặt một lớp, nhóm chat sẽ mở ở đây.', '클래스를 예약하면 단체 채팅방이 여기에 열려요.'],
  ci_host: ['Hi all, I’m {p}, your host. Ask me anything here.', '大家好，我是主办人{p}，有问题可以在这里问我。', 'Chào mọi người, mình là {p}, người hướng dẫn. Cần gì cứ hỏi ở đây nhé.', '안녕하세요, 호스트 {p}예요. 궁금한 건 여기에 편하게 물어보세요.'],
  ci_first: ['It’s my first time, a bit nervous!', '我是第一次，有点紧张！', 'Lần đầu của mình, hơi hồi hộp!', '저 처음이라 조금 떨려요!'], ci_early: ['Same! Let’s meet at the entrance 10 minutes early?', '我也是！提前10分钟在门口集合？', 'Mình cũng vậy! Gặp ở cửa sớm 10 phút nhé?', '저도요! 10분 일찍 입구에서 모일까요?'],
  ci_hello: ['Welcome! Is it your first time too?', '欢迎！你也是第一次吗？', 'Chào bạn! Bạn cũng lần đầu à?', '반가워요! 혹시 처음이세요?'],
  qr_first: ['Hi! First time here', '大家好！我是第一次', 'Chào! Mình lần đầu tới', '안녕하세요! 저도 처음이에요'], qr_go: ['Anyone going from {a}?', '有人从{a}出发吗？', 'Có ai đi từ {a} không?', '{a}에서 출발하는 분 있어요?'], qr_go0: ['Anyone want to go together?', '有人想一起去吗？', 'Có ai muốn đi chung không?', '같이 출발할 분 있어요?'],
  re_any: ['Nice! See you there.', '好的！到时候见。', 'Hay quá! Hẹn gặp nhé.', '좋아요! 그때 봐요.'], re_first: ['Then let’s walk in together!', '那我们一起进去吧！', 'Vậy vào cùng nhau nhé!', '그럼 우리 같이 들어가요!'], re_go: ['Me! Let’s go together.', '我！一起走吧。', 'Mình nè! Đi chung nhé.', '저요! 같이 가요.'], re_late: ['No worries, we’ll wait at the entrance.', '没关系，我们在门口等你。', 'Không sao, tụi mình đợi ở cửa.', '괜찮아요, 입구에서 기다릴게요.'],
  dm_seed: ['Hi! Good to have you as a friend.', '你好！很高兴加你为好友。', 'Chào! Vui vì được kết bạn.', '친구가 돼서 반가워요!'],
  after_h: ['How was {c}?', '{c}怎么样？', '{c} thế nào?', '{c}, 어땠어요?'], see_h: ['Who would you like to see again?', '还想再见到谁？', 'Bạn muốn gặp lại ai?', '또 만나고 싶은 사람이 있나요?'], see_p: ['Tap to add them as friends.', '点击即可加为好友。', 'Chạm để kết bạn.', '누르면 친구로 추가돼요.'],
  ci_again: ['That was fun! Same time next week?', '很开心！下周同一时间再去？', 'Vui quá! Tuần sau cùng giờ nhé?', '재밌었어요! 다음 주 같은 시간에 또 갈까요?'], again_cta: ['Go again next week', '下周再去', 'Tuần sau đi tiếp', '다음 주에 또 가기'], share_cta: ['Share to the feed', '分享到动态', 'Chia sẻ lên bảng tin', '피드에 남기기'],
  fr_mine: ['Your friends', '我的朋友', 'Bạn của bạn', '내 친구'], fr_none: ['Add people from your circles, or from the list below.', '可以添加圈子里的人，或从下面的列表添加。', 'Thêm người trong nhóm, hoặc từ danh sách bên dưới.', '서클에서 만난 사람이나 아래 목록에서 추가해 보세요.'], fr_more: ['Open to new friends', '想认识新朋友', 'Muốn có bạn mới', '새 친구를 찾는 사람들'],
  fr_add: ['Add friend', '加好友', 'Kết bạn', '친구 추가'], fr_toast: ['{p} is now your friend', '{p}已成为你的好友', '{p} đã là bạn của bạn', '{p}님과 친구가 됐어요'], fr_msg: ['Send a message', '发消息', 'Nhắn tin', '메시지 보내기'], fr_going: ['Booked these classes', '预约了这些课程', 'Đã đặt các lớp này', '예약한 클래스'], fr_goes: ['Going to {c}', '要去{c}', 'Sẽ đi {c}', '{c}에 가요'], in_circle: ['In your circle', '在你的圈子里', 'Cùng nhóm với bạn', '같은 서클'],
  feed_new: ['Write a post', '发动态', 'Viết bài', '글쓰기'], feed_ph: ['How was your class? What should others know?', '课程怎么样？有什么想告诉大家的？', 'Lớp học thế nào? Mọi người nên biết gì?', '클래스는 어땠어요? 다른 사람이 알면 좋을 점도 적어 주세요.'], feed_post: ['Post', '发布', 'Đăng', '올리기'], feed_done: ['Posted', '已发布', 'Đã đăng', '올렸어요'], feed_err: ['Write something first.', '请先写点内容。', 'Hãy viết gì đó trước.', '내용을 먼저 적어 주세요.'],
  cheer: ['Cheer', '加油', 'Cổ vũ', '응원'], ago_h: ['{n}h ago', '{n}小时前', '{n} giờ trước', '{n}시간 전'], ago_d: ['{n}d ago', '{n}天前', '{n} ngày trước', '{n}일 전'], ago_now: ['Just now', '刚刚', 'Vừa xong', '방금'],
  po_jjim: ['I was scared of my first jjimjilbang, but Hana explained every step. Bring a hair tie and try the sweet rice drink!', '第一次去汗蒸房有点害怕，但Hana每一步都讲得很清楚。记得带发圈，还要尝尝甜米露！', 'Lần đầu đi jjimjilbang mình hơi sợ, nhưng Hana giải thích từng bước. Nhớ mang dây buộc tóc và thử nước gạo ngọt nhé!', '첫 찜질방이라 겁났는데 Hana님이 하나하나 알려줬어요. 머리끈 챙기고 식혜는 꼭 드세요!'],
  po_run: ['Slower than I expected, in a good way. We talked the whole time and stayed for coffee.', '比想象中慢，但很舒服。一路聊天，跑完还一起喝了咖啡。', 'Chậm hơn mình nghĩ, theo hướng tốt. Vừa chạy vừa nói chuyện rồi đi cà phê.', '생각보다 천천히 뛰어서 좋았어요. 내내 얘기하다가 커피까지 마셨어요.'],
  po_yoga: ['My shoulders finally relaxed after exams. Our circle is going again next Tuesday.', '考完试肩膀终于放松了。我们圈子下周二还要再去。', 'Thi xong vai mình mới được thả lỏng. Nhóm mình thứ Ba tới lại đi tiếp.', '시험 끝나고 드디어 어깨가 풀렸어요. 우리 서클은 다음 주 화요일에 또 가요.'],
  po_hike: ['Cold but so worth it. Wear shoes with grip, the rocks were icy.', '很冷但非常值得。要穿防滑鞋，石头上有冰。', 'Lạnh nhưng rất đáng. Nhớ đi giày chống trượt, đá có băng.', '추웠지만 갈 만했어요. 바위가 얼어 있으니 안 미끄러운 신발을 신으세요.'],
  po_pilates: ['I couldn’t do half the moves and nobody cared. Yuna shows an easier version for everything.', '一半动作都做不到，但没人在意。Yuna每个动作都会示范简单版。', 'Nửa số động tác mình không làm được mà chẳng ai để ý. Yuna luôn chỉ cách dễ hơn.', '동작 절반은 못 했는데 아무도 신경 안 써요. Yuna님이 쉬운 동작도 알려줘요.'],
};
export const BRING = { yoga: 'b_clothes', tea: 'b_clothes', jjim: 'b_none', run: 'b_run', pilates: 'b_clothes', hike: 'b_hike', defense: 'b_clothes', stretch: 'b_clothes' };
