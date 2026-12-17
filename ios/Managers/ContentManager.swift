import Foundation
import FirebaseDatabase

// Realtime Database 경로 구조
// words/{autoId}             : WordItem (day 필드로 그룹)
// grammarCategories/{autoId} : GrammarCategory
// grammarItems/{autoId}      : GrammarItem (categoryId로 연결)
// passages/{autoId}          : Passage (sentences는 배열로 값 안에 내장)
// listeningSets/{autoId}     : ListeningSet (items는 배열로 값 안에 내장)
// homeworkAssignments/{autoId} : HomeworkAssignment
final class ContentManager {
    static let shared = ContentManager()
    private let db = rtdbRoot()
    private init() {}

    // MARK: - 공용 헬퍼
    private func fetchAll<T: Decodable>(_ path: String, as type: T.Type) async throws -> [(id: String, item: T)] {
        let snap = try await db.child(path).getValueAsync()
        guard let all = snap.value as? [String: [String: Any]] else { return [] }
        var results: [(id: String, item: T)] = []
        for (key, dict) in all {
            if let item = try? T.fromRTDBDictionary(dict) {
                results.append((id: key, item: item))
            }
        }
        return results
    }

    private func addItem<T: Encodable>(_ path: String, item: T) throws {
        let ref = db.child(path).childByAutoId()
        Task {
            do { try await ref.setValueAsync(try item.asRTDBDictionary()) }
            catch { print("\(path) 추가 실패: \(error)") }
        }
    }

    private func updateItem<T: Encodable>(_ path: String, id: String, item: T) throws {
        Task {
            do { try await db.child(path).child(id).setValueAsync(try item.asRTDBDictionary()) }
            catch { print("\(path) 수정 실패: \(error)") }
        }
    }

    private func deleteItem(_ path: String, id: String) async throws {
        try await db.child(path).child(id).removeValueAsync()
    }

    // MARK: - 단어 (하드코딩 WordData로 대체되어 현재는 사용 안 하지만, 확장용으로 유지)
    func fetchAvailableWordDays() async throws -> [Int] {
        let all = try await fetchAll("words", as: WordItem.self)
        return Array(Set(all.map { $0.item.day })).sorted()
    }

    func fetchWords(day: Int) async throws -> [WordItem] {
        let all = try await fetchAll("words", as: WordItem.self)
        return all.filter { $0.item.day == day }.map { pair in
            var item = pair.item
            item.id = pair.id
            return item
        }
    }

    func addWord(_ word: WordItem) throws { try addItem("words", item: word) }

    func updateWord(_ word: WordItem) throws {
        guard let id = word.id else { return }
        try updateItem("words", id: id, item: word)
    }

    func deleteWord(id: String) async throws { try await deleteItem("words", id: id) }

    // MARK: - 문법
    func fetchGrammarCategories() async throws -> [GrammarCategory] {
        let all = try await fetchAll("grammarCategories", as: GrammarCategory.self)
        return all.map { pair -> GrammarCategory in
            var item = pair.item
            item.id = pair.id
            return item
        }.sorted { $0.order < $1.order }
    }

    func fetchGrammarItems(categoryId: String) async throws -> [GrammarItem] {
        let all = try await fetchAll("grammarItems", as: GrammarItem.self)
        return all.filter { $0.item.categoryId == categoryId }.map { pair in
            var item = pair.item
            item.id = pair.id
            return item
        }
    }

    func addGrammarCategory(_ c: GrammarCategory) throws { try addItem("grammarCategories", item: c) }
    func addGrammarItem(_ i: GrammarItem) throws { try addItem("grammarItems", item: i) }

    // MARK: - 지문
    func fetchPassages() async throws -> [Passage] {
        let all = try await fetchAll("passages", as: Passage.self)
        return all.map { pair -> Passage in
            var item = pair.item
            item.id = pair.id
            return item
        }
    }

    func addPassage(_ p: Passage) throws { try addItem("passages", item: p) }

    func updatePassage(_ p: Passage) throws {
        guard let id = p.id else { return }
        try updateItem("passages", id: id, item: p)
    }

    func deletePassage(id: String) async throws { try await deleteItem("passages", id: id) }

    // MARK: - 듣기
    func fetchListeningSets() async throws -> [ListeningSet] {
        let all = try await fetchAll("listeningSets", as: ListeningSet.self)
        return all.map { pair -> ListeningSet in
            var item = pair.item
            item.id = pair.id
            return item
        }
    }

    func addListeningSet(_ s: ListeningSet) throws { try addItem("listeningSets", item: s) }

    func updateListeningSet(_ s: ListeningSet) throws {
        guard let id = s.id else { return }
        try updateItem("listeningSets", id: id, item: s)
    }

    func deleteListeningSet(id: String) async throws { try await deleteItem("listeningSets", id: id) }

    // MARK: - 숙제 (과외 과제)
    func addHomework(_ h: HomeworkAssignment) throws { try addItem("homeworkAssignments", item: h) }

    // 특정 학생의 오늘 기준 숙제 목록 (본인 지정 과제 + 전체 공통 과제, 마감일이 오늘이거나 지났는데 아직 미완료인 것 포함)
    func fetchHomework(studentUid: String, todayKey: String) async throws -> [HomeworkAssignment] {
        let all = try await fetchAll("homeworkAssignments", as: HomeworkAssignment.self)
        let items = all.map { pair -> HomeworkAssignment in
            var item = pair.item
            item.id = pair.id
            return item
        }.filter { $0.studentUid == studentUid || $0.studentUid == "all" }

        return items.filter { $0.dueDate == todayKey || (!$0.completed && $0.dueDate < todayKey) }
            .sorted { $0.dueDate < $1.dueDate }
    }

    func fetchAllHomework() async throws -> [HomeworkAssignment] {
        let all = try await fetchAll("homeworkAssignments", as: HomeworkAssignment.self)
        return all.map { pair -> HomeworkAssignment in
            var item = pair.item
            item.id = pair.id
            return item
        }.sorted { $0.dueDate > $1.dueDate }
    }

    func toggleHomeworkCompletion(id: String, completed: Bool) throws {
        Task {
            do { try await db.child("homeworkAssignments").child(id).updateChildValuesAsync(["completed": completed]) }
            catch { print("숙제 완료 업데이트 실패: \(error)") }
        }
    }

    func deleteHomework(id: String) async throws { try await deleteItem("homeworkAssignments", id: id) }
}
