import Foundation

// 문장을 빈칸(blank) 기준으로 쪼갠 배열. sentenceParts.count == blanks.count + 1
struct FillBlankExercise: Identifiable {
    let id: String
    let conceptTitle: String     // "가정법 과거"
    let patternDisplay: String   // 형식 설명
    let sentenceParts: [String]  // 빈칸으로 나뉜 문장 조각들
    let blanks: [String]         // 각 빈칸의 정답 (여러 정답 허용 시 "/"로 구분)
    let translation: String
}

let allFillBlankExercises: [FillBlankExercise] = [
    FillBlankExercise(
        id: "fb1",
        conceptTitle: "가정법 과거",
        patternDisplay: "If + S + 과거동사 ~, S + would/could/should/might + 동사원형 ~   (현재 사실의 반대를 가정)",
        sentenceParts: ["If I ", " more time, I ", " help you."],
        blanks: ["had", "would"],
        translation: "만약 내게 시간이 더 있다면, 너를 도와줄 텐데."
    ),
    FillBlankExercise(
        id: "fb2",
        conceptTitle: "가정법 과거완료",
        patternDisplay: "If + S + had p.p. ~, S + would/could/should/might + have p.p. ~   (과거 사실의 반대를 가정)",
        sentenceParts: ["If she ", " harder, she ", " passed the exam."],
        blanks: ["had studied", "would have"],
        translation: "만약 그녀가 더 열심히 공부했다면, 시험에 합격했을 텐데."
    ),
    FillBlankExercise(
        id: "fb3",
        conceptTitle: "혼합 가정법",
        patternDisplay: "If + S + had p.p. (과거 조건) ~, S + would/could + 동사원형 (현재 결과) ~",
        sentenceParts: ["If he ", " the medicine, he ", " sick now."],
        blanks: ["had taken", "wouldn't be"],
        translation: "만약 그가 약을 먹었다면, 지금 아프지 않을 텐데."
    ),
    FillBlankExercise(
        id: "fb4",
        conceptTitle: "관계대명사 계속적 용법",
        patternDisplay: "선행사, + 콤마(,) + 관계대명사(who/which) ~   (선행사에 대한 부가 설명, 콤마 필수)",
        sentenceParts: ["I met Jane, ", " works at a hospital."],
        blanks: ["who"],
        translation: "나는 제인을 만났는데, 그녀는 병원에서 일한다."
    ),
    FillBlankExercise(
        id: "fb5",
        conceptTitle: "5형식 지각동사 + 원형부정사",
        patternDisplay: "S + 지각동사(see/hear/feel 등) + O + 동사원형   (목적어가 능동적으로 하는 동작)",
        sentenceParts: ["I saw him ", " into the room."],
        blanks: ["walk"],
        translation: "나는 그가 방으로 걸어 들어가는 것을 보았다."
    ),
    FillBlankExercise(
        id: "fb6",
        conceptTitle: "5형식 사역동사 + 원형부정사",
        patternDisplay: "S + make/have/let + O + 동사원형   (목적어가 ~하게 시키다/허락하다)",
        sentenceParts: ["My mom made me ", " my room."],
        blanks: ["clean"],
        translation: "엄마는 나에게 방을 청소하게 시켰다."
    ),
    FillBlankExercise(
        id: "fb7",
        conceptTitle: "비교급 강조",
        patternDisplay: "much/far/even/still/a lot + 비교급 (very는 비교급 강조에 쓸 수 없음)",
        sentenceParts: ["This book is ", " more interesting than that one."],
        blanks: ["much"],
        translation: "이 책이 저 책보다 훨씬 더 흥미롭다."
    ),
    FillBlankExercise(
        id: "fb8",
        conceptTitle: "원급 비교 (as ~ as)",
        patternDisplay: "as + 형용사/부사 원급 + as   (~만큼 …한)",
        sentenceParts: ["She is ", " tall ", " her sister."],
        blanks: ["as", "as"],
        translation: "그녀는 자기 언니만큼 키가 크다."
    ),
]
