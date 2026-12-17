import Foundation
import FirebaseAuth
import FirebaseDatabase
import Combine

@MainActor
final class FirebaseManager: ObservableObject {
    static let shared = FirebaseManager()

    @Published var currentUser: AppUser?
    @Published var isLoggedIn: Bool = false
    @Published var isLoading: Bool = true

    let db = rtdbRoot()  // Realtime Database 루트
    private var authHandle: AuthStateDidChangeListenerHandle?

    private init() {
        // Firebase Auth는 기본적으로 키체인에 세션을 저장하므로
        // 앱을 껐다 켜도 Auth.auth().currentUser 가 살아있는 상태로 시작됩니다.
        authHandle = Auth.auth().addStateDidChangeListener { [weak self] _, firebaseUser in
            Task { await self?.handleAuthChange(firebaseUser) }
        }
    }

    deinit {
        if let handle = authHandle {
            Auth.auth().removeStateDidChangeListener(handle)
        }
    }

    private func handleAuthChange(_ firebaseUser: FirebaseAuth.User?) async {
        guard let firebaseUser else {
            self.currentUser = nil
            self.isLoggedIn = false
            self.isLoading = false
            return
        }
        do {
            let snap = try await db.child("users").child(firebaseUser.uid).getValueAsync()
            if let dict = snap.value as? [String: Any] {
                var user = try AppUser.fromRTDBDictionary(dict)
                user.id = firebaseUser.uid
                self.currentUser = user
                self.isLoggedIn = true
            }
        } catch {
            print("유저 정보 로드 실패: \(error)")
        }
        self.isLoading = false
    }

    // MARK: - 회원가입
    func signUp(email: String, password: String, name: String, role: UserRole) async throws {
        let result = try await Auth.auth().createUser(withEmail: email, password: password)
        var newUser = AppUser(uid: result.user.uid, name: name, email: email, role: role)
        newUser.id = result.user.uid

        var dict = try newUser.asRTDBDictionary()
        // 게임화(XP/스트릭/리그) 기본값 - 학생만 해당
        if role == .student {
            dict["xp"] = 0
            dict["weeklyXP"] = 0
            dict["streak"] = 0
            dict["leagueTier"] = 0
        }
        try await db.child("users").child(result.user.uid).setValueAsync(dict)
    }

    // MARK: - 로그인
    func signIn(email: String, password: String) async throws {
        try await Auth.auth().signIn(withEmail: email, password: password)
    }

    func signOut() throws {
        try Auth.auth().signOut()
    }

    // MARK: - 오늘 진도 가져오기/생성
    // 경로: dailyProgress/{uid}/{yyyy-MM-dd}
    func todayProgress(for uid: String) async throws -> DailyProgress {
        let dateKey = Self.dateKey(Date())
        let ref = db.child("dailyProgress").child(uid).child(dateKey)
        let snap = try await ref.getValueAsync()
        if let dict = snap.value as? [String: Any], let existing = try? DailyProgress.fromRTDBDictionary(dict) {
            return existing
        }
        let fresh = DailyProgress(date: dateKey)
        try await ref.setValueAsync(try fresh.asRTDBDictionary())
        return fresh
    }

    func updateProgress(uid: String, progress: DailyProgress) throws {
        let ref = db.child("dailyProgress").child(uid).child(progress.date)
        Task {
            do {
                try await ref.setValueAsync(try progress.asRTDBDictionary())
            } catch {
                print("진도 저장 실패: \(error)")
            }
        }
    }

    static func dateKey(_ date: Date) -> String {
        let f = DateFormatter()
        f.dateFormat = "yyyy-MM-dd"
        f.timeZone = TimeZone(identifier: "Asia/Seoul")
        return f.string(from: date)
    }

    // MARK: - 관리자용: 전체 학생 목록
    func fetchAllStudents() async throws -> [AppUser] {
        let snap = try await db.child("users").getValueAsync()
        guard let all = snap.value as? [String: [String: Any]] else { return [] }
        var results: [AppUser] = []
        for (uid, dict) in all {
            if let role = dict["role"] as? String, role == UserRole.student.rawValue,
               var user = try? AppUser.fromRTDBDictionary(dict) {
                user.id = uid
                results.append(user)
            }
        }
        return results
    }

    func fetchProgress(uid: String, date: String) async throws -> DailyProgress? {
        let ref = db.child("dailyProgress").child(uid).child(date)
        let snap = try await ref.getValueAsync()
        guard let dict = snap.value as? [String: Any] else { return nil }
        return try? DailyProgress.fromRTDBDictionary(dict)
    }
}
