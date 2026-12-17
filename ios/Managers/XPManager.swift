import Foundation
import FirebaseDatabase
import Combine

@MainActor
final class XPManager: ObservableObject {
    static let shared = XPManager()

    @Published var xp: Int = 0                 // 누적 XP
    @Published var weeklyXP: Int = 0           // 이번 주 XP (리그 랭킹용)
    @Published var streak: Int = 0             // 연속 학습일
    @Published var leagueTier: LeagueTier = .bronze
    @Published var showCelebration: Bool = false
    @Published var lastXPGained: Int = 0

    private let db = rtdbRoot()

    private var uid: String? { FirebaseManager.shared.currentUser?.uid }

    // MARK: - 로그인 시 유저의 게임화 데이터 로드
    func load() async {
        guard let uid else { return }
        do {
            let snap = try await db.child("users").child(uid).getValueAsync()
            let data = snap.value as? [String: Any] ?? [:]
            xp = data["xp"] as? Int ?? 0
            weeklyXP = data["weeklyXP"] as? Int ?? 0
            streak = data["streak"] as? Int ?? 0
            if let tierRaw = data["leagueTier"] as? Int, let tier = LeagueTier(rawValue: tierRaw) {
                leagueTier = tier
            }
            updateStreakIfNeeded(lastActiveString: data["lastActiveDate"] as? String)
        } catch {
            print("XP 로드 실패: \(error)")
        }
    }

    // MARK: - 활동 완료 시 XP 지급
    func awardXP(_ amount: Int) {
        guard let uid else { return }
        xp += amount
        weeklyXP += amount
        lastXPGained = amount
        showCelebration = true

        let todayKey = FirebaseManager.dateKey(Date())
        Task {
            do {
                try await db.child("users").child(uid).updateChildValuesAsync([
                    "xp": xp,
                    "weeklyXP": weeklyXP,
                    "lastActiveDate": todayKey
                ])
            } catch {
                print("XP 저장 실패: \(error)")
            }
        }

        bumpStreakIfFirstActivityToday()
    }

    // MARK: - 스트릭 관리
    private var hasBumpedStreakToday = false

    private func bumpStreakIfFirstActivityToday() {
        guard !hasBumpedStreakToday, let uid else { return }
        hasBumpedStreakToday = true
        streak += 1
        Task {
            do { try await db.child("users").child(uid).updateChildValuesAsync(["streak": streak]) }
            catch { print("스트릭 저장 실패: \(error)") }
        }
    }

    private func updateStreakIfNeeded(lastActiveString: String?) {
        guard let lastActiveString else { return }
        let todayKey = FirebaseManager.dateKey(Date())
        if lastActiveString == todayKey {
            hasBumpedStreakToday = true
            return
        }
        let yesterdayKey = FirebaseManager.dateKey(Date().addingTimeInterval(-86400))
        if lastActiveString != yesterdayKey {
            streak = 0
            guard let uid else { return }
            Task {
                try? await db.child("users").child(uid).updateChildValuesAsync(["streak": 0])
            }
        }
    }

    // MARK: - 주간 리그 리더보드 (같은 티어 학생들끼리 weeklyXP 비교)
    func fetchLeaderboard() async -> [(name: String, xp: Int, uid: String)] {
        do {
            let snap = try await db.child("users").getValueAsync()
            guard let all = snap.value as? [String: [String: Any]] else { return [] }

            var results: [(name: String, xp: Int, uid: String)] = []
            for (uid, d) in all {
                guard d["role"] as? String == "student" else { continue }
                guard let tier = d["leagueTier"] as? Int, tier == leagueTier.rawValue else { continue }
                results.append((name: d["name"] as? String ?? "학생", xp: d["weeklyXP"] as? Int ?? 0, uid: uid))
            }
            return results.sorted { $0.xp > $1.xp }.prefix(30).map { $0 }
        } catch {
            print("리더보드 로드 실패: \(error)")
            return []
        }
    }
}
