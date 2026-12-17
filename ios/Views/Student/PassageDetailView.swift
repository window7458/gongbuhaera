import SwiftUI

struct PassageDetailView: View {
    let passage: Passage
    @State private var tab: Tab = .study
    enum Tab { case study, recite }

    var body: some View {
        VStack {
            Picker("모드", selection: $tab) {
                Text("학습").tag(Tab.study)
                Text("암기 테스트").tag(Tab.recite)
            }
            .pickerStyle(.segmented)
            .padding()

            if tab == .study {
                PassageStudyView(passage: passage)
            } else {
                PassageReciteView(passage: passage)
            }
        }
        .navigationTitle(passage.title)
        .navigationBarTitleDisplayMode(.inline)
    }
}

// MARK: - 학습 모드: 영어/한글 한 줄씩 + 문법 분석 박스 가리기
struct PassageStudyView: View {
    let passage: Passage
    @State private var revealedGrammar: Set<String> = []

    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 20) {
                ForEach(passage.sentences.sorted(by: { $0.order < $1.order })) { sentence in
                    VStack(alignment: .leading, spacing: 6) {
                        Text(sentence.english)
                            .font(.body.weight(.medium))
                        Text(sentence.korean)
                            .foregroundColor(.secondary)

                        if let note = sentence.grammarNote, !note.isEmpty {
                            grammarBox(id: sentence.id, note: note, type: sentence.grammarType)
                        }
                    }
                    Divider()
                }
            }
            .padding()
        }
    }

    @ViewBuilder
    private func grammarBox(id: String, note: String, type: GrammarType?) -> some View {
        let isRevealed = revealedGrammar.contains(id)
        VStack(alignment: .leading, spacing: 4) {
            if let type {
                Text(label(for: type))
                    .font(.caption2.bold())
                    .padding(.horizontal, 6).padding(.vertical, 2)
                    .background(Color.blue.opacity(0.15))
                    .cornerRadius(4)
            }
            if isRevealed {
                Text(note)
                    .font(.caption)
                    .padding(8)
                    .frame(maxWidth: .infinity, alignment: .leading)
                    .background(Color(.secondarySystemBackground))
                    .cornerRadius(6)
            } else {
                Rectangle()
                    .fill(Color(.systemGray4))
                    .frame(height: 30)
                    .overlay(Text("탭해서 문법 분석 보기").font(.caption2).foregroundColor(.secondary))
                    .cornerRadius(6)
            }
        }
        .onTapGesture {
            withAnimation {
                if isRevealed { revealedGrammar.remove(id) } else { revealedGrammar.insert(id) }
            }
        }
    }

    private func label(for type: GrammarType) -> String {
        switch type {
        case .relative: return "관계사"
        case .modal: return "조동사"
        case .conditional: return "가정법"
        case .toInfinitive: return "to부정사"
        case .gerund: return "동명사"
        case .participle: return "분사"
        case .participleClause: return "분사구문"
        case .comparison: return "비교구문"
        case .other: return "기타 구문"
        }
    }
}

// MARK: - 암기 테스트 모드: 음성 인식으로 순서대로 한 줄씩 말하기
// 고등부: 한글 해석을 줄글로 말함 / 중학생(gradeLevel == .middle): 영어 원문을 말하는 버전도 지원
struct PassageReciteView: View {
    let passage: Passage
    @EnvironmentObject var progressStore: ProgressStore
    @EnvironmentObject var xpManager: XPManager
    @StateObject private var speech = SpeechRecognitionManager()

    @State private var currentIndex = 0
    @State private var language: ReciteLanguage
    @State private var completedLines: Set<Int> = []
    @State private var permissionDenied = false

    init(passage: Passage) {
        self.passage = passage
        // 중학생 지문이면 기본은 한글이되, 토글로 영어 말하기 모드도 선택 가능
        _language = State(initialValue: .korean)
    }

    enum ReciteLanguage { case korean, english }

    private var sortedSentences: [PassageSentence] { passage.sentences.sorted { $0.order < $1.order } }

    var body: some View {
        VStack(spacing: 16) {
            if passage.gradeLevel == .middle {
                Picker("언어", selection: $language) {
                    Text("한글로 말하기").tag(ReciteLanguage.korean)
                    Text("영어로 말하기").tag(ReciteLanguage.english)
                }
                .pickerStyle(.segmented)
                .padding(.horizontal)
            }

            ProgressView(value: Double(completedLines.count), total: Double(sortedSentences.count))
                .padding(.horizontal)

            if currentIndex < sortedSentences.count {
                let sentence = sortedSentences[currentIndex]

                VStack(spacing: 12) {
                    Text("\(currentIndex + 1) / \(sortedSentences.count) 번째 줄")
                        .foregroundColor(.secondary)

                    // 정답은 안 보여주고, 몇 번째 줄인지 원문 첫 단어 정도만 힌트로 줄 수도 있음
                    Text(speech.recognizedText.isEmpty ? "마이크를 눌러 말해보세요" : speech.recognizedText)
                        .padding()
                        .frame(maxWidth: .infinity, minHeight: 80)
                        .background(Color(.secondarySystemBackground))
                        .cornerRadius(10)

                    if let success = speech.lastMatchSucceeded {
                        Text(success ? "정확해요! 다음 줄로 넘어갑니다 ✅" : "다시 말해보세요 ❌")
                            .foregroundColor(success ? .green : .red)
                    }

                    Button {
                        toggleListening(target: language == .korean ? sentence.korean : sentence.english)
                    } label: {
                        Image(systemName: speech.isListening ? "stop.circle.fill" : "mic.circle.fill")
                            .resizable()
                            .frame(width: 64, height: 64)
                            .foregroundColor(speech.isListening ? .red : .accentColor)
                    }
                }
                .padding()
            } else {
                VStack(spacing: 12) {
                    Text("암기 완료! 🎉").font(.title2.bold())
                    Button("완료 저장") { markCompleted() }
                        .buttonStyle(.borderedProminent)
                }
            }

            if permissionDenied {
                Text("설정에서 마이크/음성 인식 권한을 허용해주세요.")
                    .font(.caption).foregroundColor(.red)
            }
        }
        .onAppear {
            speech.configure(locale: language == .korean ? Locale(identifier: "ko-KR") : Locale(identifier: "en-US"))
            speech.requestPermission { granted in permissionDenied = !granted }
        }
        .onChange(of: language) { _, newValue in
            speech.configure(locale: newValue == .korean ? Locale(identifier: "ko-KR") : Locale(identifier: "en-US"))
        }
    }

    private func toggleListening(target: String) {
        if speech.isListening {
            speech.stopListening()
            if speech.matches(spoken: speech.recognizedText, target: target) {
                completedLines.insert(currentIndex)
                DispatchQueue.main.asyncAfter(deadline: .now() + 0.6) {
                    currentIndex += 1
                    speech.recognizedText = ""
                    speech.lastMatchSucceeded = nil
                }
            }
        } else {
            try? speech.startListening()
        }
    }

    private func markCompleted() {
        guard let pid = passage.id else { return }
        progressStore.progress.passageMemorized[pid] = true
        progressStore.save()
        xpManager.awardXP(15)
    }
}
