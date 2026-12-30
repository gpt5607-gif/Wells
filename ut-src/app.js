/* Turns the real app (app.html) into the usability-test version: no server, sample people and programs,
   class circles instead of buddy matching, friends, a friends-only feed, and a log of taps.
   Loaded before the app's own script; scripts/build-ut.mjs puts the two together. */
const UT = (() => {
  const day = (n) => new Date(Date.parse(new Date().toLocaleString('sv-SE', { timeZone: 'Asia/Seoul' }).slice(0, 10)) + n * 864e5).toISOString().slice(0, 10);
  const ALONE = 'Most people come alone';
  /* d = days from today, always 1 to 6 so every program can be booked and shows in "This week". */
  const PROGRAMS = [
    { id: 'p1', title: 'Han River Sunset Yoga', type: 'Yoga', area: 'Banpo', d: 3, slots: ['16:00', '17:30'], dur: '60 min', host: 'Jiwoo', hostNote: 'certified instructor', bring: 'Mats provided — bring water and a light jacket', getThere: 'Express Bus Terminal Stn · 8 min walk', meetPoint: 'the park entrance', img: 'sunset', going: ['lucas', 'mei', 'sofia', 'omar'] },
    { id: 'p2', title: 'Morning Run & Coffee', type: 'Run', area: 'Seongsu', d: 4, slots: ['08:00'], dur: '5 km', host: 'Daniel', hostNote: 'run club lead', bring: 'Running shoes', getThere: 'Seongsu Stn · 4 min walk', meetPoint: 'the café door', img: 'morningrun', going: ['kenji', 'omar', 'lucas', 'jonas'] },
    { id: 'p3', title: 'Mindful Meditation Night', type: 'Meditate', area: 'Hongdae', d: 2, slots: ['19:30'], dur: '75 min', host: 'Sora', hostNote: 'meditation teacher', bring: 'Comfortable clothes', getThere: 'Hongik Univ. Stn · 5 min walk', meetPoint: 'the studio entrance', img: 'temple', going: ['sofia', 'priya', 'kenji'] },
    { id: 'p4', title: 'Pilates Reformer Intro', type: 'Pilates', area: 'Yeonnam', d: 1, slots: ['19:00', '20:00'], dur: '50 min', host: 'Minji', hostNote: 'studio instructor', english: false, bring: 'Grip socks', getThere: 'Hongik Univ. Stn · 9 min walk', meetPoint: 'the front desk', img: 'pilates', going: ['mei', 'aisha', 'sofia'] },
    { id: 'p5', title: 'Bukhansan Sunrise Hike', type: 'Hike', area: 'Bukhansan', d: 5, slots: ['06:00'], dur: '3 h', host: 'Chris', hostNote: 'hiking guide', beginner: false, bring: 'Hiking shoes, warm layers, water', getThere: 'Bukhansan Ui Stn · 10 min walk', meetPoint: 'the trailhead gate', img: 'hike', going: ['jonas', 'omar', 'kenji', 'aisha'] },
    { id: 'p6', title: 'Jjimjilbang & Massage Guide', type: 'Massage', area: 'Jamsil', d: 4, slots: ['15:00'], dur: '2 h', host: 'Hana', hostNote: 'local guide', bring: 'Nothing — towels and clothes included', getThere: 'Jamsil Stn · 6 min walk', meetPoint: 'the spa entrance', img: 'jjim', going: ['aisha', 'priya', 'mei', 'sofia', 'kenji'] },
    { id: 'p7', title: 'Beginner Vinyasa Flow', type: 'Yoga', area: 'Yeonnam', d: 2, slots: ['19:00'], dur: '60 min', host: 'Emma', hostNote: 'yoga teacher', bring: 'Comfortable clothes', getThere: 'Hongik Univ. Stn · 7 min walk', meetPoint: 'the studio entrance', img: 'vinyasa', going: ['priya', 'mei', 'jonas', 'lucas'] },
    { id: 'p8', title: 'Han River Night Run', type: 'Run', area: 'Ttukseom', d: 1, slots: ['20:00'], dur: '7 km', host: 'Daniel', hostNote: 'run club lead', beginner: false, bring: 'Running shoes', getThere: 'Jayang Stn · 3 min walk', meetPoint: 'the park entrance', img: 'beachrun', going: ['kenji', 'jonas', 'omar'] },
    { id: 'p9', title: 'Barre Basics', type: 'Barre', area: 'Hongdae', d: 6, slots: ['19:00'], dur: '50 min', host: 'Yuna', hostNote: 'studio instructor', bring: 'Grip socks', getThere: 'Hongik Univ. Stn · 3 min walk', meetPoint: 'the front desk', img: 'pilates', going: ['aisha', 'sofia', 'priya'] },
    { id: 'p10', title: 'Self-defense for Women', type: 'Defense', area: 'Seongsu', d: 6, slots: ['20:00'], dur: '75 min', host: 'Coach Kim', hostNote: 'hapkido black belt', women: true, bring: 'Comfortable clothes', getThere: 'Seongsu Stn · 6 min walk', meetPoint: 'the studio entrance', img: 'selfdef', going: ['mei', 'aisha', 'priya'] },
    { id: 'p11', title: 'Morning HIIT in the Park', type: 'Fitness', area: 'Yeouido', d: 3, slots: ['07:30'], dur: '45 min', host: 'Alex', hostNote: 'personal trainer', beginner: false, bring: 'Mat and water', getThere: 'Yeouinaru Stn · 4 min walk', meetPoint: 'the park entrance', img: 'hiit', going: ['omar', 'lucas', 'jonas'] },
    { id: 'p12', title: 'Recovery Sports Massage', type: 'Massage', area: 'Banpo', d: 5, slots: ['18:00', '19:30'], dur: '60 min', host: 'Mr. Park', hostNote: 'licensed therapist', english: false, bring: 'Comfortable clothes', getThere: 'Express Bus Terminal Stn · 5 min walk', meetPoint: 'the front desk', img: 'massage', going: ['lucas', 'kenji', 'omar'] }
  ].map((p) => ({ english: true, beginner: true, solo: true, foreignCard: true, price: 25000, soloShare: ALONE, ...p, date: day(p.d) }));
  const PEOPLE = {
    aisha: { n: 'Aisha', from: 'Indonesia', c: '#FCE8D8', note: 'New here and looking for friends' }, lucas: { n: 'Lucas', from: 'Brazil', c: '#DDEBF7', note: 'Up for coffee after class' },
    mei: { n: 'Mei', from: 'Taiwan', c: '#ECE6F7', note: 'New to Seoul' }, omar: { n: 'Omar', from: 'Egypt', c: '#E4F5D9', note: 'New here and looking for friends' },
    sofia: { n: 'Sofia', from: 'Spain', c: '#F8E1E4', note: 'A bit quiet, but friendly' }, kenji: { n: 'Kenji', from: 'Japan', c: '#F3EBDC', note: 'Up for coffee after class' },
    priya: { n: 'Priya', from: 'India', c: '#DDEBF7', note: 'New to Seoul' }, jonas: { n: 'Jonas', from: 'Germany', c: '#FCE8D8', note: 'A bit quiet, but friendly' }
  };
  const POSTS = [
    { id: 'f1', by: 'lucas', ago: '2h', text: 'First time running here this morning. Slower than I expected, in a good way, and the coffee after was great.', tag: 'p2', likes: 12, replies: 4 },
    { id: 'f2', by: 'aisha', ago: '5h', text: 'I was scared of my first jjimjilbang, but Hana explained every step. Bring a hair tie and try the sweet rice drink!', tag: 'p6', likes: 21, replies: 3 },
    { id: 'f3', by: 'mei', ago: '8h', text: 'My shoulders finally relaxed. Our circle is going again next week.', tag: 'p7', likes: 17, replies: 6 },
    { id: 'f4', by: 'jonas', ago: '1d', text: 'Cold but so worth it. Wear shoes with grip, the rocks were icy.', tag: 'p5', likes: 9, replies: 2 },
    { id: 'f5', by: 'sofia', ago: '1d', text: 'So quiet that I forgot my phone. Sora tells you exactly what to do.', tag: 'p3', likes: 8, replies: 1 },
    { id: 'f6', by: 'priya', ago: '2d', text: 'I walk home feeling braver now. Coach Kim is strict but very funny.', tag: 'p10', likes: 14, replies: 5 },
    { id: 'f7', by: 'kenji', ago: '2d', text: 'A good run along the river with three new friends.', tag: 'p8', likes: 11, replies: 2 },
    { id: 'f8', by: 'omar', ago: '3d', text: 'Tough at 7:30, but I felt awake all day.', tag: 'p11', likes: 7, replies: 1 }
  ];
  /* English: [中文, Tiếng Việt, 한국어], added to the app's own dictionary. */
  const TEXT = {
    'Book a class,\nmeet your circle.': ['预约课程，\n认识你的圈子。', 'Đặt một lớp,\ngặp nhóm của bạn.', '클래스를 예약하면,\n서클이 생겨요.'],
    'Circles': ['圈子', 'Nhóm', '서클'], 'Friends': ['朋友', 'Bạn bè', '친구'], 'Your circle': ['你的圈子', 'Nhóm của bạn', '내 서클'],
    'Everyone who books this class joins one group chat. The host is there too.': ['预约这节课的人会进入同一个群聊，主办人也在。', 'Mọi người đặt lớp này sẽ vào chung một nhóm chat, có cả host.', '이 클래스를 예약한 사람끼리 단체 채팅방이 열려요. 호스트도 함께 있어요.'],
    'Open circle': ['打开圈子', 'Mở nhóm', '서클 열기'], 'Say hi to your circle': ['去圈子打个招呼', 'Chào cả nhóm', '서클에 인사하기'],
    'You joined the circle': ['你加入了圈子', 'Bạn đã vào nhóm', '서클에 들어왔어요'], 'You are friends now': ['你们已成为好友', 'Hai bạn đã là bạn bè', '이제 친구예요'], 'host': ['主办人', 'host', '호스트'],
    'No circles yet. Book a class and its group chat opens here.': ['还没有圈子。预约课程后，群聊会出现在这里。', 'Chưa có nhóm. Đặt một lớp, nhóm chat sẽ mở ở đây.', '아직 서클이 없어요. 클래스를 예약하면 단체 채팅방이 여기에 열려요.'],
    'Make friends.': ['交朋友。', 'Kết bạn.', '친구를 만들어 보세요.'], 'Add someone and their posts show up in your feed.': ['添加好友后，对方的动态会出现在你的动态里。', 'Kết bạn để thấy bài của họ trên bảng tin.', '친구를 추가하면 그 친구의 글이 피드에 떠요.'],
    'Add friend': ['加好友', 'Kết bạn', '친구 추가'], '✓ Friends': ['✓ 好友', '✓ Bạn bè', '✓ 친구'],
    'No posts yet. Your friends’ posts show up here.': ['还没有动态。好友的动态会显示在这里。', 'Chưa có bài viết. Bài của bạn bè sẽ hiện ở đây.', '아직 글이 없어요. 친구들의 글이 여기에 떠요.'], 'Find friends': ['找朋友', 'Tìm bạn', '친구 찾기'],
    'Text only · visible to your friends': ['仅文字 · 好友可见', 'Chỉ văn bản · bạn bè xem được', '텍스트만 · 내 친구에게 공개'],
    'Classes, circles and friends made for international students.': ['为留学生准备的课程、圈子和朋友。', 'Lớp học, nhóm và bạn bè dành cho du học sinh.', '유학생을 위한 클래스, 서클, 친구.'],
    'Make a friend': ['交个朋友', 'Kết bạn mới', '친구 만들기'],
    'Thanks for telling us.': ['谢谢你的反馈。', 'Cảm ơn bạn đã chia sẻ.', '알려줘서 고마워요.'], 'Who would you like to see again?': ['还想再见到谁？', 'Bạn muốn gặp lại ai?', '또 만나고 싶은 사람이 있나요?'], 'Share to the feed': ['分享到动态', 'Chia sẻ lên bảng tin', '피드에 남기기'], 'Find another class': ['找下一节课', 'Tìm lớp khác', '다른 클래스 찾기'],
    'Han River Sunset Yoga': ['汉江日落瑜伽', 'Yoga hoàng hôn sông Hàn', '한강 선셋 요가'], 'Han River Night Run': ['汉江夜跑', 'Chạy đêm sông Hàn', '한강 나이트 런'],
    [ALONE]: ['大多数人独自参加', 'Đa số đi một mình', '대부분 혼자 와요'],
    'run club lead': ['跑团领队', 'trưởng nhóm chạy', '러닝 클럽 리더'], 'meditation teacher': ['冥想老师', 'giáo viên thiền', '명상 선생님'], 'studio instructor': ['工作室讲师', 'giảng viên studio', '스튜디오 강사'], 'hiking guide': ['徒步向导', 'hướng dẫn leo núi', '등산 가이드'], 'local guide': ['本地向导', 'hướng dẫn địa phương', '현지 가이드'], 'yoga teacher': ['瑜伽老师', 'giáo viên yoga', '요가 선생님'], 'hapkido black belt': ['合气道黑带', 'đai đen hapkido', '합기도 유단자'], 'personal trainer': ['私人教练', 'huấn luyện viên', '퍼스널 트레이너'], 'licensed therapist': ['持证理疗师', 'chuyên viên có chứng chỉ', '자격 있는 테라피스트'],
    'Running shoes': ['跑鞋', 'Giày chạy', '운동화'], 'Comfortable clothes': ['舒适的衣服', 'Quần áo thoải mái', '편한 옷'], 'Grip socks': ['防滑袜', 'Tất chống trượt', '미끄럼 방지 양말'], 'Hiking shoes, warm layers, water': ['登山鞋、保暖衣物、水', 'Giày leo núi, áo ấm, nước', '등산화, 따뜻한 옷, 물'], 'Nothing — towels and clothes included': ['什么都不用带，有毛巾和衣服', 'Không cần gì, có sẵn khăn và quần áo', '빈손으로 오세요. 수건과 옷이 있어요'], 'Mat and water': ['垫子和水', 'Thảm và nước', '매트와 물'],
    'the park entrance': ['公园入口', 'cổng công viên', '공원 입구'], 'the café door': ['咖啡店门口', 'cửa quán cà phê', '카페 앞'], 'the studio entrance': ['教室门口', 'cửa phòng tập', '스튜디오 입구'], 'the front desk': ['前台', 'quầy lễ tân', '안내 데스크'], 'the trailhead gate': ['登山口', 'cổng đường leo núi', '등산로 입구'], 'the spa entrance': ['汗蒸房门口', 'cửa spa', '찜질방 입구'],
    'New here and looking for friends': ['刚来首尔，想交朋友', 'Mới đến, muốn tìm bạn', '서울이 처음이라 친구를 찾아요'], 'Up for coffee after class': ['下课后想一起喝咖啡', 'Muốn đi cà phê sau lớp', '끝나고 커피 마시는 걸 좋아해요'], 'A bit quiet, but friendly': ['有点安静，但很好相处', 'Hơi ít nói nhưng thân thiện', '낯을 가리지만 친해지면 달라요'],
    'Hi all! Ask me anything here.': ['大家好！有问题可以在这里问我。', 'Chào mọi người! Cần gì cứ hỏi mình ở đây.', '안녕하세요! 궁금한 건 여기에 편하게 물어보세요.'], 'It’s my first time, a bit nervous!': ['我是第一次，有点紧张！', 'Lần đầu của mình, hơi hồi hộp!', '저 처음이라 조금 떨려요!'], 'Same! Let’s meet at the entrance 10 minutes early?': ['我也是！提前10分钟在门口集合？', 'Mình cũng vậy! Gặp ở cửa sớm 10 phút nhé?', '저도요! 10분 일찍 입구에서 모일까요?'], 'Welcome! Is it your first time too?': ['欢迎！你也是第一次吗？', 'Chào bạn! Bạn cũng lần đầu à?', '반가워요! 혹시 처음이세요?'],
    'Hi! First time here': ['大家好！我是第一次', 'Chào! Mình lần đầu tới', '안녕하세요! 저도 처음이에요'], 'Anyone want to go together?': ['有人想一起去吗？', 'Có ai muốn đi chung không?', '같이 출발할 분 있어요?'], 'I’m running late': ['我会晚一点到', 'Mình đến trễ một chút', '조금 늦을 것 같아요'], 'Where do we meet?': ['在哪里集合？', 'Gặp nhau ở đâu?', '어디서 만나요?'],
    'Then let’s walk in together!': ['那我们一起进去吧！', 'Vậy vào cùng nhau nhé!', '그럼 우리 같이 들어가요!'], 'Me! Let’s go together.': ['我！一起走吧。', 'Mình nè! Đi chung nhé.', '저요! 같이 가요.'], 'No worries, we’ll wait at the entrance.': ['没关系，我们在门口等你。', 'Không sao, tụi mình đợi ở cửa.', '괜찮아요, 입구에서 기다릴게요.'], 'Nice! See you there.': ['好的！到时候见。', 'Hay quá! Hẹn gặp nhé.', '좋아요! 그때 봐요.'], 'Hi! Good to have you as a friend.': ['你好！很高兴加你为好友。', 'Chào! Vui vì được kết bạn.', '안녕하세요! 친구가 돼서 반가워요.'],
    'First time running here this morning. Slower than I expected, in a good way, and the coffee after was great.': ['今天早上第一次来这里跑步。比想象中慢，但很舒服，跑完的咖啡也很棒。', 'Sáng nay lần đầu chạy ở đây. Chậm hơn mình nghĩ, theo hướng tốt, và cà phê sau đó rất ngon.', '오늘 아침 처음 뛰어 봤어요. 생각보다 천천히 뛰어서 좋았고, 끝나고 마신 커피도 맛있었어요.'],
    'I was scared of my first jjimjilbang, but Hana explained every step. Bring a hair tie and try the sweet rice drink!': ['第一次去汗蒸房有点害怕，但Hana每一步都讲得很清楚。记得带发圈，还要尝尝甜米露！', 'Lần đầu đi jjimjilbang mình hơi sợ, nhưng Hana giải thích từng bước. Nhớ mang dây buộc tóc và thử nước gạo ngọt nhé!', '첫 찜질방이라 겁났는데 Hana님이 하나하나 알려줬어요. 머리끈 챙기고 식혜는 꼭 드세요!'],
    'My shoulders finally relaxed. Our circle is going again next week.': ['肩膀终于放松了。我们圈子下周还要再去。', 'Vai mình cuối cùng cũng thả lỏng. Tuần sau nhóm mình lại đi tiếp.', '드디어 어깨가 풀렸어요. 우리 서클은 다음 주에 또 가요.'],
    'Cold but so worth it. Wear shoes with grip, the rocks were icy.': ['很冷但非常值得。要穿防滑鞋，石头上有冰。', 'Lạnh nhưng rất đáng. Nhớ đi giày chống trượt, đá có băng.', '추웠지만 갈 만했어요. 바위가 얼어 있으니 안 미끄러운 신발을 신으세요.'],
    'So quiet that I forgot my phone. Sora tells you exactly what to do.': ['安静到忘了看手机。Sora会一步步告诉你怎么做。', 'Yên tĩnh đến mức mình quên cả điện thoại. Sora hướng dẫn từng bước.', '너무 조용해서 휴대폰도 잊었어요. Sora님이 하나하나 알려줘요.'],
    'I walk home feeling braver now. Coach Kim is strict but very funny.': ['现在走回家更有底气了。Kim教练很严格，但特别幽默。', 'Giờ mình đi bộ về nhà thấy tự tin hơn. HLV Kim nghiêm nhưng rất vui tính.', '이제 집에 걸어갈 때 덜 무서워요. Coach Kim은 엄격한데 정말 웃겨요.'],
    'A good run along the river with three new friends.': ['和三个新朋友沿着江边跑步，很开心。', 'Chạy dọc sông cùng ba người bạn mới, rất vui.', '새로 사귄 친구 셋이랑 한강을 따라 뛰었어요.'], 'Tough at 7:30, but I felt awake all day.': ['7点半有点难，但一整天都很清醒。', '7:30 hơi vất vả nhưng cả ngày tỉnh táo.', '7시 반은 힘들었지만 하루 종일 개운했어요.'],
    'Hongik Univ. Stn': ['弘大入口站', 'Ga Hongik Univ.', '홍대입구역'], 'Express Bus Terminal Stn': ['高速巴士客运站', 'Ga Express Bus Terminal', '고속터미널역'], 'Seongsu Stn': ['圣水站', 'Ga Seongsu', '성수역'], 'Bukhansan Ui Stn': ['北汉山牛耳站', 'Ga Bukhansan Ui', '북한산우이역'], 'Jamsil Stn': ['蚕室站', 'Ga Jamsil', '잠실역'], 'Jayang Stn': ['紫阳站', 'Ga Jayang', '자양역'], 'Yeouinaru Stn': ['汝矣渡口站', 'Ga Yeouinaru', '여의나루역'],
    'China': ['中国', 'Trung Quốc', '중국'], 'Vietnam': ['越南', 'Việt Nam', '베트남'], 'Mongolia': ['蒙古', 'Mông Cổ', '몽골'], 'USA': ['美国', 'Mỹ', '미국'], 'Uzbekistan': ['乌兹别克斯坦', 'Uzbekistan', '우즈베키스탄'], 'Other': ['其他', 'Khác', '기타'],
    'You’ll get a reminder the day before.': ['前一天会收到提醒。', 'Bạn sẽ được nhắc trước một ngày.', '하루 전에 알림을 보내드려요.'],
    'now': ['刚刚', 'vừa xong', '방금'], 'Me': ['我的', 'Tôi', '마이']
  };
  /* The sign-up screens are English only in the app, which asks for the language after them. Here the language is known from the start. */
  Object.assign(TEXT, {
    'Your wellness life': ['你的健康生活', 'Cuộc sống wellness của bạn', '서울에서 시작하는'],
    'in Seoul starts here': ['从首尔开始', 'bắt đầu tại Seoul', '나의 웰니스 라이프'],
    'Sign up': ['注册', 'Đăng ký', '가입하기'],
    'Log in': ['登录', 'Đăng nhập', '로그인'],
    'Use your university email to get the student price.': ['使用学校邮箱可享学生价。', 'Dùng email trường để được giá sinh viên.', '학교 이메일을 쓰면 학생 가격으로 이용할 수 있어요.'],
    'Email': ['邮箱', 'Email', '이메일'],
    'Password': ['密码', 'Mật khẩu', '비밀번호'],
    '8+ characters': ['至少8位', 'Từ 8 ký tự', '8자 이상'],
    'Letters & numbers': ['包含字母和数字', 'Có chữ và số', '영문과 숫자 포함'],
    '✓ 8+ characters': ['✓ 至少8位', '✓ Từ 8 ký tự', '✓ 8자 이상'],
    '✓ Letters & numbers': ['✓ 包含字母和数字', '✓ Có chữ và số', '✓ 영문과 숫자 포함'],
    'Already have an account?': ['已有账号？', 'Đã có tài khoản?', '이미 계정이 있나요?'],
    'Enter a valid email address.': ['请输入正确的邮箱地址。', 'Hãy nhập email hợp lệ.', '이메일 주소를 확인해 주세요.'],
    'Password needs 8+ characters with letters and numbers.': ['密码至少8位，并包含字母和数字。', 'Mật khẩu cần ít nhất 8 ký tự, có chữ và số.', '비밀번호는 영문과 숫자를 포함해 8자 이상이어야 해요.'],
    'Tell us about you': ['介绍一下你自己', 'Giới thiệu về bạn', '나를 소개해 주세요'],
    'Your circle sees your first name and school only.': ['圈子里的人只能看到你的名字和学校。', 'Nhóm của bạn chỉ thấy tên và trường của bạn.', '서클 사람들에게는 이름과 학교만 보여요.'],
    'First name': ['名字', 'Tên', '이름'],
    'University': ['大学', 'Trường đại học', '대학교'],
    'Kookmin': ['国民大学', 'Kookmin', '국민대'],
    'Yonsei': ['延世大学', 'Yonsei', '연세대'],
    'Korea Univ.': ['高丽大学', 'Korea Univ.', '고려대'],
    'SNU': ['首尔大学', 'SNU', '서울대'],
    'Hongik': ['弘益大学', 'Hongik', '홍익대'],
    'Sogang': ['西江大学', 'Sogang', '서강대'],
    'Where are you from?': ['你来自哪里？', 'Bạn đến từ đâu?', '어느 나라에서 왔나요?'],
    'Enter your first name.': ['请输入名字。', 'Hãy nhập tên của bạn.', '이름을 입력해 주세요.'],
    'Pick your university.': ['请选择大学。', 'Hãy chọn trường của bạn.', '대학교를 골라 주세요.'],
    'Pick where you’re from.': ['请选择你来自哪里。', 'Hãy chọn nơi bạn đến từ.', '어느 나라에서 왔는지 골라 주세요.'],
    'Almost done': ['马上就好', 'Sắp xong rồi', '거의 다 됐어요'],
    'Please review and agree to continue.': ['请阅读并同意后继续。', 'Hãy đọc và đồng ý để tiếp tục.', '약관을 확인하고 동의해 주세요.'],
    'Agree to all': ['全部同意', 'Đồng ý tất cả', '모두 동의'],
    '[Required] Terms of Service': ['[必选] 服务条款', '[Bắt buộc] Điều khoản dịch vụ', '[필수] 이용약관'],
    '[Required] Privacy Policy': ['[必选] 隐私政策', '[Bắt buộc] Chính sách bảo mật', '[필수] 개인정보 처리방침'],
    '[Required] I am 14 or older': ['[必选] 我已满14岁', '[Bắt buộc] Tôi từ 14 tuổi trở lên', '[필수] 만 14세 이상이에요'],
    '[Optional] News & offers': ['[可选] 资讯与优惠', '[Tùy chọn] Tin tức và ưu đãi', '[선택] 소식과 혜택 받기'],
    'Create account': ['创建账号', 'Tạo tài khoản', '계정 만들기'],
    'Please agree to the required terms.': ['请同意必选条款。', 'Hãy đồng ý với các điều khoản bắt buộc.', '필수 약관에 동의해 주세요.'],
    'Check your email': ['查看你的邮箱', 'Kiểm tra email', '이메일을 확인해 주세요'],
    'We sent a 6-digit code to': ['6位验证码已发送至', 'Đã gửi mã 6 số tới', '6자리 코드를 보낸 주소:'],
    'Demo build': ['测试版', 'Bản thử', '테스트용'],
    'use code': ['请输入验证码', 'nhập mã', '코드'],
    'Resend code': ['重新发送', 'Gửi lại mã', '코드 다시 받기'],
    'Code sent again ✓': ['已重新发送 ✓', 'Đã gửi lại mã ✓', '다시 보냈어요 ✓'],
    'Verify & continue': ['验证并继续', 'Xác nhận và tiếp tục', '확인하고 계속하기'],
    'Enter the 6-digit code.': ['请输入6位验证码。', 'Hãy nhập mã 6 số.', '6자리 코드를 입력해 주세요.'],
    'That code is not right. Please check it and try again.': ['验证码不正确，请检查后重试。', 'Mã chưa đúng. Hãy kiểm tra và thử lại.', '코드가 맞지 않아요. 확인하고 다시 입력해 주세요.'],
    'Log in to see your bookings and circles.': ['登录后查看预约和圈子。', 'Đăng nhập để xem lịch đặt và nhóm của bạn.', '로그인하면 예약과 서클을 볼 수 있어요.'],
    'Forgot password?': ['忘记密码？', 'Quên mật khẩu?', '비밀번호를 잊었나요?'],
    'New to wells?': ['第一次使用 wells？', 'Mới dùng wells?', 'wells가 처음인가요?'],
    'Enter your email and password.': ['请输入邮箱和密码。', 'Hãy nhập email và mật khẩu.', '이메일과 비밀번호를 입력해 주세요.'],
    'Reset password': ['重置密码', 'Đặt lại mật khẩu', '비밀번호 재설정'],
    'Enter your email and we’ll send you a reset link.': ['输入邮箱，我们会发送重置链接。', 'Nhập email để nhận liên kết đặt lại.', '이메일을 입력하면 재설정 링크를 보내드려요.'],
    'Send reset link': ['发送重置链接', 'Gửi liên kết', '재설정 링크 받기'],
    '✓ Reset link sent. Check your inbox.': ['✓ 链接已发送，请查看邮箱。', '✓ Đã gửi liên kết. Hãy kiểm tra hộp thư.', '✓ 링크를 보냈어요. 메일함을 확인해 주세요.'],
    'Back to log in': ['返回登录', 'Quay lại đăng nhập', '로그인으로 돌아가기'],
    'Log out': ['退出登录', 'Đăng xuất', '로그아웃'],
    'KR + EN': ['韩语+英语', 'Hàn + Anh', '한국어 + 영어'],
    'Korean, with English cue cards': ['韩语授课，配英语提示卡', 'Tiếng Hàn, có thẻ gợi ý tiếng Anh', '한국어 수업, 영어 안내 카드 있음'],
    'Better with some experience': ['有些经验更好', 'Nên có chút kinh nghiệm', '경험이 조금 있으면 좋아요'],
  });
  const HINTS = { '8+ characters, letters & numbers': ['至少8位，包含字母和数字', 'Từ 8 ký tự, có chữ và số', '영문과 숫자 포함 8자 이상'], 'e.g. Maya': ['例：Maya', 'VD: Maya', '예: 마야'], 'Your password': ['你的密码', 'Mật khẩu của bạn', '비밀번호'] };
  const RULES = [
    [/^(\d+) people booked$/, ['已有$1人预约', '$1 người đã đặt', '$1명이 예약했어요']], [/^(.+), (.+) and (\d+) more$/, ['$1、$2等，还有$3人', '$1, $2 và $3 người nữa', '$1, $2님 외 $3명']], [/^(\d+) people and the host$/, ['$1人和主办人', '$1 người và host', '$1명과 호스트']],
    [/^(\d+) replies$/, ['$1 条回复', '$1 trả lời', '답글 $1개']], [/^(\d+)h$/, ['$1小时前', '$1 giờ trước', '$1시간 전']], [/^(\d+)d$/, ['$1天前', '$1 ngày trước', '$1일 전']],
    [/^(\d+) min walk$/, ['步行$1分钟', 'đi bộ $1 phút', '걸어서 $1분']], [/^(\d+) min$/, ['$1分钟', '$1 phút', '$1분']], [/^(\d+) h$/, ['$1小时', '$1 giờ', '$1시간']]
  ];

  PROGRAMS.forEach(({ meetPoint: m }) => { const t = TEXT[m]; TEXT['We meet at ' + m + '.'] = [`在${t[0]}集合。`, `Gặp nhau ở ${t[1]} nhé.`, `${t[2]}에서 만나요.`]; });

  /* ---- offline stand-in for the app's AUTH: same functions, everything in memory ---- */
  let user = null, bookings = [], programs = {}, joined = false, base = 'en'; /* base: the language picked for the participant, used until they pick one in the app */
  const spoken = () => ({ lang: { [LANG[base]]: true } });
  PROGRAMS.forEach((p) => { programs[p.id] = p; });
  let pending = null;
  const auth = {
    ready: Promise.resolve(), session: () => !!user, overrides: () => programs, loadPrograms: async () => {}, emailTaken: async () => false,
    signup: async (d) => { pending = d; return { signupId: 'ut', demoCode: '123456' }; }, resend: async () => ({ demoCode: '123456' }),
    verify: async (_, code) => { if (code !== '123456') throw new Error('That code is not right. Please check it and try again.'); user = { name: pending.name, email: pending.email, uni: pending.uni, nat: pending.nat, prefs: comp.state.prefs }; bookings = []; joined = true; },
    login: async (email) => { user = { ...guest(base), email }; joined = true; }, logout: async () => { user = null; bookings = []; }, forgot: async () => {}, reset: async () => {},
    save: async (patch) => { user = { ...(user || { name: 'Alex', email: '' }), ...patch }; if (patch.profile && patch.profile.name) user.name = patch.profile.name; },
    book: async (b) => { bookings.push(b); booked(b.programId); },
    restore: () => {
      if (!user) return {};
      const pf = user.prefs || {}, me = user.profile || {}, applied = {};
      bookings.forEach((b) => { applied[b.programId] = b.slot; });
      return { user, prefs: user.prefs || undefined, applied, soloBuddy: {}, profile: { name: user.name, area: me.area || Object.keys(pf.area || {})[0] || '', tags: me.tags || pf.act || {} } };
    }
  };

  /* ---- log ---- */
  const guest = (lang) => ({ name: 'Alex', email: '', prefs: { lang: { [LANG[lang]]: true }, area: { Seongbuk: true }, act: { Yoga: true }, goal: {} } });
  const listeners = [];
  const emit = (type, label, data) => listeners.forEach((fn) => fn(type, label, data));
  const TYPED = { onEmail: (v) => /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v), onPw: (v) => /^(?=.*[A-Za-z])(?=.*\d).{8,}$/.test(v), onCode: (v) => v.replace(/\D/g, '').length === 6 };
  /* Called by the app's template builder for every element with a handler. name = the handler's name in the template. */
  function wire(el, attr, type, name, fn, scope) {
    if (attr === 'onclick') {
      const it = name.includes('.') ? scope[name.split('.')[0]] : null;
      el.dataset.h = name; el.dataset.n = !it ? '' : it.by || (name.startsWith('dc.') ? 'day ' + scope.$index : String(it.name || it.title || it.label || '').slice(0, 40)); /* it.by: a post, named by its writer's id */
      el.addEventListener(type, (e) => { emit('tap', name + (el.dataset.n ? '|' + el.dataset.n : '')); fn(e); });
      return;
    }
    el.dataset.t = name; el.fn = fn;
    el.addEventListener(type, (e) => { const v = e.target.value; emit('type', name, { ok: TYPED[name] ? TYPED[name](v) : !!v.trim(), ...(name === 'onDq' ? { q: v.slice(0, 40) } : {}) }); el.fn(e); });
  }
  /* The app redraws everything on each letter, which breaks Korean and Chinese typing halfway through a character.
     This redraws around the field being typed in and leaves that field alone. Returns false if there is no such field. */
  function redraw(root, frag) {
    const field = document.activeElement;
    if (!field || !field.id || !field.dataset.t || !root.contains(field)) return false;
    const next = frag.querySelector('#' + field.id); if (!next) return false;
    let a = root, b = frag;
    while (a !== field) {
      const x = [...a.children].find((c) => c.contains(field)), y = [...b.children].find((c) => c.contains(next)); if (!y || x.tagName !== y.tagName) return false;
      const at = [...b.childNodes].indexOf(y), kids = [...b.childNodes];
      [...a.childNodes].forEach((c) => { if (c !== x) c.remove(); });
      x.before(...kids.slice(0, at)); x.after(...kids.slice(at + 1));
      if (x !== field) [...y.attributes].forEach((t) => x.setAttribute(t.name, t.value));
      a = x; b = y;
    }
    ['type', 'placeholder'].forEach((t) => { if (next.hasAttribute(t)) field.setAttribute(t, next.getAttribute(t)); });
    if (field.value !== next.value) field.value = next.value;
    field.fn = next.fn; return true;
  }

  /* ---- circles: 'c:<program>' is a group chat, a person id is a direct message ---- */
  const group = (k) => (k.startsWith('c:') ? programs[k.slice(2)] : null);
  const set = (o) => comp.setState(o);
  const say = (k, m) => set({ rooms: { ...comp.state.rooms, [k]: (comp.state.rooms[k] || []).concat(m) }, unread: { ...comp.state.unread, [k]: !m.me && comp.state.chatWith !== k } });
  const later = (ms, fn) => { const c = comp; wait(() => { if (c === comp) fn(); }, ms); };
  function booked(id) {
    const p = programs[id], k = 'c:' + id;
    if (!comp.state.rooms[k]) set({ unread: { ...comp.state.unread, [k]: true }, rooms: { ...comp.state.rooms, [k]: [{ who: 'host', t: 'Hi all! Ask me anything here.' }, { who: p.going[0], t: 'It’s my first time, a bit nervous!' }, { who: p.going[1], t: 'Same! Let’s meet at the entrance 10 minutes early?' }, { sys: true, t: 'You joined the circle' }] } });
    emit('booked', id); later(2500, () => say(k, { who: p.going[2], t: 'Welcome! Is it your first time too?' }));
  }
  const QUICK = { 'Hi! First time here': 'Then let’s walk in together!', 'Anyone want to go together?': 'Me! Let’s go together.', 'I’m running late': 'No worries, we’ll wait at the entrance.', 'Where do we meet?': '' };
  function send(k, t) {
    const p = group(k); if (!t.trim()) return;
    set({ chatDraft: '' }); say(k, { me: true, t: t.trim() }); emit('chat', p ? 'circle' : 'friend');
    const ask = t === 'Where do we meet?' && p;
    later(1200, () => say(k, { who: ask ? 'host' : p ? p.going[0] : k, t: ask ? 'We meet at ' + p.meetPoint + '.' : QUICK[t] || 'Nice! See you there.' }));
  }
  function openRoom(k) {
    if (!group(k) && !comp.state.rooms[k]) set({ rooms: { ...comp.state.rooms, [k]: [{ who: k, t: 'Hi! Good to have you as a friend.' }] } });
    emit(group(k) ? 'circle' : 'dm', k); set({ chatWith: k, chatDraft: '', sheet: false, unread: { ...comp.state.unread, [k]: false } });
  }
  function befriend(k) { if (comp.state.friends[k]) return; set({ friends: { ...comp.state.friends, [k]: true } }); emit('friend', k); }

  const avatar = (k, size, ml = 0) => { const p = PEOPLE[k]; return `width: ${size}px; height: ${size}px; flex: none; border-radius: 999px; background: ${p ? `var(--av-${k}) center/cover` : '#DCFF7A'}; color: ${p ? 'transparent' : '#111111'}; font-size: ${Math.round(size * .42)}px; font-weight: 800; display: flex; align-items: center; justify-content: center; margin-left: ${ml}px`; };
  const pillStyle = (on) => 'font: inherit; flex: none; font-size: 13px; font-weight: 800; padding: 10px 14px; min-height: 44px; border-radius: 999px; cursor: pointer; border: 0; ' + (on ? 'background: #111111; color: #FFFFFF' : 'background: #DCFF7A; color: #111111');
  const names = (p) => `${PEOPLE[p.going[0]].n}, ${PEOPLE[p.going[1]].n} and ${p.going.length - 2} more`;
  const faces = (p) => p.going.slice(0, 4).map((k) => ({ initial: PEOPLE[k].n[0], style: avatar(k, 34, -8) + '; box-shadow: 0 0 0 2px #FFFFFF' }));
  const people = (list, s) => list.map((k) => ({ name: PEOPLE[k].n, av: avatar(k, 44), initial: PEOPLE[k].n[0], on: !!s.friends[k], off: !s.friends[k], aria: s.friends[k] ? 'true' : 'false', mark: s.friends[k] ? '✓' : '+', markStyle: 'position: absolute; right: -4px; bottom: -4px; width: 22px; height: 22px; border-radius: 999px; display: flex; align-items: center; justify-content: center; font-size: 14px; font-weight: 800; box-shadow: 0 0 0 2px #FFFFFF; background: ' + (s.friends[k] ? '#111111; color: #FFFFFF' : '#DCFF7A; color: #111111'), add: () => befriend(k) }));

  /* What the test version adds to, or replaces in, the values the app's template reads. */
  function values(v, s) {
    const cur = programs[s.selId] || PROGRAMS[0], isIn = !!s.applied[cur.id], k = s.chatWith, g = k && group(k), fb = s.fb || {}, over = s.over && programs[s.over];
    const last = (m) => (m ? m.t : '');
    const opt = (key, val, label) => ({ label, pressed: fb[key] === val ? 'true' : 'false', pick: () => { const f = { ...comp.state.fb, [key]: val }; set({ fb: f }); if (f.level && f.again && !(fb.level && fb.again)) emit('rated', f.again); }, style: 'font: inherit; font-size: 13px; font-weight: 700; padding: 9px 14px; min-height: 44px; border-radius: 999px; cursor: pointer; border: 0; ' + (fb[key] === val ? 'background: #111111; color: #FFFFFF' : 'background: #FFFFFF; color: #111111') });
    const rooms = Object.keys(s.rooms).filter((r) => !group(r) || s.applied[r.slice(2)]).reverse();
    return {
      whoAvatars: faces(cur), whoLabel: cur.going.length + ' people booked', whoNames: names(cur), meetLine: 'We meet at ' + cur.meetPoint + '.', sheetTime: s.applied[cur.id] || '', circleIn: isIn, circleOut: !isIn, openSelRoom: () => openRoom('c:' + cur.id),
      matchList: v.matchList.map((p) => ({ ...p, faces: faces(programs[p.id]), booked: programs[p.id].going.length + ' people booked', who: names(programs[p.id]) })),
      commTitle: s.commTab === 'feed' ? 'Feed' : 'Circles',
      chatList: rooms.map((r) => { const p = group(r); return { name: p ? p.title : PEOPLE[r].n, sub: p ? p.going.length + 1 + ' people and the host' : PEOPLE[r].from, last: last(s.rooms[r].at(-1)), initial: p ? '' : PEOPLE[r].n[0], cls: p ? 'ph-' + p.img : '', avStyle: p ? 'width: 48px; height: 48px; flex: none; border-radius: 16px' : avatar(r, 48), dot: !!s.unread[r], open: () => openRoom(r) }; }), chatEmpty: !rooms.length,
      buddies: Object.keys(PEOPLE).map((b) => { const on = !!s.friends[b], p = PROGRAMS.find((x) => x.going.includes(b)); return { av: { initial: PEOPLE[b].n[0], style: avatar(b, 46) }, name: PEOPLE[b].n, from: PEOPLE[b].from, note: PEOPLE[b].note, progLine: p.title, openProg: () => comp.setState({ stack: comp.state.stack.concat([comp.state.screen]), screen: 'detail', selId: p.id }), pressed: on ? 'true' : 'false', label: on ? 'Chat' : 'Add friend', toggle: () => (on ? openRoom(b) : befriend(b)), style: pillStyle(on) }; }),
      noPosts: !v.posts.length, noFriends: !Object.keys(s.friends).length, findFriends: () => set({ commTab: 'buddies' }),
      postIt: () => { const t = (s.draft || '').trim(); if (!t) return; emit('post', ''); set({ draft: '', composeOpen: false, posts: [{ id: 'u' + s.posts.length, by: 'me', circle: null, ago: 'now', text: t, tag: null, likes: 0, replies: 0 }].concat(comp.state.posts) }); },
      isChat: !!k, chatDraft: s.chatDraft || '', onChatDraft: (e) => set({ chatDraft: e.target.value }), ...(k ? { chatTitle: g ? g.title : PEOPLE[k].n, chatProgLine: g ? g.going.length + 1 + ' people and the host' : PEOPLE[k].from, chatInitial: g ? '' : PEOPLE[k].n[0], chatCls: g ? 'ph-' + g.img : '', chatAvStyle: g ? 'width: 40px; height: 40px; flex: none; border-radius: 14px' : avatar(k, 40), isGroup: !!g, members: g ? people(g.going, s) : [],
        chatMsgs: s.rooms[k].map((m, i, a) => { const first = g && !m.me && !m.sys && (!a[i - 1] || a[i - 1].who !== m.who); return { t: m.t, who: first ? (m.who === 'host' ? g.host : PEOPLE[m.who].n) : '', isHost: first && m.who === 'host', av: g && !m.me && !m.sys ? (first ? avatar(m.who, 32) : 'width: 32px; flex: none') : '', hasAv: !!g && !m.me && !m.sys, init: first ? (m.who === 'host' ? g.host[0] : PEOPLE[m.who].n[0]) : '',
          row: 'display: flex; gap: 8px; justify-content: ' + (m.sys ? 'center' : m.me ? 'flex-end' : 'flex-start'), bubble: m.sys ? 'font-size: 12px; color: #767676; padding: 6px 12px; border-radius: 999px; background: #F6F6F3' : 'padding: 11px 14px; border-radius: 18px; font-size: 15px; line-height: 1.45; overflow-wrap: anywhere; ' + (m.me ? 'background: #DCFF7A; color: #111111; border-bottom-right-radius: 6px' : 'background: #F2F2F0; color: #111111; border-bottom-left-radius: 6px') }; }),
        quick: Object.keys(QUICK).filter((q) => g || q === 'Anyone want to go together?').map((q) => ({ label: q, pick: () => send(k, q) })), closeChat: () => set({ chatWith: null }), sendChat: () => send(k, comp.state.chatDraft || '') } : {}),
      fbShow: !!over && !fb.hidden, fbTitle: over ? over.title : '', fbAsking: !(fb.level && fb.again), fbDone: !!(fb.level && fb.again), fbLevels: [opt('level', 'easy', 'Too easy'), opt('level', 'right', 'Just right'), opt('level', 'hard', 'Too hard')], fbAgain: [opt('again', 'yes', 'Yes'), opt('again', 'maybe', 'Maybe'), opt('again', 'no', 'Not for me')], fbPeople: over ? people(over.going, s) : [],
      fbShare: () => set({ screen: 'community', commTab: 'feed', composeOpen: true, stack: [] }), dismissFb: () => set({ fb: { ...fb, hidden: true } }),
      upcoming: v.upcoming.filter((u) => u.id !== s.over), noUpcoming: !v.upcoming.some((u) => u.id !== s.over)
    };
  }

  const FRESH = () => ({ friends: {}, rooms: {}, unread: {}, posts: [], fb: {}, over: null, commTab: 'chat' });
  let seen = '';
  const where = (s) => (s.chatWith ? (group(s.chatWith) ? 'circle' : 'dm') : s.checkout ? 'checkout' : s.sheet ? 'booked' : s.screen === 'community' ? { feed: 'feed', chat: 'circles', buddies: 'friends' }[s.commTab] : s.screen === 'circle' ? 'me' : s.screen === 'match' && s.ran ? 'matches' : s.screen);
  function attach(C) {
    const vals = C.prototype.renderVals, data = C.prototype.data;
    C.prototype.data = function () {
      const d = data.call(this);
      d.P.concat(PROGRAMS.map((p) => d.P.find((x) => x.id === p.id))).forEach((p) => { const o = p && programs[p.id]; if (o) Object.assign(p, { getThere: o.getThere, img: o.img, womenOnly: !!o.women, address: o.area }); });
      Object.assign(d.PEOPLE, PEOPLE); PROGRAMS.forEach((p) => { d.GOING[p.id] = p.going; });
      return d;
    };
    const put = C.prototype.setState; /* logging out or signing up clears the choices, but not the language */
    C.prototype.setState = function (u) { return put.call(this, u && 'prefs' in u && !u.prefs ? { ...u, prefs: spoken() } : u); };
    C.prototype.renderVals = function () {
      const real = this.state; /* the feed is your posts plus your friends' posts */
      this.state = { ...real, chatWith: null, buddyReq: real.friends || {}, posts: (real.posts || []).concat(POSTS.filter((p) => real.friends && real.friends[p.by])) };
      let v; try { v = vals.call(this); } finally { this.state = real; }
      return Object.assign(v, values(v, real), { showTabs: v.showTabs && !real.chatWith });
    };
  }
  function start() { Object.assign(comp.state, FRESH(), { prefs: spoken() }); }
  function rendered() {
    const w = where(comp.state); if (w !== seen) { seen = w; emit('screen', w); if (w === 'home' && joined) { joined = false; emit('joined', ''); } }
    const m = document.getElementById('room'); if (m) m.scrollTop = m.scrollHeight;
  }

  /* ---- used by the test layer ---- */
  const LANG = { en: 'English', zh: '中文', vi: 'Tiếng Việt', ko: '한국어' };
  const FILL = { onEmail: ['guest@example.com', 'guest'], onPw: ['password1', 'pass'], onFName: ['Guest', ''], onName: ['Guest', ''], onCode: ['123456', '123'] };
  let fast = false, CLASS = null;
  const wait = (fn, ms) => setTimeout(fn, fast ? 0 : ms);
  const make = (state) => { seen = ''; comp = new CLASS({}); start(); Object.assign(comp.state, state); comp.setState({}); };
  const find = (e) => {
    const [h, n = ''] = e.label.split('|');
    return [...ROOT.querySelectorAll(e.type === 'tap' ? '[data-h]' : '[data-t]')].find((el) => (e.type === 'tap' ? el.dataset.h === h && el.dataset.n === n : el.dataset.t === h));
  };
  return {
    auth, wire, redraw, wait, start, rendered, emit, find, TEXT, HINTS, RULES, LANG,
    attach: (C) => { CLASS = C; attach(C); }, onEvent: (fn) => listeners.push(fn), setFast: (on) => { fast = on; }, where: () => where(comp.state),
    lang: () => Object.keys(LANG).find((k) => ((comp.state.prefs || {}).lang || {})[LANG[k]]) || null,
    fresh(screen, lang) { base = lang || base; user = null; bookings = []; joined = false; make({ screen }); },
    /* Home, with an account made up for people who did not finish signing up. */
    home(lang) {
      if (!user) user = guest(lang);
      if (!user.prefs && comp.state.prefs) user.prefs = comp.state.prefs; /* skipped the last questions */
      set({ ...auth.restore(), screen: 'home', stack: [], sheet: false, checkout: false, chatWith: null, composeOpen: false, showFilters: false, areaSheet: false, editingProfile: false, auth: {}, authErr: '', ran: false, loading: false, dq: '', type: 'All', view: 'list' });
    },
    ensureBooking() { if (!bookings.length) { bookings.push({ programId: 'p7', slot: '19:00' }); set({ applied: auth.restore().applied }); booked('p7'); } },
    ensureFriend: befriend,
    classIsOver() { this.ensureBooking(); set({ over: bookings[0].programId, fb: {} }); },
    snapshot: () => structuredClone({ user, bookings, state: comp.state }),
    restore(x) { const c = structuredClone(x); user = c.user; bookings = c.bookings; if (c.state.screen === 'splash') c.state.screen = 'intro'; make(c.state); },
    /* Replay: does again what one recorded event did. Typed text was never recorded, so fields get stand-in text. */
    play(e) {
      if (e.label.startsWith('swipe|')) { const n = comp.state.intro + (e.label.endsWith('next') ? 1 : -1); set(n > 2 ? { screen: 'welcome' } : { intro: Math.max(0, n) }); return true; }
      if (e.label === 'useMyLocation') return true;
      if (comp.state.screen === 'splash' && e.label !== 'skipSplash') comp.setState({ screen: 'intro' }); /* long waits are cut short in a replay */
      const el = find(e); if (!el) return false;
      if (e.type === 'tap') { el.click(); return true; }
      const d = e.data || {}; el.value = d.q !== undefined ? d.q : (FILL[e.label] || ['· · ·', ''])[d.ok ? 0 : 1];
      el.dispatchEvent(new Event('input')); return true;
    }
  };
})();
document.addEventListener('keydown', (e) => { if (e.key === 'Enter' && !e.isComposing && e.keyCode !== 229 && e.target.id === 'chat-in') { e.preventDefault(); ROOT.querySelector('[data-h="sendChat"]').click(); } });
