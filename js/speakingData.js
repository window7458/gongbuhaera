// 스피킹 연습용 표현 데이터
// 1) 기존 단어/문장 발음 연습(WORD/SENTENCE)
// 2) 2022 개정 영어과 교육과정 "의사소통 기능" 표현 목록에서 뽑은 상황별 회화 표현(EXPRESSION_CATEGORIES)

const SPEAKING_ITEMS = [
  { id:"w1", text:"vegetable", meaning:"채소", note:"veg-uh-tuh-bl, 강세는 첫 음절", level:"word" },
  { id:"w2", text:"comfortable", meaning:"편안한", note:"com-f(er)-tuh-bl, 3음절처럼 빠르게", level:"word" },
  { id:"w3", text:"particularly", meaning:"특히", note:"par-TIC-yuh-ler-ly", level:"word" },
  { id:"w4", text:"world", meaning:"세계", note:"r과 l 발음 순서 주의", level:"word" },
  { id:"w5", text:"clothes", meaning:"옷", note:"th 발음 생략하듯 클로우즈", level:"word" },
  { id:"w6", text:"thorough", meaning:"철저한", note:"th + er-oh, r 발음 약하게", level:"word" },
  { id:"w7", text:"rural", meaning:"시골의", note:"r 발음 두 번 연속", level:"word" },
  { id:"w8", text:"squirrel", meaning:"다람쥐", note:"skwer-uhl, 한 음절처럼 빠르게", level:"word" },
  { id:"w9", text:"entrepreneur", meaning:"기업가", note:"강세 마지막 음절", level:"word" },
  { id:"w10", text:"colonel", meaning:"대령", note:"철자와 다르게 '커널'로 발음", level:"word" },
  { id:"s1", text:"I would rather stay home than go out tonight.", meaning:"오늘 밤 나가는 것보다 집에 있는 게 낫겠다.", note:"would rather는 붙여서 빠르게", level:"sentence" },
  { id:"s2", text:"She's been working on this project for three months.", meaning:"그녀는 이 프로젝트를 3개월째 하고 있다.", note:"has been -ing 리듬", level:"sentence" },
  { id:"s3", text:"Could you possibly help me with this?", meaning:"이거 좀 도와주실 수 있나요?", note:"부드럽게 이어서", level:"sentence" },
  { id:"s4", text:"It's not as easy as it looks.", meaning:"보이는 것만큼 쉽지 않다.", note:"as~as 리듬 강세", level:"sentence" },
  { id:"s5", text:"The more you practice, the better you get.", meaning:"연습할수록 더 잘하게 된다.", note:"the more~the better 강세", level:"sentence" },
  { id:"w11", text:"February", meaning:"2월", note:"Feb-ru-ary, 첫 r은 약하게", level:"word" },
  { id:"w12", text:"chocolate", meaning:"초콜릿", note:"choc-lit, 2음절처럼 빠르게", level:"word" },
  { id:"w13", text:"vegetable", meaning:"야채", note:"veg-ta-bl", level:"word" },
  { id:"w14", text:"library", meaning:"도서관", note:"lai-brer-y, r 발음 주의", level:"word" },
  { id:"w15", text:"beautiful", meaning:"아름다운", note:"byu-ti-fl", level:"word" },
  { id:"w16", text:"often", meaning:"자주", note:"t는 보통 묵음", level:"word" },
  { id:"w17", text:"island", meaning:"섬", note:"s는 묵음, ai-luhnd", level:"word" },
  { id:"w18", text:"Wednesday", meaning:"수요일", note:"d는 묵음, wenz-day", level:"word" },
  { id:"w19", text:"comfortable", meaning:"편안한", note:"comf-ta-bl", level:"word" },
  { id:"w20", text:"through", meaning:"~을 통해", note:"th + roo", level:"word" },
  { id:"s6", text:"I'm looking forward to seeing you this weekend.", meaning:"이번 주말에 너를 만나기를 기대하고 있어.", note:"looking forward to -ing", level:"sentence" },
  { id:"s7", text:"It took me longer than I expected.", meaning:"생각했던 것보다 더 오래 걸렸어.", note:"took~than 리듬", level:"sentence" },
  { id:"s8", text:"I used to live near the beach when I was young.", meaning:"어릴 때 바닷가 근처에 살았었어.", note:"used to는 붙여서 '유스투'처럼", level:"sentence" },
  { id:"s9", text:"Would you mind opening the window a little?", meaning:"창문 좀 열어주실 수 있나요?", note:"Would you mind -ing", level:"sentence" },
  { id:"s10", text:"I can't believe how fast this year has gone by.", meaning:"올해가 얼마나 빨리 지나갔는지 믿기지 않아.", note:"has gone by 강세", level:"sentence" },
  { id:"s11", text:"She apologized for being late to the meeting.", meaning:"그녀는 회의에 늦은 것에 대해 사과했다.", note:"apologized for -ing", level:"sentence" },
  { id:"s12", text:"He's not as tall as his older brother.", meaning:"그는 형만큼 키가 크지 않다.", note:"not as~as 리듬", level:"sentence" },
  { id:"s13", text:"We should leave now if we want to catch the train.", meaning:"기차를 타려면 지금 출발해야 해.", note:"if절 강세", level:"sentence" },
  { id:"s14", text:"I wonder what she meant by that comment.", meaning:"그녀가 그 말을 무슨 뜻으로 했는지 궁금해.", note:"I wonder + wh절", level:"sentence" },
  { id:"s15", text:"Take your time, there's no rush at all.", meaning:"천천히 해, 전혀 서두를 필요 없어.", note:"no rush at all 강세", level:"sentence" },
  { id:"w21", text:"schedule", meaning:"일정", note:"미국식은 skej-ool", level:"word" },
  { id:"w22", text:"receipt", meaning:"영수증", note:"p는 묵음, ri-seet", level:"word" },
  { id:"w23", text:"suburb", meaning:"교외", note:"강세는 첫 음절", level:"word" },
  { id:"w24", text:"available", meaning:"이용 가능한", note:"uh-vay-luh-bl", level:"word" },
  { id:"w25", text:"opportunity", meaning:"기회", note:"강세는 3번째 음절", level:"word" },
  { id:"s16", text:"I'd rather walk than wait for the bus.", meaning:"버스 기다리느니 차라리 걷겠어.", note:"would rather A than B", level:"sentence" },
  { id:"s17", text:"By the time I got there, the store was closed.", meaning:"내가 도착했을 땐 가게가 이미 닫혀 있었어.", note:"by the time + 과거완료 느낌", level:"sentence" },
  { id:"s18", text:"He seems to be in a good mood today.", meaning:"그는 오늘 기분이 좋아 보여.", note:"seem to be", level:"sentence" },
  { id:"s19", text:"I haven't decided what to major in yet.", meaning:"아직 뭘 전공할지 못 정했어.", note:"what to + 동사원형", level:"sentence" },
  { id:"s20", text:"Let's just agree to disagree on this one.", meaning:"이 문제는 그냥 서로 의견 차이를 인정하자.", note:"agree to disagree", level:"sentence" },
];

function randomSpeakingSet(count) {
  const shuffled = [...SPEAKING_ITEMS].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, count || 5);
}

const EXPRESSION_CATEGORIES = [
  { category: "자기소개 & 인사하기", items: [
    { en: "My name is John. I'm from the north of Canada.", kr: "제 이름은 John이에요. 캐나다 북부 출신이에요." },
    { en: "Nice to meet you. I've been looking forward to meeting you.", kr: "만나서 반가워요. 만나뵙기를 기대하고 있었어요." },
    { en: "How's it going? What's up?", kr: "어떻게 지내? 별일 없어?" },
    { en: "Long time no see! It's been a long time.", kr: "오랜만이야! 정말 오랜만이네." },
    { en: "Take care. See you later!", kr: "잘 지내. 나중에 보자!" },
  ]},
  { category: "시간/날짜 말하기", items: [
    { en: "What time is it? It's a quarter to six.", kr: "몇 시야? 6시 15분 전이야." },
    { en: "Do you have the time? It's ten forty-five.", kr: "지금 몇 시인지 아세요? 10시 45분이에요." },
    { en: "The train leaves at three o'clock.", kr: "기차는 3시에 출발해요." },
  ]},
  { category: "사람/사물/장소 묘사하기", items: [
    { en: "Tom is tall and slim. Mary has long brown hair.", kr: "Tom은 키가 크고 날씬해. Mary는 긴 갈색 머리를 가지고 있어." },
    { en: "It's blue and it's made of plastic. It has four doors.", kr: "그건 파란색이고 플라스틱으로 만들어졌어. 문이 네 개 있어." },
    { en: "Seoul is the capital city of Korea. It's famous for its palaces.", kr: "서울은 한국의 수도예요. 궁궐로 유명해요." },
    { en: "Last week, I visited Jejudo. It was cool, but windy.", kr: "지난주에 제주도에 갔었어. 시원했지만 바람이 많이 불었어." },
  ]},
  { category: "동의하기", items: [
    { en: "Me, too. I agree.", kr: "나도 그래. 동의해." },
    { en: "That's a good idea. That's right.", kr: "좋은 생각이야. 맞아." },
    { en: "Exactly! Of course!", kr: "정확해! 당연하지!" },
  ]},
  { category: "이의 제기하기 & 반박하기", items: [
    { en: "I don't think so. I disagree with you.", kr: "난 그렇게 생각하지 않아. 너에게 동의하지 않아." },
    { en: "That isn't true. You're wrong.", kr: "그건 사실이 아니야. 네가 틀렸어." },
    { en: "What do you think? Don't you agree?", kr: "너는 어떻게 생각해? 동의하지 않니?" },
  ]},
  { category: "확실성/가능성 표현하기", items: [
    { en: "I'm not sure. Are you certain about that?", kr: "확실하지 않아. 그거 확실해?" },
    { en: "It is possible that it will rain tomorrow.", kr: "내일 비가 올 가능성이 있어." },
    { en: "Perhaps they will come later.", kr: "아마 그들은 나중에 올 거야." },
  ]},
  { category: "의무 & 허가 표현하기", items: [
    { en: "You have to finish this by tomorrow.", kr: "너는 이걸 내일까지 끝내야 해." },
    { en: "May I open the window? Yes, you may.", kr: "창문을 열어도 될까요? 네, 그러세요." },
    { en: "I'm afraid that's not possible.", kr: "죄송하지만 그건 불가능해요." },
  ]},
  { category: "능력 표현하기", items: [
    { en: "I can speak three languages.", kr: "나는 세 개 언어를 할 수 있어." },
    { en: "I'm not good at singing, but I love dancing.", kr: "나는 노래는 잘 못하지만 춤추는 건 정말 좋아해." },
    { en: "Do you know how to ride a bike?", kr: "너 자전거 탈 줄 알아?" },
  ]},
  { category: "바람 & 의도 표현하기", items: [
    { en: "I'd like to visit Paris someday.", kr: "언젠가 파리에 가보고 싶어." },
    { en: "I'm looking forward to the summer vacation.", kr: "여름방학이 정말 기대돼." },
    { en: "I'm planning to study abroad next year.", kr: "내년에 유학을 갈 계획이야." },
  ]},
  { category: "기쁨 & 희망 표현하기", items: [
    { en: "That's wonderful! I feel so happy.", kr: "정말 멋지다! 너무 행복해." },
    { en: "I can't wait for the concert!", kr: "콘서트가 너무 기다려져!" },
    { en: "I'm excited about the trip.", kr: "여행이 너무 기대돼." },
  ]},
  { category: "슬픔 & 걱정 표현하기", items: [
    { en: "I feel really sad about what happened.", kr: "일어난 일 때문에 정말 슬퍼." },
    { en: "I'm worried about the exam tomorrow.", kr: "내일 시험이 걱정돼." },
    { en: "What's wrong? What's the matter?", kr: "무슨 일이야? 무슨 문제 있어?" },
  ]},
  { category: "위로하기 & 안심시키기", items: [
    { en: "Don't worry. Everything will be okay.", kr: "걱정하지 마. 다 잘 될 거야." },
    { en: "Cheer up! Things will be better soon.", kr: "힘내! 곧 좋아질 거야." },
    { en: "That's too bad. I'm so sorry to hear that.", kr: "정말 안됐다. 그 말을 들으니 너무 유감이야." },
  ]},
  { category: "안도감 & 공감 표현하기", items: [
    { en: "That's a relief! Thank goodness.", kr: "다행이다! 정말 다행이야." },
    { en: "I understand how you feel. I feel the same way.", kr: "네 기분 이해해. 나도 같은 마음이야." },
  ]},
  { category: "좋아하는 것 & 선호 표현하기", items: [
    { en: "I really enjoy reading mystery novels.", kr: "나는 추리 소설 읽는 걸 정말 좋아해." },
    { en: "I prefer tea to coffee.", kr: "나는 커피보다 차를 더 좋아해." },
    { en: "What's your favorite movie?", kr: "네가 제일 좋아하는 영화가 뭐야?" },
  ]},
  { category: "놀람 & 관심 표현하기", items: [
    { en: "What a surprise! I just can't believe this.", kr: "정말 놀랍다! 도저히 믿을 수가 없어." },
    { en: "I'm really interested in space exploration.", kr: "나는 우주 탐사에 정말 관심이 많아." },
    { en: "How interesting! Tell me more.", kr: "정말 흥미롭다! 더 얘기해줘." },
  ]},
  { category: "제안하기 & 권유하기", items: [
    { en: "Let's grab lunch together.", kr: "같이 점심 먹자." },
    { en: "Why don't we watch a movie tonight?", kr: "오늘 밤 영화 보는 거 어때?" },
    { en: "You'd better take an umbrella. It looks like rain.", kr: "우산 챙기는 게 좋겠어. 비가 올 것 같아." },
  ]},
  { category: "도움 제안하기 & 요청하기", items: [
    { en: "Can I help you with that?", kr: "그거 제가 도와드릴까요?" },
    { en: "Could you give me a hand with these bags?", kr: "이 가방들 좀 도와주실 수 있나요?" },
    { en: "No problem. Sure, I'll help you.", kr: "문제없어요. 물론, 도와드릴게요." },
  ]},
  { category: "조언 구하기 & 주기", items: [
    { en: "If I were you, I'd talk to the teacher first.", kr: "내가 너라면, 먼저 선생님께 말씀드릴 거야." },
    { en: "Could you give me some advice about my essay?", kr: "제 에세이에 대해 조언 좀 해주실 수 있나요?" },
    { en: "Why don't you take a break for a while?", kr: "잠시 쉬는 게 어때?" },
  ]},
  { category: "감사 & 사과하기", items: [
    { en: "Thank you so much for your help.", kr: "도와주셔서 정말 감사해요." },
    { en: "I really appreciate what you've done.", kr: "해주신 것에 정말 감사드려요." },
    { en: "I'm so sorry about that. Please forgive me.", kr: "그것에 대해 정말 죄송해요. 용서해 주세요." },
    { en: "That's all right. It doesn't matter.", kr: "괜찮아요. 상관없어요." },
  ]},
  { category: "축하하기 & 격려하기", items: [
    { en: "Congratulations on your graduation!", kr: "졸업 축하해!" },
    { en: "You did a great job!", kr: "정말 잘했어!" },
    { en: "You can do it! Don't give up.", kr: "넌 할 수 있어! 포기하지 마." },
  ]},
  { category: "전화 통화하기", items: [
    { en: "Hello, this is Jason speaking. May I speak to Mr. Kim, please?", kr: "여보세요, 저 Jason인데요. Kim 선생님과 통화할 수 있을까요?" },
    { en: "Can I leave a message? Can I call you back later?", kr: "메시지 남겨도 될까요? 나중에 다시 전화드려도 될까요?" },
    { en: "Sorry, who's calling, please?", kr: "죄송하지만 누구세요?" },
  ]},
  { category: "발표 시작하기", items: [
    { en: "Hello everyone, I'm very happy to be speaking with you today.", kr: "안녕하세요 여러분, 오늘 여러분과 이야기하게 되어 매우 기뻐요." },
    { en: "Today, I'd like to talk about my favorite hobby.", kr: "오늘 저는 제가 가장 좋아하는 취미에 대해 이야기하고 싶어요." },
    { en: "The purpose of this presentation is to introduce our project.", kr: "이 발표의 목적은 저희 프로젝트를 소개하는 것입니다." },
  ]},
  { category: "발표 마무리하기", items: [
    { en: "Thank you for your attention. That's all I want to say.", kr: "경청해 주셔서 감사합니다. 제가 하고 싶은 말은 여기까지예요." },
    { en: "To sum up, practice is the key to success.", kr: "요약하자면, 연습이 성공의 비결이에요." },
    { en: "Does anyone have any questions?", kr: "질문 있으신 분 계신가요?" },
  ]},
  { category: "되묻기 & 명확히 하기", items: [
    { en: "I'm sorry? Could you say that again, please?", kr: "죄송한데요? 다시 한번 말씀해 주시겠어요?" },
    { en: "What do you mean by that?", kr: "그게 무슨 뜻이에요?" },
    { en: "Could you speak more slowly, please?", kr: "좀 더 천천히 말씀해 주시겠어요?" },
    { en: "Do you understand? Does that answer your question?", kr: "이해되세요? 질문에 답이 되었나요?" },
  ]},
];

function randomExpressionSet(count) {
  const all = EXPRESSION_CATEGORIES.flatMap(c => c.items.map(it => ({ ...it, category: c.category })));
  const shuffled = [...all].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, count || 5);
}
