// 미니 잉글리시: BBC 6 Minute English 같은 "2명이 흥미로운 주제로 대화 + 오늘의 표현 + 확인문제" 포맷을
// 오리지널 대본으로 새로 구성한 짧은 버전(약 30초~1분15초 분량, 6분짜리 원본보다 훨씬 짧게).
// 실제 BBC 콘텐츠를 그대로 쓴 게 아니라 같은 형식/난이도로 새로 쓴 자체 제작 대본이에요.
const MINI_ENGLISH = [
  {
    id: "me1", title: "Why do we dream?", topic: "심리/과학",
    lines: [
      { spk: "Sam", en: "Do you remember your dreams, Amy?" },
      { spk: "Amy", en: "Sometimes. Last night I dreamed I was flying over my hometown." },
      { spk: "Sam", en: "Nice! Scientists say dreams help our brain process emotions." },
      { spk: "Amy", en: "Really? So dreaming is actually useful?" },
      { spk: "Sam", en: "Exactly. It's like your brain is sorting out the day's events while you sleep." },
      { spk: "Amy", en: "That makes me feel better about my weird dreams." }
    ],
    vocab: [
      { word: "process", meaning: "처리하다", example: "The brain processes information while we sleep." },
      { word: "sort out", meaning: "정리하다, 해결하다", example: "I need to sort out my schedule for next week." }
    ],
    q: { prompt: "과학자들은 꿈이 어떤 역할을 한다고 말하나요?", choices: ["미래를 예측해준다", "감정을 처리하도록 돕는다", "기억을 지워준다", "체력을 회복시킨다"], answerIndex: 1 }
  },
  {
    id: "me2", title: "The power of a smile", topic: "심리",
    lines: [
      { spk: "Jack", en: "You always smile at strangers on the street. Why?" },
      { spk: "Lucy", en: "Studies show smiling can actually improve your mood." },
      { spk: "Jack", en: "Even if you're not really happy?" },
      { spk: "Lucy", en: "Yep, your brain reacts to the smile itself, not just the feeling." },
      { spk: "Jack", en: "Interesting. Maybe I should smile more, then." }
    ],
    vocab: [
      { word: "mood", meaning: "기분", example: "Good music can lift your mood." },
      { word: "react", meaning: "반응하다", example: "The audience reacted with laughter." }
    ],
    q: { prompt: "Lucy가 말한 미소의 효과는 무엇인가요?", choices: ["체온을 낮춰준다", "기분을 좋아지게 한다", "집중력을 떨어뜨린다", "수면을 방해한다"], answerIndex: 1 }
  },
  {
    id: "me3", title: "Why cats purr", topic: "동물",
    lines: [
      { spk: "Mina", en: "My cat purrs even when she's alone. Why does she do that?" },
      { spk: "Tom", en: "Purring isn't just about happiness. Cats also purr when they're stressed." },
      { spk: "Mina", en: "Wait, so purring can mean the opposite of relaxed?" },
      { spk: "Tom", en: "Right. Some experts think it helps cats calm themselves down." },
      { spk: "Mina", en: "Cats are more complicated than I thought!" }
    ],
    vocab: [
      { word: "stressed", meaning: "스트레스를 받는", example: "She looked stressed before the exam." },
      { word: "calm down", meaning: "진정시키다, 진정하다", example: "Take a deep breath to calm down." }
    ],
    q: { prompt: "고양이의 골골거림에 대한 설명으로 옳은 것은?", choices: ["항상 행복할 때만 낸다", "스트레스를 받을 때도 낼 수 있다", "배고플 때만 낸다", "새끼 고양이만 낸다"], answerIndex: 1 }
  },
  {
    id: "me4", title: "The history of chocolate", topic: "역사/음식",
    lines: [
      { spk: "Dan", en: "Did you know chocolate used to be a drink, not candy?" },
      { spk: "Ella", en: "Really? I always imagined ancient people eating chocolate bars." },
      { spk: "Dan", en: "Nope, the Aztecs mixed cacao with water and spices." },
      { spk: "Ella", en: "Sounds bitter. When did it become sweet?" },
      { spk: "Dan", en: "Europeans started adding sugar centuries later." }
    ],
    vocab: [
      { word: "mix", meaning: "섞다", example: "Mix the flour with the eggs." },
      { word: "bitter", meaning: "쓴", example: "Dark chocolate can taste quite bitter." }
    ],
    q: { prompt: "고대 아즈텍인들은 카카오를 어떻게 먹었나요?", choices: ["단단한 바 형태로", "물과 향신료를 섞은 음료로", "구워서 과자처럼", "얼려서"], answerIndex: 1 }
  },
  {
    id: "me5", title: "Do plants talk to each other?", topic: "과학/자연",
    lines: [
      { spk: "Rio", en: "Believe it or not, plants can send warning signals to each other." },
      { spk: "Kate", en: "Signals? Like, they talk?" },
      { spk: "Rio", en: "Not with words. They release chemicals in the air." },
      { spk: "Kate", en: "So one plant can warn its neighbors about danger?" },
      { spk: "Rio", en: "Exactly, like when insects start eating their leaves." }
    ],
    vocab: [
      { word: "release", meaning: "방출하다, 내보내다", example: "The plant releases a chemical when it's damaged." },
      { word: "warn", meaning: "경고하다", example: "The sign warns visitors about the cliff." }
    ],
    q: { prompt: "식물이 이웃 식물에게 위험을 알리는 방법은?", choices: ["뿌리로 진동을 보낸다", "화학 물질을 공기 중에 방출한다", "소리를 낸다", "색깔을 바꾼다"], answerIndex: 1 }
  },
  {
    id: "me6", title: "Is multitasking really efficient?", topic: "생산성",
    lines: [
      { spk: "Ben", en: "I always text while doing homework. It saves time, right?" },
      { spk: "Nora", en: "Actually, research shows multitasking can slow you down." },
      { spk: "Ben", en: "Slow me down? But I'm doing two things at once!" },
      { spk: "Nora", en: "Your brain keeps switching between tasks, and that wastes energy." },
      { spk: "Ben", en: "Huh, maybe I should focus on one thing at a time." }
    ],
    vocab: [
      { word: "switch", meaning: "전환하다, 바꾸다", example: "I switched from tea to coffee." },
      { word: "focus on", meaning: "~에 집중하다", example: "Try to focus on one task at a time." }
    ],
    q: { prompt: "Nora가 설명한 멀티태스킹의 문제점은?", choices: ["시력이 나빠진다", "뇌가 작업 전환에 에너지를 낭비한다", "잠을 더 많이 자게 된다", "기억력이 좋아진다"], answerIndex: 1 }
  },
  {
    id: "me7", title: "Why we get goosebumps", topic: "신체/과학",
    lines: [
      { spk: "Leo", en: "I got goosebumps watching that scary movie last night." },
      { spk: "Zoe", en: "It's an old survival reflex from our ancestors." },
      { spk: "Leo", en: "Survival? What does it have to do with fear?" },
      { spk: "Zoe", en: "It used to make body hair stand up to look bigger to predators." },
      { spk: "Leo", en: "So my body still thinks it needs to scare off a wild animal." }
    ],
    vocab: [
      { word: "ancestor", meaning: "조상", example: "Our ancestors lived very differently from us." },
      { word: "predator", meaning: "포식자", example: "Rabbits are always alert for predators." }
    ],
    q: { prompt: "소름이 돋는 반사작용은 원래 어떤 목적이었나요?", choices: ["체온을 유지하기 위해", "포식자에게 더 커 보이기 위해", "물속에서 헤엄치기 위해", "잠을 잘 자기 위해"], answerIndex: 1 }
  },
  {
    id: "me8", title: "The science of yawning", topic: "신체/과학",
    lines: [
      { spk: "Ava", en: "Why is yawning so contagious? You just yawned because I did." },
      { spk: "Milo", en: "Some scientists think it's connected to empathy." },
      { spk: "Ava", en: "Empathy? Like, caring about others?" },
      { spk: "Milo", en: "Right, we're more likely to catch a yawn from someone close to us." },
      { spk: "Ava", en: "That's oddly sweet for something so annoying." }
    ],
    vocab: [
      { word: "contagious", meaning: "전염되는, 옮기 쉬운", example: "Laughter can be really contagious." },
      { word: "empathy", meaning: "공감", example: "She showed a lot of empathy toward her friend." }
    ],
    q: { prompt: "하품이 전염되는 것과 관련 있다고 여겨지는 것은?", choices: ["체력", "공감 능력", "시력", "기억력"], answerIndex: 1 }
  },
  {
    id: "me9", title: "Why we procrastinate", topic: "심리",
    lines: [
      { spk: "Chris", en: "I always put off my homework until the last minute. Why do I do that?" },
      { spk: "Yuna", en: "Procrastination is often about avoiding uncomfortable feelings, not laziness." },
      { spk: "Chris", en: "Wait, so it's not because I'm lazy?" },
      { spk: "Yuna", en: "Right, your brain is just choosing short-term comfort over the task." },
      { spk: "Chris", en: "That explains a lot about my study habits." }
    ],
    vocab: [
      { word: "put off", meaning: "미루다", example: "Don't put off your homework until tomorrow." },
      { word: "avoid", meaning: "피하다", example: "She avoided eye contact during the interview." }
    ],
    q: { prompt: "미루는 습관의 진짜 원인으로 설명된 것은?", choices: ["게으름", "불편한 감정을 피하려는 것", "시간 관리 능력 부족", "체력 저하"], answerIndex: 1 }
  },
  {
    id: "me10", title: "Why music gives us chills", topic: "음악/과학",
    lines: [
      { spk: "Jin", en: "That song gave me chills during the chorus." },
      { spk: "Emma", en: "Your brain releases dopamine at unexpected musical moments." },
      { spk: "Jin", en: "Dopamine? Isn't that the same chemical linked to food or rewards?" },
      { spk: "Emma", en: "Exactly, music can trigger the same reward system." },
      { spk: "Jin", en: "No wonder I want to listen to it again and again." }
    ],
    vocab: [
      { word: "chills", meaning: "소름, 전율", example: "The performance gave the audience chills." },
      { word: "trigger", meaning: "촉발하다, 유발하다", example: "Loud noises can trigger a headache." }
    ],
    q: { prompt: "음악이 소름을 유발하는 것과 관련된 뇌 물질은?", choices: ["아드레날린", "도파민", "멜라토닌", "세로토닌"], answerIndex: 1 }
  },
  {
    id: "me11", title: "Why do we get hiccups?", topic: "신체/과학",
    lines: [
      { spk: "Tom", en: "I've had hiccups for ten minutes now. It's so annoying." },
      { spk: "Mia", en: "It happens when your diaphragm suddenly contracts." },
      { spk: "Tom", en: "What causes that to happen?" },
      { spk: "Mia", en: "Eating too fast or drinking soda can trigger it." },
      { spk: "Tom", en: "I did drink soda really fast just now." }
    ],
    vocab: [
      { word: "contract", meaning: "수축하다", example: "Muscles contract when you exercise." },
      { word: "trigger", meaning: "유발하다", example: "Stress can trigger headaches." }
    ],
    q: { prompt: "딸꾹질은 어떤 근육이 갑자기 수축할 때 일어나나요?", choices: ["심장", "횡격막", "위장", "폐"], answerIndex: 1 }
  },
  {
    id: "me12", title: "The science of blushing", topic: "심리/신체",
    lines: [
      { spk: "Ben", en: "Why do I always blush when I get embarrassed?" },
      { spk: "Sara", en: "It's because blood vessels in your face widen suddenly." },
      { spk: "Ben", en: "Can I control it?" },
      { spk: "Sara", en: "Not really, it's an automatic reaction you can't stop easily." },
      { spk: "Ben", en: "Great, so I just have to live with it." }
    ],
    vocab: [
      { word: "blood vessel", meaning: "혈관", example: "Exercise helps keep blood vessels healthy." },
      { word: "automatic", meaning: "자동적인", example: "Breathing is mostly an automatic process." }
    ],
    q: { prompt: "얼굴이 붉어지는 이유로 설명된 것은?", choices: ["체온 상승", "혈관이 넓어짐", "근육 수축", "땀 분비"], answerIndex: 1 }
  },
  {
    id: "me13", title: "Why we crave sugar", topic: "건강/과학",
    lines: [
      { spk: "Nora", en: "I always want something sweet after dinner." },
      { spk: "Leo", en: "Sugar triggers dopamine release, so it feels rewarding." },
      { spk: "Nora", en: "So it's basically training my brain to want more?" },
      { spk: "Leo", en: "Pretty much. That's why cravings can be hard to control." },
      { spk: "Nora", en: "I guess I should keep some fruit around instead." }
    ],
    vocab: [
      { word: "crave", meaning: "갈망하다", example: "She craves chocolate every afternoon." },
      { word: "rewarding", meaning: "보상이 되는", example: "Helping others can feel rewarding." }
    ],
    q: { prompt: "설탕을 먹고 싶어지는 것과 관련된 뇌 물질은?", choices: ["도파민", "멜라토닌", "인슐린", "아드레날린"], answerIndex: 0 }
  },
  {
    id: "me14", title: "How habits form", topic: "심리/생산성",
    lines: [
      { spk: "Ava", en: "How did you start running every morning?" },
      { spk: "Noah", en: "I started small, just five minutes a day." },
      { spk: "Ava", en: "Just five minutes? That seems too easy." },
      { spk: "Noah", en: "That's the point, small habits are easier to keep going." },
      { spk: "Ava", en: "Maybe I'll try that with reading." }
    ],
    vocab: [
      { word: "habit", meaning: "습관", example: "Reading before bed is a good habit." },
      { word: "keep going", meaning: "계속하다", example: "It's hard to keep going when you're tired." }
    ],
    q: { prompt: "Noah가 습관을 만든 방법은?", choices: ["처음부터 크게 시작했다", "작게 시작했다", "친구와 내기를 했다", "앱을 사용했다"], answerIndex: 1 }
  },
  {
    id: "me15", title: "Why we forget names", topic: "심리/기억", 
    lines: [
      { spk: "Ella", en: "I met someone yesterday and forgot their name in five seconds." },
      { spk: "Max", en: "That's really common, names are surprisingly hard to remember." },
      { spk: "Ella", en: "Why is that? I remember faces fine." },
      { spk: "Max", en: "Names don't connect to other memories the way faces do." },
      { spk: "Ella", en: "That explains a lot about my awkward conversations." }
    ],
    vocab: [
      { word: "connect", meaning: "연결되다", example: "The two ideas connect in an interesting way." },
      { word: "awkward", meaning: "어색한", example: "There was an awkward silence after the question." }
    ],
    q: { prompt: "이름을 잘 잊어버리는 이유로 설명된 것은?", choices: ["얼굴보다 정보가 적어서", "다른 기억과 잘 연결되지 않아서", "너무 짧아서", "발음이 어려워서"], answerIndex: 1 }
  },
  {
    id: "me16", title: "Why we procrastinate on chores", topic: "심리/생산성",
    lines: [
      { spk: "Kai", en: "I keep putting off cleaning my room." },
      { spk: "Ruby", en: "Big tasks feel overwhelming, so our brain avoids starting." },
      { spk: "Kai", en: "So what's the trick to actually start?" },
      { spk: "Ruby", en: "Break it into tiny steps, like just clearing your desk first." },
      { spk: "Kai", en: "Okay, I'll start with just the desk today." }
    ],
    vocab: [
      { word: "overwhelming", meaning: "압도적인", example: "The amount of homework felt overwhelming." },
      { word: "break into", meaning: "잘게 나누다", example: "Break the project into smaller tasks." }
    ],
    q: { prompt: "청소를 미루는 것을 극복하는 방법으로 제안된 것은?", choices: ["한 번에 다 하기", "작은 단계로 나누기", "다른 사람에게 시키기", "그냥 무시하기"], answerIndex: 1 }
  },
  {
    id: "me17", title: "The truth about multivitamins", topic: "건강",
    lines: [
      { spk: "Dana", en: "I take a multivitamin every morning just in case." },
      { spk: "Eli", en: "Studies show most people don't actually need one if they eat well." },
      { spk: "Dana", en: "Really? I thought it was always good to take extra vitamins." },
      { spk: "Eli", en: "Not necessarily, too much of some vitamins can even be harmful." },
      { spk: "Dana", en: "I guess I should focus on my diet instead." }
    ],
    vocab: [
      { word: "necessarily", meaning: "반드시", example: "Expensive doesn't necessarily mean better." },
      { word: "harmful", meaning: "해로운", example: "Too much sun exposure can be harmful." }
    ],
    q: { prompt: "종합비타민에 대해 설명된 내용은?", choices: ["누구에게나 꼭 필요하다", "잘 먹으면 대부분 불필요할 수 있다", "부작용이 전혀 없다", "매일 두 알씩 먹어야 한다"], answerIndex: 1 }
  },
  {
    id: "me18", title: "Why cats knead with their paws", topic: "동물",
    lines: [
      { spk: "Yuna", en: "My cat keeps pushing her paws into the blanket like kneading dough." },
      { spk: "Rio", en: "That's a leftover habit from kittenhood, when they nursed from their mom." },
      { spk: "Yuna", en: "So it's a comfort thing?" },
      { spk: "Rio", en: "Exactly, it usually means your cat feels safe and relaxed." },
      { spk: "Yuna", en: "That's actually really sweet." }
    ],
    vocab: [
      { word: "knead", meaning: "꾹꾹 누르다, 반죽하다", example: "The cat kneaded the pillow before sleeping." },
      { word: "leftover", meaning: "남은, 잔재의", example: "That's a leftover habit from childhood." }
    ],
    q: { prompt: "고양이가 발로 꾹꾹 누르는 행동은 무엇을 의미하나요?", choices: ["배가 고프다", "안전하고 편안함을 느낀다", "화가 났다", "놀고 싶다"], answerIndex: 1 }
  },
  {
    id: "me19", title: "The Monday blues, explained", topic: "심리",
    lines: [
      { spk: "Owen", en: "I always feel so low on Monday mornings." },
      { spk: "Zoe", en: "It's partly because your sleep schedule shifts on weekends." },
      { spk: "Owen", en: "So it's like a mini jet lag?" },
      { spk: "Zoe", en: "Pretty much, that's why keeping a steady bedtime helps." },
      { spk: "Owen", en: "I'll try sleeping at the same time this weekend." }
    ],
    vocab: [
      { word: "shift", meaning: "바뀌다", example: "Her mood shifted after the good news." },
      { word: "steady", meaning: "일정한, 꾸준한", example: "A steady routine helps you feel more energetic." }
    ],
    q: { prompt: "월요병의 원인으로 설명된 것은?", choices: ["과로", "주말 수면 패턴 변화", "카페인 부족", "운동 부족"], answerIndex: 1 }
  },
  {
    id: "me20", title: "Why we yawn when others yawn", topic: "신체/심리",
    lines: [
      { spk: "Finn", en: "Whenever I see someone yawn, I yawn too." },
      { spk: "Grace", en: "That's called contagious yawning, it's linked to empathy." },
      { spk: "Finn", en: "Empathy? That's surprising." },
      { spk: "Grace", en: "Yeah, people who are more empathetic tend to catch yawns more easily." },
      { spk: "Finn", en: "Maybe I'm just a very empathetic person then." }
    ],
    vocab: [
      { word: "contagious", meaning: "전염되는", example: "Her laughter is contagious." },
      { word: "empathy", meaning: "공감", example: "Good friends show empathy when you're upset." }
    ],
    q: { prompt: "전염성 하품과 관련 있다고 설명된 것은?", choices: ["수면 부족", "공감 능력", "체온", "스트레스"], answerIndex: 1 }
  },
  {
    id: "me21", title: "Why we remember songs so well", topic: "음악/기억",
    lines: [
      { spk: "Iris", en: "I still remember every word of songs from years ago." },
      { spk: "Leon", en: "Melody and rhythm help your brain store information better than plain text." },
      { spk: "Iris", en: "So music is like a memory shortcut?" },
      { spk: "Leon", en: "Exactly, that's why jingles and songs are so easy to recall." },
      { spk: "Iris", en: "No wonder I still remember commercial jingles from my childhood." }
    ],
    vocab: [
      { word: "rhythm", meaning: "리듬", example: "The rhythm of the song made it easy to remember." },
      { word: "recall", meaning: "기억해 내다", example: "I couldn't recall his name at first." }
    ],
    q: { prompt: "노래 가사를 잘 기억하는 이유로 설명된 것은?", choices: ["가사가 짧아서", "멜로디와 리듬이 기억을 돕는다", "여러 번 들어서만", "글자가 커서"], answerIndex: 1 }
  },
  {
    id: "me22", title: "Is cracking your knuckles bad?", topic: "신체/건강",
    lines: [
      { spk: "Theo", en: "My mom always tells me not to crack my knuckles." },
      { spk: "Mila", en: "Actually, research shows it doesn't cause arthritis like people believe." },
      { spk: "Theo", en: "Really? So it's totally harmless?" },
      { spk: "Mila", en: "Mostly, though it might be annoying to people around you." },
      { spk: "Theo", en: "I'll tell my mom that next time." }
    ],
    vocab: [
      { word: "arthritis", meaning: "관절염", example: "Arthritis can make joints painful and stiff." },
      { word: "harmless", meaning: "무해한", example: "The small spider is completely harmless." }
    ],
    q: { prompt: "손가락을 꺾는 습관에 대해 설명된 것은?", choices: ["관절염을 유발한다", "대체로 무해하다", "뼈를 약하게 한다", "키를 자라지 못하게 한다"], answerIndex: 1 }
  }
];
