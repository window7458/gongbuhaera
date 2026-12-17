import SwiftUI

// MARK: - 지문 학습 모드 선택 메뉴
struct PassageModeMenuView: View {
    let passage: Passage

    var body: some View {
        List {
            Section("듣기 · 읽기") {
                NavigationLink { PassagePronunciationView(passage: passage) } label: {
                    modeRow(icon: "speaker.wave.3.fill", title: "지문 발음 듣기", subtitle: "문장을 순서대로 읽어줘요 (TTS)")
                }
                NavigationLink { PassageEnglishOnlyView(passage: passage) } label: {
                    modeRow(icon: "text.alignleft", title: "영어만 보기", subtitle: "해석 없이 원문만")
                }
                NavigationLink { PassageStudyView(passage: passage) } label: {
                    modeRow(icon: "character.book.closed.fill", title: "영어+해석+문법분석", subtitle: "한 줄씩 영/한 + 문법 박스 가리기")
                }
            }

            Section("단어") {
                NavigationLink { PassageWordBankView(passage: passage) } label: {
                    modeRow(icon: "highlighter", title: "단어 선택해서 단어장 만들기", subtitle: "지문 속 단어를 탭해서 내 단어장에 저장")
                }
            }

            Section("해석 · 암기 연습 (가리기)") {
                NavigationLink { PassageLineRevealView(passage: passage, hideEnglish: false) } label: {
                    modeRow(icon: "eye.slash.fill", title: "해석 연습", subtitle: "영어 보고 한글 해석 가려짐 - 탭해서 확인")
                }
                NavigationLink { PassageLineRevealView(passage: passage, hideEnglish: true) } label: {
                    modeRow(icon: "eye.slash", title: "영어 암기 연습", subtitle: "한글 보고 영어 원문 가려짐 - 탭해서 확인")
                }
            }

            Section("테스트") {
                NavigationLink { PassageReciteView(passage: passage) } label: {
                    modeRow(icon: "mic.fill", title: "암송 테스트 (음성인식)", subtitle: "순서대로 한 줄씩 말하기")
                }
            }
        }
        .navigationTitle(passage.title)
        .navigationBarTitleDisplayMode(.inline)
    }

    private func modeRow(icon: String, title: String, subtitle: String) -> some View {
        HStack(spacing: 14) {
            Image(systemName: icon)
                .font(.system(size: 20))
                .foregroundColor(DuoTheme.blue)
                .frame(width: 28)
            VStack(alignment: .leading, spacing: 2) {
                Text(title).font(DuoTheme.bodyFont).foregroundColor(DuoTheme.textDark)
                Text(subtitle).font(.system(size: 12)).foregroundColor(.secondary)
            }
        }
        .padding(.vertical, 4)
    }
}

// MARK: - 지문 발음 듣기 (TTS로 순서대로 읽어줌, 현재 읽는 문장 하이라이트)
struct PassagePronunciationView: View {
    let passage: Passage
    @StateObject private var tts = TTSPlayer()
    @State private var currentIndex: Int? = nil
    @State private var isPlaying = false

    private var sorted: [PassageSentence] { passage.sentences.sorted { $0.order < $1.order } }

    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 14) {
                ForEach(Array(sorted.enumerated()), id: \.element.id) { index, sentence in
                    Text(sentence.english)
                        .font(.system(size: 17, weight: currentIndex == index ? .bold : .regular))
                        .foregroundColor(currentIndex == index ? DuoTheme.blue : DuoTheme.textDark)
                        .padding(10)
                        .background(currentIndex == index ? DuoTheme.blue.opacity(0.1) : Color.clear)
                        .cornerRadius(8)
                }
            }
            .padding()
        }
        .safeAreaInset(edge: .bottom) {
            Button(isPlaying ? "정지" : "전체 듣기 ▶️") {
                if isPlaying { stop() } else { playAll() }
            }
            .buttonStyle(DuoButtonStyle(color: isPlaying ? DuoTheme.red : DuoTheme.blue,
                                         shadowColor: isPlaying ? DuoTheme.redDark : DuoTheme.blueDark))
            .padding()
            .background(Color.white.opacity(0.95))
        }
        .navigationTitle("발음 듣기")
        .navigationBarTitleDisplayMode(.inline)
    }

    private func playAll() {
        isPlaying = true
        currentIndex = 0
        playNext(from: 0)
    }

    private func playNext(from index: Int) {
        guard isPlaying, index < sorted.count else {
            isPlaying = false
            currentIndex = nil
            return
        }
        currentIndex = index
        tts.speak(sorted[index].english)
        // 문장 길이에 비례해 다음 문장으로 넘어가는 시간 추정 (대략 1단어 0.35초)
        let wordCount = sorted[index].english.split(separator: " ").count
        let delay = max(1.2, Double(wordCount) * 0.38)
        DispatchQueue.main.asyncAfter(deadline: .now() + delay) {
            playNext(from: index + 1)
        }
    }

    private func stop() {
        isPlaying = false
        currentIndex = nil
    }
}

// MARK: - 영어만 보기
struct PassageEnglishOnlyView: View {
    let passage: Passage

    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 14) {
                ForEach(passage.sentences.sorted(by: { $0.order < $1.order })) { s in
                    Text(s.english)
                        .font(.system(size: 17))
                        .foregroundColor(DuoTheme.textDark)
                }
            }
            .padding()
        }
        .navigationTitle("영어만 보기")
        .navigationBarTitleDisplayMode(.inline)
    }
}

// MARK: - 지문 단어 선택해서 내 단어장 만들기
struct PassageWordBankView: View {
    let passage: Passage
    @State private var savedWords: Set<String> = []
    @State private var toastMessage: String?

    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 18) {
                Text("단어를 탭하면 내 단어장에 저장돼요")
                    .font(.system(size: 12))
                    .foregroundColor(.secondary)

                ForEach(passage.sentences.sorted(by: { $0.order < $1.order })) { sentence in
                    WrappingWordsView(sentence: sentence.english, savedWords: $savedWords) { word in
                        addWord(word)
                    }
                }
            }
            .padding()
        }
        .navigationTitle("단어장 만들기")
        .navigationBarTitleDisplayMode(.inline)
        .overlay(alignment: .bottom) {
            if let toastMessage {
                Text(toastMessage)
                    .font(.system(size: 13, weight: .bold))
                    .foregroundColor(.white)
                    .padding(.horizontal, 16).padding(.vertical, 10)
                    .background(DuoTheme.green)
                    .cornerRadius(20)
                    .padding(.bottom, 30)
                    .transition(.move(edge: .bottom).combined(with: .opacity))
            }
        }
    }

    private func addWord(_ word: String) {
        let cleaned = word.trimmingCharacters(in: .punctuationCharacters).lowercased()
        guard !cleaned.isEmpty else { return }
        savedWords.insert(cleaned)
        SoundManager.playTap()
        Task { try? await PersonalWordManager.shared.addWord(cleaned, source: passage.title) }
        withAnimation { toastMessage = "\"\(cleaned)\" 저장됨" }
        DispatchQueue.main.asyncAfter(deadline: .now() + 1.2) {
            withAnimation { toastMessage = nil }
        }
    }
}

// 문장을 단어 단위 버튼으로 쪼개서 탭 가능하게 보여주는 flow-layout
struct WrappingWordsView: View {
    let sentence: String
    @Binding var savedWords: Set<String>
    let onTap: (String) -> Void

    private var words: [String] { sentence.split(separator: " ").map(String.init) }

    var body: some View {
        // 간단한 줄바꿈 flow: LazyVGrid 대신 Wrapping HStack들을 줄 단위로 구성
        FlexibleWrap(words: words) { word in
            let cleaned = word.trimmingCharacters(in: .punctuationCharacters).lowercased()
            Text(word)
                .font(.system(size: 16))
                .padding(.horizontal, 6).padding(.vertical, 4)
                .background(savedWords.contains(cleaned) ? DuoTheme.green.opacity(0.25) : Color.clear)
                .cornerRadius(6)
                .onTapGesture { onTap(word) }
        }
    }
}

// 아주 단순한 flow-wrap 컨테이너 (단어 버튼들이 고정 너비 기준으로 자동 줄바꿈)
struct FlexibleWrap<Content: View>: View {
    let words: [String]
    let content: (String) -> Content

    private var rows: [[String]] {
        var result: [[String]] = [[]]
        var currentLineWidth: CGFloat = 0
        let maxWidth: CGFloat = 340

        for w in words {
            let estWidth = CGFloat(w.count) * 10 + 16
            if currentLineWidth + estWidth > maxWidth {
                result.append([w])
                currentLineWidth = estWidth
            } else {
                result[result.count - 1].append(w)
                currentLineWidth += estWidth
            }
        }
        return result
    }

    var body: some View {
        VStack(alignment: .leading, spacing: 4) {
            ForEach(Array(rows.enumerated()), id: \.offset) { _, row in
                HStack(spacing: 4) {
                    ForEach(row, id: \.self) { w in content(w) }
                }
            }
        }
    }
}

// MARK: - 한 줄씩 가리고 열어보기 (해석연습 / 영어암기연습 공용)
struct PassageLineRevealView: View {
    let passage: Passage
    let hideEnglish: Bool   // true면 영어를 가림(암기연습), false면 한글을 가림(해석연습)
    @State private var revealed: Set<String> = []

    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 16) {
                ForEach(passage.sentences.sorted(by: { $0.order < $1.order })) { s in
                    VStack(alignment: .leading, spacing: 6) {
                        if hideEnglish {
                            Text(s.korean).font(.system(size: 16)).foregroundColor(.secondary)
                            hideRevealBlock(id: s.id, text: s.english)
                        } else {
                            Text(s.english).font(.system(size: 16, weight: .medium)).foregroundColor(DuoTheme.textDark)
                            hideRevealBlock(id: s.id, text: s.korean)
                        }
                    }
                    Divider()
                }
            }
            .padding()
        }
        .navigationTitle(hideEnglish ? "영어 암기 연습" : "해석 연습")
        .navigationBarTitleDisplayMode(.inline)
    }

    @ViewBuilder
    private func hideRevealBlock(id: String, text: String) -> some View {
        let isRevealed = revealed.contains(id)
        Group {
            if isRevealed {
                Text(text)
                    .font(.system(size: 15))
                    .foregroundColor(DuoTheme.blue)
                    .padding(8)
                    .frame(maxWidth: .infinity, alignment: .leading)
                    .background(DuoTheme.blue.opacity(0.08))
                    .cornerRadius(8)
            } else {
                Rectangle()
                    .fill(DuoTheme.gray)
                    .frame(height: 34)
                    .overlay(Text("탭해서 확인").font(.system(size: 12)).foregroundColor(.secondary))
                    .cornerRadius(8)
            }
        }
        .onTapGesture {
            SoundManager.playTap()
            withAnimation {
                if isRevealed { revealed.remove(id) } else { revealed.insert(id) }
            }
        }
    }
}
