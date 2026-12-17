import SwiftUI

struct DailyStudyView: View {
    @EnvironmentObject var progressStore: ProgressStore

    var body: some View {
        NavigationStack {
            List {
                Section("오늘의 학습") {
                    row(title: "단어 테스트 통과", done: progressStore.progress.vocabTestPassed, locked: false)

                    // 단어 테스트를 통과하기 전까지는 나머지 항목이 잠긴 것으로 표시됩니다.
                    // (실제 진입 자체를 막고 싶다면 각 탭 뷰 상단에서 vocabTestPassed를 체크해 안내 화면을 띄우세요.)
                    row(title: "문법 암기 학습", done: progressStore.progress.grammarStudied,
                        locked: !progressStore.progress.vocabTestPassed)

                    row(title: "스피킹 연습", done: !progressStore.progress.speakingCompleted.values.contains(false)
                        && !progressStore.progress.speakingCompleted.isEmpty,
                        locked: !progressStore.progress.vocabTestPassed)

                    row(title: "독해 해석 (전체)", done: !progressStore.progress.readingCompleted.values.contains(false)
                        && !progressStore.progress.readingCompleted.isEmpty,
                        locked: !progressStore.progress.vocabTestPassed)

                    row(title: "듣기 (전체)", done: !progressStore.progress.listeningCompleted.values.contains(false)
                        && !progressStore.progress.listeningCompleted.isEmpty,
                        locked: !progressStore.progress.vocabTestPassed)
                }

                Section("선택 (내신기간에만 필요)") {
                    row(title: "지문 암기", done: !progressStore.progress.passageMemorized.values.contains(false)
                        && !progressStore.progress.passageMemorized.isEmpty,
                        locked: false)
                }

                Section {
                    HStack {
                        Text("오늘 학습 완료 여부")
                        Spacer()
                        Text(progressStore.progress.isFullyCompleted ? "완료 ✅" : "미완료")
                            .foregroundColor(progressStore.progress.isFullyCompleted ? .green : .red)
                            .bold()
                    }
                }
            }
            .background(DuoTheme.bg)
            .navigationTitle("일일학습")
            .refreshable { await progressStore.loadToday() }
        }
    }

    @ViewBuilder
    private func row(title: String, done: Bool, locked: Bool) -> some View {
        HStack {
            Image(systemName: locked ? "lock.fill" : (done ? "checkmark.circle.fill" : "circle"))
                .foregroundColor(locked ? .gray : (done ? .green : .secondary))
            Text(title)
                .foregroundColor(locked ? .gray : .primary)
            Spacer()
            if locked {
                Text("단어 테스트 먼저!")
                    .font(.caption2)
                    .foregroundColor(.orange)
            }
        }
    }
}
