import Foundation
import FirebaseDatabase

final class PersonalWordManager {
    static let shared = PersonalWordManager()
    private let db = rtdbRoot()
    private init() {}

    // 경로: personalWords/{uid}/{autoId}
    func addWord(_ word: String, source: String) async throws {
        guard let uid = FirebaseManager.shared.currentUser?.uid else { return }
        let ref = db.child("personalWords").child(uid).childByAutoId()
        try await ref.setValueAsync([
            "word": word,
            "source": source,
            "addedAt": Date().timeIntervalSince1970
        ])
    }

    func fetchWords() async throws -> [(word: String, source: String)] {
        guard let uid = FirebaseManager.shared.currentUser?.uid else { return [] }
        let snap = try await db.child("personalWords").child(uid).getValueAsync()
        guard let all = snap.value as? [String: [String: Any]] else { return [] }

        return all.values
            .sorted { (($0["addedAt"] as? Double) ?? 0) > (($1["addedAt"] as? Double) ?? 0) }
            .map { d in
                (word: d["word"] as? String ?? "", source: d["source"] as? String ?? "")
            }
    }
}
