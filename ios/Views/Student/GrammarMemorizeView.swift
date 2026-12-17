import SwiftUI

struct GrammarMemorizeView: View {
    @EnvironmentObject var progressStore: ProgressStore
    @EnvironmentObject var xpManager: XPManager
    @State private var tab: Tab = .notes

    enum Tab { case notes, fillBlank, teacher }

    var body: some View {
        NavigationStack {
            VStack(spacing: 0) {
                Picker("모드", selection: $tab) {
                    Text("문법노트").tag(Tab.notes)
                    Text("빈칸채우기").tag(Tab.fillBlank)
                    Text("선생님 자료").tag(Tab.teacher)
                }
                .pickerStyle(.segmented)
                .padding()

                switch tab {
                case .notes: GrammarNoteBrowserView()
                case .fillBlank: GrammarFillBlankListView()
                case .teacher: GrammarTeacherContentView()
                }
            }
            .background(DuoTheme.bg)
            .navigationTitle("문법 암기")
        }
    }
}

// MARK: - 1. 문법노트 브라우징 (하드코딩된 카테고리, 단어/구문 위주)
struct GrammarNoteBrowserView: View {
    @EnvironmentObject var progressStore: ProgressStore
    @EnvironmentObject var xpManager: XPManager
    @State private var openedCategoryIds: Set<UUID> = []

    var body: some View {
        List {
            ForEach(grammarNoteCategories) { category in
                DisclosureGroup {
                    ForEach(category.groups) { group in
                        VStack(alignment: .leading, spacing: 6) {
                            Text(group.title)
                                .font(.system(size: 13, weight: .bold))
                                .foregroundColor(DuoTheme.blueDark)
                                .padding(.top, 6)
                            ForEach(group.entries) { entry in
                                VStack(alignment: .leading, spacing: 2) {
                                    Text(entry.term).font(.system(size: 15, weight: .semibold))
                                    Text(entry.explanation).font(.system(size: 13)).foregroundColor(.secondary)
                                }
                                .padding(.vertical, 3)
                            }
                        }
                    }
                } label: {
                    Label(category.title, systemImage: category.icon)
                        .font(DuoTheme.headerFont)
                }
                .onTapGesture {
                    openedCategoryIds.insert(category.id)
                    checkAllOpened()
                }
            }
        }
        .listStyle(.insetGrouped)
    }

    private func checkAllOpened() {
        let allIds = Set(grammarNoteCategories.map { $0.id })
        if allIds.isSubset(of: openedCategoryIds) && !progressStore.progress.grammarStudied {
            progressStore.progress.grammarStudied = true
            progressStore.save()
            xpManager.awardXP(15)
        }
    }
}

// MARK: - 2. 빈칸채우기 연습 목록
struct GrammarFillBlankListView: View {
    var body: some View {
        List(allFillBlankExercises) { ex in
            NavigationLink {
                GrammarFillBlankPracticeView(exercise: ex)
            } label: {
                VStack(alignment: .leading, spacing: 4) {
                    Text(ex.conceptTitle).font(DuoTheme.headerFont)
                    Text(ex.patternDisplay)
                        .font(.system(size: 12))
                        .foregroundColor(.secondary)
                        .lineLimit(2)
                }
                .padding(.vertical, 4)
            }
        }
        .listStyle(.plain)
    }
}

struct GrammarFillBlankPracticeView: View {
    let exercise: FillBlankExercise
    @EnvironmentObject var xpManager: XPManager
    @State private var answers: [Int: String] = [:]
    @State private var checked = false
    @State private var allCorrect = false

    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 20) {
                VStack(alignment: .leading, spacing: 6) {
                    Text(exercise.conceptTitle).font(DuoTheme.titleFont).foregroundColor(DuoTheme.textDark)
                    Text(exercise.patternDisplay)
                        .font(.system(size: 13))
                        .foregroundColor(DuoTheme.blueDark)
                        .padding(10)
                        .background(DuoTheme.blue.opacity(0.08))
                        .cornerRadius(8)
                }

                // 문장 조각 + 빈칸 텍스트필드를 자연스럽게 나열
                WrapSentenceView(parts: exercise.sentenceParts, blankCount: exercise.blanks.count, answers: $answers)

                Text(exercise.translation)
                    .font(.system(size: 13))
                    .foregroundColor(.secondary)

                if checked {
                    Text(allCorrect ? "정답이에요! 🎉" : "다시 확인해보세요")
                        .font(DuoTheme.headerFont)
                        .foregroundColor(allCorrect ? DuoTheme.green : DuoTheme.red)
                }

                Button(checked && allCorrect ? "완료" : "채점하기") {
                    if checked && allCorrect { return }
                    grade()
                }
                .buttonStyle(DuoButtonStyle(color: allCorrect ? DuoTheme.green : DuoTheme.blue,
                                             shadowColor: allCorrect ? DuoTheme.greenDark : DuoTheme.blueDark))
            }
            .padding()
        }
        .background(DuoTheme.bg)
        .navigationTitle("빈칸채우기")
        .navigationBarTitleDisplayMode(.inline)
    }

    private func grade() {
        var correct = true
        for (i, ans) in exercise.blanks.enumerated() {
            let userAns = (answers[i] ?? "").trimmingCharacters(in: .whitespaces).lowercased()
            let acceptable = ans.lowercased().split(separator: "/").map { $0.trimmingCharacters(in: .whitespaces) }
            if !acceptable.contains(userAns) { correct = false }
        }
        allCorrect = correct
        checked = true
        if correct {
            SoundManager.playCorrect()
            xpManager.awardXP(5)
        } else {
            SoundManager.playIncorrect()
        }
    }
}

// 문장 조각들 사이에 빈칸 입력창을 자연스럽게 배치
struct WrapSentenceView: View {
    let parts: [String]
    let blankCount: Int
    @Binding var answers: [Int: String]

    var body: some View {
        VStack(alignment: .leading, spacing: 10) {
            ForEach(0..<parts.count, id: \.self) { i in
                HStack(spacing: 4) {
                    Text(parts[i]).font(.system(size: 17))
                    if i < blankCount {
                        TextField("정답", text: Binding(
                            get: { answers[i] ?? "" },
                            set: { answers[i] = $0 }
                        ))
                        .font(.system(size: 17, weight: .bold))
                        .foregroundColor(DuoTheme.blue)
                        .frame(width: 90)
                        .padding(.horizontal, 6).padding(.vertical, 3)
                        .background(DuoTheme.gray)
                        .cornerRadius(6)
                    }
                }
            }
        }
    }
}

// MARK: - 3. 선생님이 올린 자료 (기존 Firestore 기반 카테고리)
struct GrammarTeacherContentView: View {
    @EnvironmentObject var progressStore: ProgressStore
    @State private var categories: [GrammarCategory] = []
    @State private var itemsByCategory: [String: [GrammarItem]] = [:]

    var body: some View {
        Group {
            if categories.isEmpty {
                Text("선생님이 아직 올린 자료가 없어요.")
                    .foregroundColor(.secondary)
                    .padding(.top, 40)
            } else {
                List {
                    ForEach(categories) { category in
                        Section(category.title) {
                            ForEach(itemsByCategory[category.id ?? ""] ?? []) { item in
                                VStack(alignment: .leading, spacing: 4) {
                                    Text(item.term).font(.headline)
                                    Text(item.explanation).foregroundColor(.secondary)
                                    if let ex = item.example {
                                        Text(ex).font(.caption).italic()
                                    }
                                }
                            }
                        }
                    }
                }
            }
        }
        .task { await loadGrammar() }
    }

    private func loadGrammar() async {
        do {
            categories = try await ContentManager.shared.fetchGrammarCategories()
            for c in categories {
                guard let cid = c.id else { continue }
                itemsByCategory[cid] = try await ContentManager.shared.fetchGrammarItems(categoryId: cid)
            }
        } catch {
            print("문법 로드 실패: \(error)")
        }
    }
}
