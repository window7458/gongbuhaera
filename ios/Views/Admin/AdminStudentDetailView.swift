import SwiftUI
import FirebaseDatabase

struct AdminStudentDetailView: View {
    let student: AppUser
    @State private var xp: Int = 0
    @State private var streak: Int = 0
    @State private var leagueTier: LeagueTier = .bronze
    @State private var weekProgress: [(date: String, completed: Bool)] = []
    @State private var isLoading = true
    @State private var pokeMessage: String?

    @State private var notifyEnabled: Bool = false
    @State private var parentPhone: String = ""
    @State private var savingSettings = false

    var body: some View {
        List {
            Section {
                HStack(spacing: 16) {
                    VStack {
                        Text("🔥\(streak)").font(.title2.bold())
                        Text("스트릭").font(.caption).foregroundColor(.secondary)
                    }
                    VStack {
                        Text("💎\(xp)").font(.title2.bold())
                        Text("총 XP").font(.caption).foregroundColor(.secondary)
                    }
                    VStack {
                        Text(leagueTier.emoji).font(.title2)
                        Text(leagueTier.name).font(.caption).foregroundColor(.secondary)
                    }
                }
                .frame(maxWidth: .infinity)
                .padding(.vertical, 8)
            }

            Section("최근 7일 학습 완료 현황") {
                if isLoading {
                    ProgressView()
                } else {
                    ForEach(weekProgress, id: \.date) { day in
                        HStack {
                            Text(day.date)
                            Spacer()
                            Text(day.completed ? "완료 ✅" : "미완료 ❌")
                                .foregroundColor(day.completed ? .green : .red)
                        }
                    }
                    let incompleteCount = weekProgress.filter { !$0.completed }.count
                    if incompleteCount >= 3 {
                        Label("이번 주 미완료 \(incompleteCount)일 - 부모님 알림 대상", systemImage: "exclamationmark.triangle.fill")
                            .font(.caption)
                            .foregroundColor(.orange)
                    }
                }
            }

            Section("부모님 알림 설정") {
                Toggle("이 학생은 미완료 시 부모님께 알림 보내기", isOn: $notifyEnabled)
                TextField("부모님 연락처 (010-1234-5678)", text: $parentPhone)
                    .keyboardType(.numberPad)
                Button(savingSettings ? "저장 중..." : "설정 저장") {
                    saveParentSettings()
                }
                .disabled(savingSettings)
            }

            Section {
                Button {
                    poke()
                } label: {
                    Label("지금 콕 찌르기 (앱 알림)", systemImage: "hand.point.up.left.fill")
                }
            }
        }
        .navigationTitle(student.name)
        .task { await loadAll() }
        .alert("알림", isPresented: Binding(get: { pokeMessage != nil }, set: { _ in pokeMessage = nil })) {
            Button("확인", role: .cancel) {}
        } message: {
            Text(pokeMessage ?? "")
        }
        .onAppear {
            notifyEnabled = student.notifyParentEnabled
            parentPhone = student.parentPhone ?? ""
        }
    }

    private func loadAll() async {
        isLoading = true
        let db = rtdbRoot()
        do {
            let snap = try await db.child("users").child(student.uid).getValueAsync()
            let data = snap.value as? [String: Any] ?? [:]
            xp = data["xp"] as? Int ?? 0
            streak = data["streak"] as? Int ?? 0
            if let t = data["leagueTier"] as? Int, let tier = LeagueTier(rawValue: t) { leagueTier = tier }
        } catch { print("학생 정보 로드 실패: \(error)") }

        // 최근 7일 진도 확인
        var results: [(String, Bool)] = []
        for offset in 0..<7 {
            let date = Date().addingTimeInterval(-Double(offset) * 86400)
            let key = FirebaseManager.dateKey(date)
            let progress = try? await FirebaseManager.shared.fetchProgress(uid: student.uid, date: key)
            results.append((key, progress?.isFullyCompleted ?? false))
        }
        weekProgress = results
        isLoading = false
    }

    private func saveParentSettings() {
        savingSettings = true
        let db = rtdbRoot()
        db.child("users").child(student.uid).updateChildValues([
            "notifyParentEnabled": notifyEnabled,
            "parentPhone": parentPhone
        ]) { error, _ in
            savingSettings = false
            pokeMessage = error == nil ? "저장했어요." : "저장 실패: \(error!.localizedDescription)"
        }
    }

    private func poke() {
        Task {
            do {
                try await NotificationManager.shared.pokeStudent(
                    studentUid: student.uid,
                    teacherName: FirebaseManager.shared.currentUser?.name ?? "선생님"
                )
                pokeMessage = "\(student.name) 학생에게 알림을 보냈어요."
            } catch {
                pokeMessage = "알림 전송 실패: \(error.localizedDescription)"
            }
        }
    }
}
