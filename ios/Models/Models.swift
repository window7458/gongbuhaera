import Foundation

// MARK: - 사용자 역할
enum UserRole: String, Codable {
    case student
    case teacher
}

// MARK: - 사용자
struct AppUser: Codable, Identifiable {
    var id: String?
    var uid: String
    var name: String
    var email: String
    var role: UserRole
    var fcmToken: String?          // 푸시 알림용 토큰
    var parentPhone: String?       // 부모님 연락처 (문자 알림용, 010-xxxx-xxxx 형식)
    var notifyParentEnabled: Bool = false  // 이 학생에 대해 부모님 알림을 보낼지 여부 (선생님이 개별 설정)
    var createdAt: Date = Date()
}

// MARK: - 하루 학습 진도 (학생별 / 날짜별 문서)
// Firestore 경로 예: users/{uid}/dailyProgress/{yyyy-MM-dd}
struct DailyProgress: Codable, Identifiable {
    var id: String?     // 문서 id = 날짜 문자열 "2026-07-09"
    var date: String
    var vocabDayAssigned: Int?      // 오늘 랜덤 배정된 Day
    var vocabTestPassed: Bool = false
    var vocabTestAttempts: Int = 0

    var grammarStudied: Bool = false
    var speakingCompleted: [String: Bool] = [:]  // speakingItemId : 완료여부
    var passageMemorized: [String: Bool] = [:]   // passageId : 완료여부 (내신기간에만 사용, 오늘 완료 조건에서는 제외)
    var readingCompleted: [String: Bool] = [:]   // passageId : 완료여부
    var listeningCompleted: [String: Bool] = [:] // listeningSetId : 완료여부

    // 전체 완료 여부 계산 (단어 테스트 통과가 선행조건)
    // 지문암기(passageMemorized)는 내신기간 전용 기능이라 오늘 학습 완료 조건에서 제외
    var isFullyCompleted: Bool {
        guard vocabTestPassed else { return false }
        return grammarStudied
            && !speakingCompleted.values.contains(false) && !speakingCompleted.isEmpty
            && !readingCompleted.values.contains(false) && !readingCompleted.isEmpty
            && !listeningCompleted.values.contains(false) && !listeningCompleted.isEmpty
    }
}

// MARK: - 단어
struct WordItem: Codable, Identifiable {
    var id: String?
    var day: Int
    var word: String
    var meaning: String
    var example: String?
}

// MARK: - 문법 카테고리 / 항목
// 예: 카테고리 "목적격 보어로 to부정사를 쓰는 동사"
struct GrammarCategory: Codable, Identifiable {
    var id: String?
    var title: String              // "지각동사", "목적격 보어 to부정사 동사" 등
    var order: Int
}

struct GrammarItem: Codable, Identifiable {
    var id: String?
    var categoryId: String
    var term: String               // ex) "see, watch, hear"
    var explanation: String        // 설명
    var example: String?
}

// MARK: - 지문 (독해/암기 공용)
struct Passage: Codable, Identifiable {
    var id: String?
    var title: String
    var source: String = "고1 모의고사"
    var sentences: [PassageSentence]
    var gradeLevel: GradeLevel = .high   // 중학생 모드 분기용
}

enum GradeLevel: String, Codable {
    case middle   // 중학생 - 영어 한줄한줄 말하기 모드 포함
    case high
}

// 지문 한 줄 단위
struct PassageSentence: Codable, Identifiable {
    var id: String = UUID().uuidString
    var order: Int
    var english: String
    var korean: String             // 해석
    var grammarNote: String?       // 박스 가리기용 문법 분석 텍스트
    var grammarType: GrammarType?
}

enum GrammarType: String, Codable, CaseIterable {
    case relative       // 관계사
    case modal          // 조동사
    case conditional    // 가정법
    case toInfinitive   // to부정사
    case gerund         // 동명사
    case participle     // 분사
    case participleClause // 분사구문
    case comparison     // 비교구문
    case other           // 기타 구문
}

// MARK: - 듣기 세트
struct ListeningSet: Codable, Identifiable {
    var id: String?
    var title: String
    var items: [ListeningItem]
}

struct ListeningItem: Codable, Identifiable {
    var id: String = UUID().uuidString
    var audioURL: String?          // 문장 TTS/녹음 파일 URL
    var sentenceText: String       // 채점용 정답 문장
    var mode: ListeningMode
    var choices: [String]?         // mode == .choice 일 때 사용
    var blankSentence: String?     // mode == .fillBlank 일 때 "I ___ to school." 형태
    var answer: String             // 정답 (선택지 텍스트 / 빈칸 단어 / 전체 문장)
}

enum ListeningMode: String, Codable {
    case choice        // 문장 듣고 올바른 단어 선택
    case dictation      // 받아쓰기
    case fillBlank      // 빈칸 채우기
}

// MARK: - 숙제 (과외 수업 시간에 선생님이 직접 내주는 과제, 투두리스트 형태)
// Firestore 컬렉션: homeworkAssignments (studentUid로 필터링, "all"이면 전체 학생 대상)
struct HomeworkAssignment: Codable, Identifiable {
    var id: String?
    var studentUid: String       // 특정 학생의 uid, 또는 "all"(전체 학생 공통 과제)
    var title: String
    var detail: String?
    var dueDate: String          // "yyyy-MM-dd"
    var createdBy: String        // 선생님 이름
    var completed: Bool = false
    var createdAt: Date = Date()
}

// MARK: - 스피킹 연습 (어려운 단어/문장 발음 확인 + 읽기 연습)
struct SpeakingItem: Identifiable {
    let id: String
    let text: String          // 연습할 단어 또는 문장 (영어)
    let meaning: String       // 뜻
    let note: String?         // 발음 포인트 설명 (선택)
    let level: SpeakingLevel
}

enum SpeakingLevel: String, CaseIterable {
    case word       // 단어 발음
    case sentence   // 문장 낭독

    var label: String {
        switch self {
        case .word: return "단어 발음"
        case .sentence: return "문장 낭독"
        }
    }
}
