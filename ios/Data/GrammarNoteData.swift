import Foundation

struct GrammarNoteEntry: Identifiable {
    let id = UUID()
    let term: String
    let explanation: String
}

struct GrammarNoteGroup: Identifiable {
    let id = UUID()
    let title: String
    let entries: [GrammarNoteEntry]
}

struct GrammarNoteCategory: Identifiable {
    let id = UUID()
    let title: String
    let icon: String
    let groups: [GrammarNoteGroup]
}

// 문형별 동사 정리 + 동명사/부정사 관용표현을 카테고리별로 구조화
let grammarNoteCategories: [GrammarNoteCategory] = [
    GrammarNoteCategory(title: "2형식 동사", icon: "2.circle.fill", groups: [
        GrammarNoteGroup(title: "감각동사 + 형용사 (~하게 …되다/느끼다)", entries: [
            .init(term: "feel", explanation: "~처럼 느끼다"),
            .init(term: "smell", explanation: "~하게 냄새나다"),
            .init(term: "sound", explanation: "~하게 들리다"),
            .init(term: "taste", explanation: "~하게 맛이 나다"),
            .init(term: "look", explanation: "~하게 보이다"),
        ]),
        GrammarNoteGroup(title: "become형 (~이 되다)", entries: [
            .init(term: "become", explanation: "~이 되다"),
            .init(term: "grow", explanation: "점점 ~해지다"),
            .init(term: "get", explanation: "~하게 되다"),
            .init(term: "go", explanation: "(나쁜 상태로) ~되다"),
            .init(term: "come", explanation: "(좋은 상태로) ~되다"),
            .init(term: "run", explanation: "(갑자기) ~상태가 되다"),
            .init(term: "fall", explanation: "~하게 되다 (fall asleep 등)"),
            .init(term: "turn", explanation: "~으로 변하다"),
        ]),
        GrammarNoteGroup(title: "remain형 (계속 ~하다, ~한 상태가 되다)", entries: [
            .init(term: "remain", explanation: "여전히 ~이다"),
            .init(term: "keep", explanation: "계속 ~하다"),
            .init(term: "lie", explanation: "~한 상태로 놓여있다"),
            .init(term: "hold", explanation: "~한 상태를 유지하다"),
            .init(term: "continue", explanation: "계속 ~하다"),
        ]),
        GrammarNoteGroup(title: "기타 2형식 동사", entries: [
            .init(term: "appear", explanation: "~인 것 같다, ~하게 보이다"),
            .init(term: "seem", explanation: "~인 것 같다"),
            .init(term: "prove (to be)", explanation: "~로 판명되다"),
        ]),
    ]),

    GrammarNoteCategory(title: "3형식 - 목적어 형태", icon: "3.circle.fill", groups: [
        GrammarNoteGroup(title: "to부정사만 목적어로 취함", entries: [
            .init(term: "want / hope / wish", explanation: "~하기를 원하다/바라다"),
            .init(term: "decide / plan / choose", explanation: "~하기로 결정하다/계획하다/선택하다"),
            .init(term: "expect / promise", explanation: "~할 것을 기대하다/약속하다"),
            .init(term: "agree / refuse", explanation: "~하기로 동의하다/거절하다"),
            .init(term: "need / ask / offer", explanation: "~할 필요가 있다/요청하다/제안하다"),
            .init(term: "fail / manage / afford", explanation: "~하지 못하다/해내다/여유가 되다"),
            .init(term: "pretend / tend / seek / determine / care", explanation: "~인 척하다/경향이 있다/추구하다/결심하다/신경쓰다"),
        ]),
        GrammarNoteGroup(title: "동명사만 목적어로 취함", entries: [
            .init(term: "mind / enjoy / finish", explanation: "꺼리다/즐기다/끝내다"),
            .init(term: "avoid / deny / escape", explanation: "피하다/부인하다/모면하다"),
            .init(term: "postpone / delay / give up / quit", explanation: "미루다/미루다/포기하다/그만두다"),
            .init(term: "consider / suggest / practice", explanation: "고려하다/제안하다/연습하다"),
            .init(term: "imagine / resist / risk", explanation: "상상하다/저항하다/무릅쓰다"),
            .init(term: "keep(on) / mention", explanation: "계속하다/언급하다"),
        ]),
        GrammarNoteGroup(title: "to부정사·동명사 둘 다 (의미 거의 같음)", entries: [
            .init(term: "like / love / hate / prefer", explanation: "좋아하다/사랑하다/싫어하다/선호하다"),
            .init(term: "begin / start / continue", explanation: "시작하다/계속하다"),
            .init(term: "intend / attempt", explanation: "의도하다/시도하다"),
        ]),
        GrammarNoteGroup(title: "to부정사·동명사 둘 다 (의미 달라짐)", entries: [
            .init(term: "remember", explanation: "to~ 할 것을 기억하다(미래) / ~ing 한 것을 기억하다(과거)"),
            .init(term: "forget", explanation: "to~ 할 것을 잊다(미래) / ~ing 한 것을 잊다(과거)"),
            .init(term: "regret", explanation: "to~ 하게 되어 유감이다 / ~ing 한 것을 후회하다"),
            .init(term: "try", explanation: "to~ 하려고 애쓰다 / ~ing 시험 삼아 해보다"),
            .init(term: "stop", explanation: "to~ 하기 위해 하던 일을 멈추다 / ~ing 하던 것을 멈추다·끊다"),
            .init(term: "mean", explanation: "to~ 할 작정이다 / ~ing ~라는 것을 의미하다"),
            .init(term: "need", explanation: "to~ 할 필요가 있다(능동) / ~ing 될 필요가 있다(수동)"),
            .init(term: "go on", explanation: "to~ 이어서 ~하다 / ~ing 계속해서 하던 것을 하다"),
        ]),
        GrammarNoteGroup(title: "자동사 ↔ 타동사 혼동 주의", entries: [
            .init(term: "attend / become / discuss / resemble", explanation: "전치사 없이 바로 목적어를 받는 타동사"),
            .init(term: "greet / marry / approach / mention", explanation: "전치사 없이 바로 목적어를 받는 타동사"),
            .init(term: "graduate from / complain of / wait for", explanation: "전치사가 꼭 필요한 자동사"),
            .init(term: "experiment with / sympathize with / interfere with / consent to", explanation: "전치사가 꼭 필요한 자동사"),
        ]),
    ]),

    GrammarNoteCategory(title: "4형식 수여동사", icon: "4.circle.fill", groups: [
        GrammarNoteGroup(title: "to + 간접목적어로 전환", entries: [
            .init(term: "give / pay / bring / hand", explanation: "주다/지불하다/가져오다/건네다"),
            .init(term: "deny / sell / send / lend", explanation: "거부하다/팔다/보내다/빌려주다"),
            .init(term: "teach / show / write / tell", explanation: "가르치다/보여주다/쓰다/말하다"),
            .init(term: "offer / promise / owe", explanation: "제안하다/약속하다/빚지다"),
        ]),
        GrammarNoteGroup(title: "for + 간접목적어로 전환", entries: [
            .init(term: "buy / build / make", explanation: "사주다/지어주다/만들어주다"),
            .init(term: "get / order / cook / find", explanation: "구해주다/주문해주다/요리해주다/찾아주다"),
        ]),
        GrammarNoteGroup(title: "of / on + 간접목적어로 전환", entries: [
            .init(term: "ask (of)", explanation: "묻다 - of로 전환"),
            .init(term: "play / impose / bestow / confer (on)", explanation: "연주하다/부과하다/수여하다/수여하다 - on으로 전환"),
        ]),
        GrammarNoteGroup(title: "3형식 전환 불가 (간접목적어 뒤로 못 보냄)", entries: [
            .init(term: "envy / save / forgive / pardon / cost", explanation: "A of B, A B 형태로만 사용, to/for 전환 안 됨"),
        ]),
        GrammarNoteGroup(title: "수여동사로 착각하기 쉬운 동사 (4형식 불가)", entries: [
            .init(term: "explain / introduce / announce", explanation: "설명하다/소개하다/발표하다 - to + 대상"),
            .init(term: "confess / describe / prove", explanation: "고백하다/묘사하다/증명하다 - to + 대상"),
            .init(term: "suggest / propose", explanation: "제안하다 - to + 대상"),
        ]),
    ]),

    GrammarNoteCategory(title: "5형식 목적격보어", icon: "5.circle.fill", groups: [
        GrammarNoteGroup(title: "목적격보어 = 명사/대명사", entries: [
            .init(term: "make / elect / find", explanation: "~로 만들다/선출하다/알게 되다"),
            .init(term: "leave / call / name", explanation: "~한 채로 두다/부르다/이름 짓다"),
            .init(term: "keep / appoint / consider", explanation: "~로 유지하다/임명하다/여기다"),
        ]),
        GrammarNoteGroup(title: "목적격보어 = 형용사", entries: [
            .init(term: "make / keep / find", explanation: "~하게 만들다/유지하다/여기다"),
            .init(term: "leave / consider / believe / think", explanation: "~한 채로 두다/여기다/믿다/생각하다"),
        ]),
        GrammarNoteGroup(title: "목적격보어 = to부정사", entries: [
            .init(term: "want / ask / tell / order", explanation: "~하기를 원하다/요청하다/말하다/명령하다"),
            .init(term: "advise / allow / enable", explanation: "충고하다/허락하다/가능하게 하다"),
            .init(term: "encourage / expect / force", explanation: "격려하다/기대하다/강요하다"),
            .init(term: "get / persuade / cause", explanation: "~하게 시키다/설득하다/야기하다"),
            .init(term: "require / warn / invite", explanation: "요구하다/경고하다/초대하다"),
        ]),
        GrammarNoteGroup(title: "목적격보어 = 원형부정사 (지각동사)", entries: [
            .init(term: "see / watch / look at", explanation: "보다"),
            .init(term: "observe / notice", explanation: "관찰하다/알아채다"),
            .init(term: "hear / listen to / feel", explanation: "듣다/느끼다"),
        ]),
        GrammarNoteGroup(title: "목적격보어 = 원형부정사 (사역동사)", entries: [
            .init(term: "make / have / let", explanation: "강제로/부탁해서/허락해서 ~하게 하다"),
            .init(term: "help (to도 가능) / bid", explanation: "돕다/명하다"),
        ]),
        GrammarNoteGroup(title: "목적격보어 = 과거분사 (목적어와 수동 관계)", entries: [
            .init(term: "have / get / make", explanation: "~되게 하다 (사역+수동)"),
            .init(term: "see / hear / find", explanation: "~되는 것을 보다/듣다/발견하다"),
            .init(term: "want / keep / leave", explanation: "~된 상태를 원하다/유지하다/두다"),
        ]),
    ]),
]
