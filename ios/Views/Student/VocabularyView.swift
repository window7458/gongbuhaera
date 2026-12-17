import SwiftUI

struct VocabularyView: View {
    @EnvironmentObject var progressStore: ProgressStore
    @EnvironmentObject var xpManager: XPManager
    @StateObject private var tts = TTSPlayer()

    @State private var selectedBookId: String = allWordBooks.first?.id ?? "basic"
    @State private var words: [StaticWord] = []
    @State private var assignedDay: Int?
    @State private var mode: Mode = .study
    @State private var studyStyle: StudyStyle = .list
    @State private var cardIndex = 0
    @State private var flipped = false
    @State private var testIndex = 0
    @State private var testAnswers: [UUID: String] = [:]
    @State private var testResult: (score: Int, total: Int)?

    enum Mode { case study, test, result }
    enum StudyStyle { case list, card }

    private var currentBook: WordBook {
        allWordBooks.first(where: { $0.id == selectedBookId }) ?? allWordBooks[0]
    }

    var body: some View {
        NavigationStack {
            VStack(spacing: 0) {
                if mode == .study {
                    Picker("단어장", selection: $selectedBookId) {
                        ForEach(allWordBooks) { book in
                            Text(book.title).tag(book.id)
                        }
                    }
                    .pickerStyle(.segmented)
                    .padding([.horizontal, .top])
                    .onChange(of: selectedBookId) { _, _ in assignDayIfNeeded() }

                    Picker("학습 방식", selection: $studyStyle) {
                        Text("목록으로 보기").tag(StudyStyle.list)
                        Text("카드로 암기하기").tag(StudyStyle.card)
                    }
                    .pickerStyle(.segmented)
                    .padding(.horizontal)
                    .padding(.top, 6)
                }

                if let assignedDay {
                    HStack {
                        Text("오늘의 단어: Day \(assignedDay)")
                            .font(DuoTheme.headerFont)
                            .foregroundColor(DuoTheme.textDark)
                        Spacer()
                        Text("\(words.count)개")
                            .font(.system(size: 13))
                            .foregroundColor(.secondary)
                    }
                    .padding(.horizontal)
                    .padding(.top, 10)
                }

                switch mode {
                case .study:
                    if studyStyle == .list { studyList } else { flashCardView }
                case .test: testFlow
                case .result: resultView
                }
            }
            .background(DuoTheme.bg)
            .navigationTitle("단어 학습")
            .onAppear { assignDayIfNeeded() }
        }
    }

    // MARK: - 랜덤 Day 배정 (오늘 하루 고정, 단어장별로 각각 배정)
    private func assignDayIfNeeded() {
        let days = currentBook.dayNumbers
        guard !days.isEmpty else { return }

        if let existing = progressStore.progress.vocabDayAssigned, currentBook.days[existing] != nil {
            assignedDay = existing
        } else {
            let picked = days.randomElement() ?? days[0]
            assignedDay = picked
            progressStore.progress.vocabDayAssigned = picked
            progressStore.save()
        }
        if let assignedDay {
            words = currentBook.days[assignedDay] ?? []
        }
        cardIndex = 0
        flipped = false
    }

    // MARK: - 목록 학습
    private var studyList: some View {
        List(words) { w in
            HStack {
                VStack(alignment: .leading, spacing: 4) {
                    Text(w.word).font(DuoTheme.headerFont).foregroundColor(DuoTheme.textDark)
                    Text(w.meaning).foregroundColor(.secondary).font(.system(size: 14))
                }
                Spacer()
                Button { tts.speak(w.word) } label: {
                    Image(systemName: "speaker.wave.2.fill").foregroundColor(DuoTheme.blue)
                }
            }
            .padding(.vertical, 4)
        }
        .listStyle(.plain)
        .safeAreaInset(edge: .bottom) { startTestButton }
    }

    // MARK: - 플래시카드 자율학습 (탭하면 뒤집혀서 뜻 표시, 좌우로 넘기기)
    private var flashCardView: some View {
        VStack(spacing: 20) {
            Spacer()

            if !words.isEmpty {
                let w = words[cardIndex]

                ZStack {
                    RoundedRectangle(cornerRadius: 20)
                        .fill(Color.white)
                        .shadow(color: .black.opacity(0.08), radius: 10, y: 4)

                    VStack(spacing: 12) {
                        if flipped {
                            Text(w.meaning)
                                .font(.system(size: 22, weight: .bold, design: .rounded))
                                .foregroundColor(DuoTheme.blue)
                                .multilineTextAlignment(.center)
                        } else {
                            Text(w.word)
                                .font(.system(size: 36, weight: .heavy, design: .rounded))
                                .foregroundColor(DuoTheme.textDark)
                        }
                        Text(flipped ? "탭해서 단어 보기" : "탭해서 뜻 보기")
                            .font(.system(size: 12))
                            .foregroundColor(.secondary)
                    }
                    .padding(24)
                }
                .frame(height: 220)
                .padding(.horizontal, 32)
                .onTapGesture {
                    SoundManager.playTap()
                    withAnimation(.spring(response: 0.35, dampingFraction: 0.7)) { flipped.toggle() }
                }
                .transition(.asymmetric(insertion: .move(edge: .trailing), removal: .move(edge: .leading)))
                .id(cardIndex)

                Button {
                    tts.speak(w.word)
                } label: {
                    Label("발음 듣기", systemImage: "speaker.wave.2.fill")
                }
                .buttonStyle(DuoButtonStyle(color: DuoTheme.blue, shadowColor: DuoTheme.blueDark))
                .padding(.horizontal, 60)

                Text("\(cardIndex + 1) / \(words.count)")
                    .font(.system(size: 13))
                    .foregroundColor(.secondary)

                HStack(spacing: 30) {
                    Button {
                        goCard(-1)
                    } label: {
                        Image(systemName: "chevron.left.circle.fill").font(.system(size: 36))
                    }
                    .disabled(cardIndex == 0)

                    Button {
                        goCard(1)
                    } label: {
                        Image(systemName: "chevron.right.circle.fill").font(.system(size: 36))
                    }
                    .disabled(cardIndex == words.count - 1)
                }
                .foregroundColor(DuoTheme.blue)
            }

            Spacer()
        }
        .safeAreaInset(edge: .bottom) { startTestButton }
    }

    private func goCard(_ delta: Int) {
        SoundManager.playTap()
        withAnimation(.easeInOut(duration: 0.25)) {
            cardIndex = max(0, min(words.count - 1, cardIndex + delta))
            flipped = false
        }
    }

    private var startTestButton: some View {
        Button("단어 테스트 보기 🔥") {
            testIndex = 0
            testAnswers = [:]
            mode = .test
        }
        .buttonStyle(DuoButtonStyle(color: DuoTheme.blue, shadowColor: DuoTheme.blueDark))
        .padding()
        .background(Color.white.opacity(0.95))
    }

    // MARK: - 테스트
    private var testFlow: some View {
        Group {
            if testIndex < words.count {
                let w = words[testIndex]
                VStack(spacing: 24) {
                    DuoProgressRing(progress: Double(testIndex) / Double(max(words.count, 1)), color: DuoTheme.blue, lineWidth: 8)
                        .frame(width: 44, height: 44)
                        .overlay(Text("\(testIndex + 1)/\(words.count)").font(.system(size: 11, weight: .bold)))

                    Text(w.word)
                        .font(.system(size: 40, weight: .heavy, design: .rounded))
                        .foregroundColor(DuoTheme.textDark)
                        .transition(.opacity.combined(with: .scale))
                        .id(testIndex)

                    TextField("뜻을 입력하세요", text: Binding(
                        get: { testAnswers[w.id] ?? "" },
                        set: { testAnswers[w.id] = $0 }
                    ))
                    .font(DuoTheme.bodyFont)
                    .padding()
                    .background(DuoTheme.gray)
                    .cornerRadius(12)
                    .padding(.horizontal, 24)

                    Spacer()

                    Button("다음") {
                        SoundManager.playTap()
                        withAnimation { testIndex += 1 }
                    }
                    .buttonStyle(DuoButtonStyle())
                    .padding(.horizontal, 24)
                    .padding(.bottom, 24)
                }
                .padding(.top, 40)
            } else {
                Color.clear.onAppear { gradeTest() }
            }
        }
    }

    private func gradeTest() {
        var correct = 0
        for w in words {
            let userAnswer = (testAnswers[w.id] ?? "").trimmingCharacters(in: .whitespaces)
            if !userAnswer.isEmpty && w.meaning.contains(userAnswer) {
                correct += 1
            }
        }
        testResult = (correct, words.count)
        mode = .result
    }

    private var resultView: some View {
        VStack(spacing: 20) {
            Spacer()
            if let testResult {
                let passed = words.isEmpty ? false : Double(testResult.score) >= Double(testResult.total) * 0.8

                DuoMascot(mood: passed ? .excited : .sad, size: 64)

                Text("\(testResult.score) / \(testResult.total) 정답")
                    .font(DuoTheme.bigNumberFont)
                    .foregroundColor(DuoTheme.textDark)

                Text(passed ? "통과했어요! (기준 80%)" : "통과 기준(80%) 미달이에요")
                    .font(DuoTheme.bodyFont)
                    .foregroundColor(passed ? DuoTheme.green : DuoTheme.red)

                Spacer()

                if passed {
                    Button("완료 처리하고 XP 받기 💎") {
                        progressStore.progress.vocabTestPassed = true
                        progressStore.save()
                        xpManager.awardXP(20)
                        SoundManager.playCorrect()
                    }
                    .buttonStyle(DuoButtonStyle())
                    .padding(.horizontal, 24)
                } else {
                    Button("다시 학습하기") {
                        progressStore.progress.vocabTestAttempts += 1
                        progressStore.save()
                        SoundManager.playIncorrect()
                        mode = .study
                    }
                    .buttonStyle(DuoButtonStyle(color: DuoTheme.blue, shadowColor: DuoTheme.blueDark))
                    .padding(.horizontal, 24)
                }
            }
            Spacer()
        }
        .onAppear {
            if let testResult, words.isEmpty == false {
                let passed = Double(testResult.score) >= Double(testResult.total) * 0.8
                if !passed { SoundManager.playIncorrect() }
            }
        }
    }
}
