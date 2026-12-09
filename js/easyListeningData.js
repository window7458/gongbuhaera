// 쉬운 듣기 연습 (듀오링고 / 매직스쿨버스 수준의 짧은 대화문)
// 수능특강 지문과 별개로, 부담 없이 듣고 이해하는 연습용이에요.
const EASY_LISTENING = [
  {
    id: "el1", title: "아침 인사",
    lines: [
      { spk: "A", en: "Good morning! Did you sleep well?", kr: "좋은 아침! 잘 잤어?" },
      { spk: "B", en: "Yes, I slept really well. How about you?", kr: "응, 정말 잘 잤어. 너는?" },
      { spk: "A", en: "Not really. I stayed up late reading.", kr: "별로. 늦게까지 책 읽느라 못 잤어." }
    ],
    q: { prompt: "B는 어젯밤에 어떻게 잤나요?", choices: ["아주 잘 잤다", "전혀 못 잤다", "책을 읽다가 늦게 잤다", "악몽을 꿨다"], answerIndex: 0 }
  },
  {
    id: "el2", title: "점심 메뉴 고르기",
    lines: [
      { spk: "A", en: "What do you want for lunch today?", kr: "오늘 점심 뭐 먹고 싶어?" },
      { spk: "B", en: "How about pizza? I haven't had it in a while.", kr: "피자 어때? 한동안 안 먹었잖아." },
      { spk: "A", en: "Sounds great! Let's order two large pizzas.", kr: "좋아! 라지 사이즈 두 판 시키자." }
    ],
    q: { prompt: "두 사람은 무엇을 주문하기로 했나요?", choices: ["햄버거", "피자", "김밥", "샐러드"], answerIndex: 1 }
  },
  {
    id: "el3", title: "날씨 이야기",
    lines: [
      { spk: "A", en: "Wow, it's raining so hard outside!", kr: "와, 밖에 비가 엄청 많이 오네!" },
      { spk: "B", en: "Really? I don't have an umbrella.", kr: "진짜? 나 우산 없는데." },
      { spk: "A", en: "Don't worry, you can borrow mine.", kr: "걱정 마, 내 거 빌려줄게." }
    ],
    q: { prompt: "B가 걱정하는 이유는 무엇인가요?", choices: ["차가 막혀서", "우산이 없어서", "지갑을 잃어버려서", "약속에 늦어서"], answerIndex: 1 }
  },
  {
    id: "el4", title: "반려동물 소개",
    lines: [
      { spk: "A", en: "Is this your dog? He's so cute!", kr: "이거 네 강아지야? 너무 귀엽다!" },
      { spk: "B", en: "Thanks! His name is Max. He loves running in the park.", kr: "고마워! 이름은 Max야. 공원에서 뛰는 걸 정말 좋아해." },
      { spk: "A", en: "How old is he?", kr: "몇 살이야?" },
      { spk: "B", en: "He's two years old.", kr: "두 살이야." }
    ],
    q: { prompt: "Max가 좋아하는 것은 무엇인가요?", choices: ["잠자기", "공원에서 뛰기", "물놀이", "장난감 씹기"], answerIndex: 1 }
  },
  {
    id: "el5", title: "학교 가는 길",
    lines: [
      { spk: "A", en: "Are you taking the bus to school today?", kr: "오늘 학교에 버스 타고 가?" },
      { spk: "B", en: "No, I'm walking. It's not far from my house.", kr: "아니, 걸어가. 우리 집에서 멀지 않거든." },
      { spk: "A", en: "That's nice. I have to take two buses.", kr: "좋겠다. 나는 버스를 두 번이나 타야 해." }
    ],
    q: { prompt: "B는 학교에 어떻게 가나요?", choices: ["버스 한 번", "버스 두 번", "걸어서", "자전거로"], answerIndex: 2 }
  },
  {
    id: "el6", title: "생일 선물",
    lines: [
      { spk: "A", en: "What did you get for your birthday?", kr: "생일 선물로 뭐 받았어?" },
      { spk: "B", en: "My parents gave me a new bike!", kr: "부모님이 새 자전거를 사 주셨어!" },
      { spk: "A", en: "Awesome! Can I see it after school?", kr: "멋지다! 방과 후에 봐도 돼?" }
    ],
    q: { prompt: "B가 생일에 받은 선물은 무엇인가요?", choices: ["새 신발", "새 자전거", "책", "게임기"], answerIndex: 1 }
  },
  {
    id: "el7", title: "숙제 확인",
    lines: [
      { spk: "A", en: "Did you finish your math homework?", kr: "수학 숙제 다 했어?" },
      { spk: "B", en: "Almost. I have two more questions left.", kr: "거의 다 했어. 두 문제 남았어." },
      { spk: "A", en: "Okay, let's check them together after class.", kr: "좋아, 수업 끝나고 같이 확인해 보자." }
    ],
    q: { prompt: "B는 숙제를 몇 문제 남겨두었나요?", choices: ["없음, 다 끝냄", "한 문제", "두 문제", "다섯 문제"], answerIndex: 2 }
  },
  {
    id: "el8", title: "쇼핑하기",
    lines: [
      { spk: "A", en: "Excuse me, how much is this shirt?", kr: "실례합니다, 이 셔츠 얼마예요?" },
      { spk: "B", en: "It's fifteen dollars. It's on sale today.", kr: "15달러예요. 오늘 세일 중이에요." },
      { spk: "A", en: "Great, I'll take two, please.", kr: "좋아요, 두 개 주세요." }
    ],
    q: { prompt: "손님은 셔츠를 몇 개 사기로 했나요?", choices: ["한 개", "두 개", "세 개", "사지 않음"], answerIndex: 1 }
  },
  {
    id: "el9", title: "주말 계획",
    lines: [
      { spk: "A", en: "Do you have any plans this weekend?", kr: "이번 주말에 무슨 계획 있어?" },
      { spk: "B", en: "I'm going to visit my grandmother in the countryside.", kr: "시골에 계신 할머니 뵈러 갈 거야." },
      { spk: "A", en: "That sounds lovely. Have a safe trip!", kr: "좋겠다. 조심히 다녀와!" }
    ],
    q: { prompt: "B는 주말에 어디로 가나요?", choices: ["바다", "할머니 댁", "학교", "친구 집"], answerIndex: 1 }
  },
  {
    id: "el10", title: "길 묻기",
    lines: [
      { spk: "A", en: "Excuse me, where is the nearest subway station?", kr: "실례합니다, 가장 가까운 지하철역이 어디예요?" },
      { spk: "B", en: "Go straight and turn left at the bakery.", kr: "직진하다가 빵집에서 왼쪽으로 도세요." },
      { spk: "A", en: "Thank you so much!", kr: "정말 감사합니다!" }
    ],
    q: { prompt: "지하철역을 찾으려면 어디에서 왼쪽으로 돌아야 하나요?", choices: ["학교 앞", "빵집", "은행", "병원"], answerIndex: 1 }
  },
  {
    id: "el11", title: "영화 보기",
    lines: [
      { spk: "A", en: "What time does the movie start?", kr: "영화 몇 시에 시작해?" },
      { spk: "B", en: "It starts at seven thirty.", kr: "7시 30분에 시작해." },
      { spk: "A", en: "Great, let's grab some popcorn first.", kr: "좋아, 먼저 팝콘 좀 사자." }
    ],
    q: { prompt: "영화는 몇 시에 시작하나요?", choices: ["6시 30분", "7시", "7시 30분", "8시"], answerIndex: 2 }
  },
  {
    id: "el12", title: "감기 걸림",
    lines: [
      { spk: "A", en: "You look tired. Are you okay?", kr: "피곤해 보여. 괜찮아?" },
      { spk: "B", en: "Not really. I think I caught a cold.", kr: "별로. 감기 걸린 것 같아." },
      { spk: "A", en: "You should get some rest and drink warm water.", kr: "좀 쉬고 따뜻한 물 마셔." }
    ],
    q: { prompt: "B의 상태는 어떤가요?", choices: ["감기에 걸렸다", "다리를 다쳤다", "배가 고프다", "졸리다"], answerIndex: 0 }
  },
  {
    id: "el13", title: "새 학년",
    lines: [
      { spk: "A", en: "Who's your homeroom teacher this year?", kr: "올해 담임 선생님이 누구셔?" },
      { spk: "B", en: "Mr. Park. He teaches science.", kr: "박 선생님이야. 과학 가르치셔." },
      { spk: "A", en: "Lucky! I heard he's really kind.", kr: "좋겠다! 정말 친절하시다고 들었어." }
    ],
    q: { prompt: "B의 담임 선생님은 무슨 과목을 가르치나요?", choices: ["영어", "수학", "과학", "체육"], answerIndex: 2 }
  },
  {
    id: "el14", title: "카페에서 주문",
    lines: [
      { spk: "A", en: "Hi, what can I get for you?", kr: "안녕하세요, 뭐 드릴까요?" },
      { spk: "B", en: "I'd like a small iced latte, please.", kr: "아이스 라떼 작은 사이즈로 주세요." },
      { spk: "A", en: "For here or to go?", kr: "매장에서 드시나요, 포장이신가요?" },
      { spk: "B", en: "To go, please.", kr: "포장이요." }
    ],
    q: { prompt: "B는 주문을 어떻게 받나요?", choices: ["매장에서 먹는다", "포장한다", "취소한다", "다시 주문한다"], answerIndex: 1 }
  },
  {
    id: "el15", title: "운동 계획",
    lines: [
      { spk: "A", en: "Do you want to go jogging with me tomorrow morning?", kr: "내일 아침에 나랑 조깅 갈래?" },
      { spk: "B", en: "Sure! What time should we meet?", kr: "좋아! 몇 시에 만날까?" },
      { spk: "A", en: "How about six thirty at the park?", kr: "공원에서 6시 30분 어때?" }
    ],
    q: { prompt: "두 사람은 어디에서 만나기로 했나요?", choices: ["학교", "공원", "카페", "체육관"], answerIndex: 1 }
  },
  {
    id: "el16", title: "물건 찾기",
    lines: [
      { spk: "A", en: "Have you seen my phone? I can't find it anywhere.", kr: "내 핸드폰 봤어? 어디에도 안 보여." },
      { spk: "B", en: "Did you check your backpack?", kr: "가방 안 확인해봤어?" },
      { spk: "A", en: "Oh, here it is! Thanks!", kr: "아, 여기 있네! 고마워!" }
    ],
    q: { prompt: "A가 잃어버린 것을 찾은 곳은 어디인가요?", choices: ["책상", "가방", "주머니", "침대"], answerIndex: 1 }
  },
  {
    id: "el17", title: "시험 준비",
    lines: [
      { spk: "A", en: "Are you ready for the math test tomorrow?", kr: "내일 수학 시험 준비됐어?" },
      { spk: "B", en: "Not yet. I still need to review chapter five.", kr: "아직. 5단원을 아직 복습해야 해." },
      { spk: "A", en: "Let's study together after school then.", kr: "그럼 방과 후에 같이 공부하자." }
    ],
    q: { prompt: "B가 아직 복습해야 하는 것은 무엇인가요?", choices: ["1단원", "3단원", "5단원", "전체"], answerIndex: 2 }
  },
  {
    id: "el18", title: "택배 받기",
    lines: [
      { spk: "A", en: "Did your package arrive yet?", kr: "택배 벌써 도착했어?" },
      { spk: "B", en: "Not yet. It says it will arrive tomorrow.", kr: "아직. 내일 도착한다고 되어 있어." },
      { spk: "A", en: "I hope it comes on time!", kr: "제때 오길 바라!" }
    ],
    q: { prompt: "B의 택배는 언제 도착할 예정인가요?", choices: ["오늘", "내일", "모레", "다음 주"], answerIndex: 1 }
  },
  {
    id: "el19", title: "동아리 가입",
    lines: [
      { spk: "A", en: "Are you going to join any clubs this year?", kr: "올해 동아리 가입할 거야?" },
      { spk: "B", en: "Yeah, I'm thinking about the photography club.", kr: "응, 사진 동아리 생각하고 있어." },
      { spk: "A", en: "That sounds fun. When do they meet?", kr: "재미있겠다. 언제 모여?" },
      { spk: "B", en: "Every Wednesday after school.", kr: "매주 수요일 방과 후에." }
    ],
    q: { prompt: "B가 가입하려는 동아리는 무엇인가요?", choices: ["미술부", "사진 동아리", "축구부", "음악 동아리"], answerIndex: 1 }
  },
  {
    id: "el20", title: "숙소 예약",
    lines: [
      { spk: "A", en: "Have you booked a hotel for the trip yet?", kr: "여행 갈 호텔 예약했어?" },
      { spk: "B", en: "Not yet, but I found one near the beach.", kr: "아직인데, 해변 근처에 하나 찾았어." },
      { spk: "A", en: "Sounds great. Book it before it sells out!", kr: "좋다. 매진되기 전에 예약해!" }
    ],
    q: { prompt: "B가 찾은 호텔의 위치는 어디인가요?", choices: ["시내", "공항 근처", "해변 근처", "산속"], answerIndex: 2 }
  },
  {
    id: "el21", title: "생일 파티 계획",
    lines: [
      { spk: "A", en: "What are you doing for your birthday this year?", kr: "올해 생일에 뭐 할 거야?" },
      { spk: "B", en: "I'm just having a small dinner with my family.", kr: "그냥 가족이랑 작게 저녁 먹으려고." },
      { spk: "A", en: "That sounds cozy. Happy early birthday!", kr: "아늑하겠다. 미리 생일 축하해!" }
    ],
    q: { prompt: "B는 생일에 무엇을 할 계획인가요?", choices: ["큰 파티를 연다", "가족과 저녁을 먹는다", "여행을 간다", "혼자 지낸다"], answerIndex: 1 }
  },
  {
    id: "el22", title: "잃어버린 우산",
    lines: [
      { spk: "A", en: "It's raining, but I don't have my umbrella.", kr: "비가 오는데 나 우산이 없어." },
      { spk: "B", en: "I have an extra one in my bag. You can borrow it.", kr: "나 가방에 여분 하나 있어. 빌려줄게." },
      { spk: "A", en: "You're a lifesaver, thanks!", kr: "완전 생명의 은인이다, 고마워!" }
    ],
    q: { prompt: "B는 A를 어떻게 도와주었나요?", choices: ["우산을 빌려줬다", "택시를 불러줬다", "우비를 줬다", "집까지 데려다줬다"], answerIndex: 0 }
  },
  {
    id: "el23", title: "새로운 취미",
    lines: [
      { spk: "A", en: "I started learning to play the guitar last month.", kr: "나 지난달부터 기타 배우기 시작했어." },
      { spk: "B", en: "That's awesome! How's it going so far?", kr: "멋지다! 지금까지 어때?" },
      { spk: "A", en: "It's harder than I thought, but really fun.", kr: "생각보다 어려운데 정말 재밌어." }
    ],
    q: { prompt: "A가 최근에 시작한 것은 무엇인가요?", choices: ["피아노 배우기", "기타 배우기", "그림 그리기", "요리 배우기"], answerIndex: 1 }
  },
  {
    id: "el24", title: "체육 시간",
    lines: [
      { spk: "A", en: "What are we doing in P.E. class today?", kr: "오늘 체육 시간에 뭐 해?" },
      { spk: "B", en: "I think we're playing basketball.", kr: "농구 할 것 같아." },
      { spk: "A", en: "Nice, I love basketball!", kr: "좋다, 나 농구 완전 좋아해!" }
    ],
    q: { prompt: "오늘 체육 시간에 할 활동은 무엇인가요?", choices: ["축구", "농구", "배드민턴", "달리기"], answerIndex: 1 }
  },
  {
    id: "el25", title: "휴대폰 배터리",
    lines: [
      { spk: "A", en: "My phone battery is almost dead.", kr: "내 핸드폰 배터리가 거의 없어." },
      { spk: "B", en: "I have a portable charger, do you want to use it?", kr: "나 보조배터리 있는데, 쓸래?" },
      { spk: "A", en: "Yes, please! Thank you so much.", kr: "응, 부탁해! 정말 고마워." }
    ],
    q: { prompt: "B가 A에게 빌려준 것은 무엇인가요?", choices: ["충전기 케이블", "보조배터리", "헤드폰", "새 핸드폰"], answerIndex: 1 }
  },
  {
    id: "el26", title: "주말 아르바이트",
    lines: [
      { spk: "A", en: "I heard you started a part-time job. How is it?", kr: "너 알바 시작했다며. 어때?" },
      { spk: "B", en: "It's tiring, but I like earning my own money.", kr: "힘든데, 내 돈 버는 게 좋아." },
      { spk: "A", en: "Where do you work?", kr: "어디서 일해?" },
      { spk: "B", en: "At a bakery near my house.", kr: "우리 집 근처 빵집에서." }
    ],
    q: { prompt: "B는 어디에서 아르바이트를 하나요?", choices: ["카페", "빵집", "편의점", "서점"], answerIndex: 1 }
  }
];
