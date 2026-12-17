import SwiftUI
import Combine

struct StudentMainTabView: View {
    @EnvironmentObject var firebase: FirebaseManager
    @StateObject private var progressStore = ProgressStore()
    @StateObject private var xpManager = XPManager.shared

    var body: some View {
        VStack(spacing: 0) {
            DuoStatusBar(streak: xpManager.streak, xp: xpManager.xp, leagueEmoji: xpManager.leagueTier.emoji)

            TabView {
                HomeworkView()
                    .tabItem { Label("숙제장", systemImage: "list.bullet.clipboard") }

                DailyStudyView()
                    .tabItem { Label("일일학습", systemImage: "checklist") }

                VocabularyView()
                    .tabItem { Label("단어", systemImage: "textformat.abc") }

                GrammarMemorizeView()
                    .tabItem { Label("문법암기", systemImage: "function") }

                SpeakingView()
                    .tabItem { Label("스피킹", systemImage: "mic.fill") }

                PassageMemorizeView()
                    .tabItem { Label("지문암기", systemImage: "brain.head.profile") }

                ReadingComprehensionView()
                    .tabItem { Label("독해해석", systemImage: "text.book.closed") }

                ListeningView()
                    .tabItem { Label("듣기", systemImage: "headphones") }

                LeagueView()
                    .tabItem { Label("리그", systemImage: "trophy.fill") }
            }
        }
        .environmentObject(progressStore)
        .environmentObject(xpManager)
        .overlay(alignment: .bottom) {
            if xpManager.showCelebration {
                celebrationOverlay
            }
        }
        .task {
            await progressStore.loadToday()
            await xpManager.load()
        }
    }

    private var celebrationOverlay: some View {
        DuoFeedbackBanner(isCorrect: true, message: "잘하고 있어요!", xpGained: xpManager.lastXPGained)
            .padding(.bottom, 90)
            .onAppear {
                DispatchQueue.main.asyncAfter(deadline: .now() + 1.8) {
                    xpManager.showCelebration = false
                }
            }
    }
}

// MARK: - 오늘 진도를 앱 전체에서 공유하는 스토어
// 각 페이지가 완료될 때마다 여기 업데이트 -> isFullyCompleted가 true가 되면
// NotificationManager가 남은 리마인더를 전부 취소합니다.
@MainActor
final class ProgressStore: ObservableObject {
    @Published var progress: DailyProgress = DailyProgress(date: FirebaseManager.dateKey(Date()))

    func loadToday() async {
        guard let uid = FirebaseManager.shared.currentUser?.uid else { return }
        do {
            let p = try await FirebaseManager.shared.todayProgress(for: uid)
            self.progress = p
            NotificationManager.shared.scheduleDailyReminders(isCompleted: p.isFullyCompleted)
        } catch {
            print("진도 로드 실패: \(error)")
        }
    }

    func save() {
        guard let uid = FirebaseManager.shared.currentUser?.uid else { return }
        do {
            try FirebaseManager.shared.updateProgress(uid: uid, progress: progress)
            NotificationManager.shared.scheduleDailyReminders(isCompleted: progress.isFullyCompleted)
        } catch {
            print("진도 저장 실패: \(error)")
        }
    }
}
