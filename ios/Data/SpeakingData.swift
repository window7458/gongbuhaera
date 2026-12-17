import Foundation

// 발음하기 까다로운 단어/문장 모음 (하드코딩, 매일 랜덤으로 몇 개씩 뽑아서 연습)
let allSpeakingItems: [SpeakingItem] = [
    // 단어 - 발음 포인트가 있는 것들
    SpeakingItem(id: "w1", text: "vegetable", meaning: "채소", note: "veg-uh-tuh-bl, 강세는 첫 음절", level: .word),
    SpeakingItem(id: "w2", text: "comfortable", meaning: "편안한", note: "com-f(er)-tuh-bl, 3음절처럼 빠르게", level: .word),
    SpeakingItem(id: "w3", text: "particularly", meaning: "특히", note: "par-TIC-yuh-ler-ly", level: .word),
    SpeakingItem(id: "w4", text: "world", meaning: "세계", note: "r과 l 발음 순서 주의 (월-r-드)", level: .word),
    SpeakingItem(id: "w5", text: "clothes", meaning: "옷", note: "th 발음 생략하듯 클로우즈", level: .word),
    SpeakingItem(id: "w6", text: "thorough", meaning: "철저한", note: "th + er-oh, r 발음 약하게", level: .word),
    SpeakingItem(id: "w7", text: "rural", meaning: "시골의", note: "r 발음 두 번 연속, 혀 굴리기", level: .word),
    SpeakingItem(id: "w8", text: "squirrel", meaning: "다람쥐", note: "skwer-uhl, 한 음절처럼 빠르게", level: .word),
    SpeakingItem(id: "w9", text: "entrepreneur", meaning: "기업가", note: "ahn-truh-pruh-NUR, 강세 마지막", level: .word),
    SpeakingItem(id: "w10", text: "specifically", meaning: "구체적으로", note: "spuh-SIF-ik-lee", level: .word),
    SpeakingItem(id: "w11", text: "colonel", meaning: "대령", note: "철자와 다르게 '커널'로 발음", level: .word),
    SpeakingItem(id: "w12", text: "queue", meaning: "줄, 대기열", note: "그냥 '큐'로 발음, 나머지 글자 묵음", level: .word),

    // 문장 - 억양/리듬 연습
    SpeakingItem(id: "s1", text: "I would rather stay home than go out tonight.", meaning: "오늘 밤 나가는 것보다 집에 있는 게 낫겠다.", note: "would rather는 붙여서 빠르게", level: .sentence),
    SpeakingItem(id: "s2", text: "She's been working on this project for three months.", meaning: "그녀는 이 프로젝트를 3개월째 하고 있다.", note: "has been -ing 리듬 살리기", level: .sentence),
    SpeakingItem(id: "s3", text: "Could you possibly help me with this?", meaning: "이거 좀 도와주실 수 있나요?", note: "could you possibly는 부드럽게 이어서", level: .sentence),
    SpeakingItem(id: "s4", text: "It's not as easy as it looks.", meaning: "보이는 것만큼 쉽지 않다.", note: "as ~ as 리듬 강세 주의", level: .sentence),
    SpeakingItem(id: "s5", text: "I'm afraid I won't be able to make it.", meaning: "죄송하지만 못 갈 것 같아요.", note: "won't be able to는 이어서 빠르게", level: .sentence),
    SpeakingItem(id: "s6", text: "The more you practice, the better you get.", meaning: "연습할수록 더 잘하게 된다.", note: "the more ~ the better 강세 패턴", level: .sentence),
    SpeakingItem(id: "s7", text: "What do you think is the best way to solve this?", meaning: "이걸 해결할 가장 좋은 방법이 뭐라고 생각해?", note: "의문문 억양 끝을 살짝 내리기", level: .sentence),
    SpeakingItem(id: "s8", text: "I used to live in a small town near the coast.", meaning: "나는 예전에 해안 근처 작은 마을에 살았다.", note: "used to는 '유스터'처럼 발음", level: .sentence),
]

func randomSpeakingSet(count: Int = 5) -> [SpeakingItem] {
    Array(allSpeakingItems.shuffled().prefix(count))
}
