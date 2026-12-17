import SwiftUI

struct AdminDashboardView: View {
    @EnvironmentObject var firebase: FirebaseManager
    @State private var students: [AppUser] = []
    @State private var todayProgressByUid: [String: DailyProgress] = [:]
    @State private var isLoading = true
    @State private var pokeMessage: String?

    private let todayKey = FirebaseManager.dateKey(Date())

    var body: some View {
        NavigationStack {
            List {
                Section {
                    NavigationLink("숙제 관리") { HomeworkAdminView() }
                    NavigationLink("문법 관리") { GrammarAdminView() }
                    NavigationLink("지문 관리") { PassageAdminView() }
                    NavigationLink("듣기 세트 관리") { ListeningAdminView() }
                }

                Section("학생 현황 (\(todayKey))") {
                    if isLoading {
                        ProgressView()
                    } else {
                        ForEach(students) { student in
                            NavigationLink {
                                AdminStudentDetailView(student: student)
                            } label: {
                                studentRow(student)
                            }
                        }
                    }
                }

                Section {
                    Button("로그아웃", role: .destructive) {
                        try? firebase.signOut()
                    }
                }
            }
            .navigationTitle("선생님 대시보드")
            .task { await loadStudents() }
            .refreshable { await loadStudents() }
            .alert("알림 전송", isPresented: Binding(get: { pokeMessage != nil }, set: { _ in pokeMessage = nil })) {
                Button("확인", role: .cancel) {}
            } message: {
                Text(pokeMessage ?? "")
            }
        }
    }

    @ViewBuilder
    private func studentRow(_ student: AppUser) -> some View {
        let progress = todayProgressByUid[student.uid]
        let completed = progress?.isFullyCompleted ?? false

        HStack {
            VStack(alignment: .leading, spacing: 3) {
                Text(student.name).font(.headline)
                Text(completed ? "오늘 학습 완료 ✅" : "오늘 학습 미완료")
                    .font(.caption)
                    .foregroundColor(completed ? .green : .red)
            }
            Spacer()
            if student.notifyParentEnabled {
                Image(systemName: "phone.fill").font(.caption).foregroundColor(.orange)
            }
        }
    }

    private func loadStudents() async {
        isLoading = true
        do {
            students = try await firebase.fetchAllStudents()
            for s in students {
                if let p = try? await firebase.fetchProgress(uid: s.uid, date: todayKey) {
                    todayProgressByUid[s.uid] = p
                }
            }
        } catch {
            print("학생 목록 로드 실패: \(error)")
        }
        isLoading = false
    }

}
