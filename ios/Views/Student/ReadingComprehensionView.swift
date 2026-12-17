import SwiftUI

struct ReadingComprehensionView: View {
    @State private var passages: [Passage] = []

    var body: some View {
        NavigationStack {
            List(passages) { passage in
                NavigationLink(passage.title) {
                    ReadingComprehensionDetailView(passage: passage)
                }
            }
            .navigationTitle("독해 해석")
            .task {
                do { passages = try await ContentManager.shared.fetchPassages() }
                catch { print("지문 로드 실패: \(error)") }
            }
        }
    }
}

// 어려운 문장만 골라 한글 타자로 해석 입력 -> 정답과 유사하면 다음 문장으로 진행
struct ReadingComprehensionDetailView: View {
    let passage: Passage
    @EnvironmentObject var progressStore: ProgressStore
    @EnvironmentObject var xpManager: XPManager

    // 관리자가 특정 문장을 "어려운 문장"으로 마킹해서 제공 (grammarNote가 있는 문장 = 중요 구문으로 간주)
    private var targetSentences: [PassageSentence] {
        passage.sentences.filter { $0.grammarNote != nil && !$0.grammarNote!.isEmpty }
            .sorted { $0.order < $1.order }
    }

    @State private var index = 0
    @State private var input = ""
    @State private var feedback: String?

    var body: some View {
        VStack(spacing: 16) {
            if index < targetSentences.count {
                let sentence = targetSentences[index]
                Text("\(index + 1) / \(targetSentences.count)")
                    .foregroundColor(.secondary)

                Text(sentence.english)
                    .font(.body.weight(.medium))
                    .padding()
                    .frame(maxWidth: .infinity, alignment: .leading)
                    .background(Color(.secondarySystemBackground))
                    .cornerRadius(10)

                TextField("한글로 해석을 입력하세요", text: $input, axis: .vertical)
                    .textFieldStyle(.roundedBorder)
                    .lineLimit(3...6)

                if let feedback {
                    Text(feedback).font(.caption).foregroundColor(.orange)
                }

                Button("제출") { grade(sentence: sentence) }
                    .buttonStyle(.borderedProminent)
            } else {
                VStack(spacing: 12) {
                    Text("독해 해석 완료! 🎉").font(.title2.bold())
                    Button("완료 저장") { markCompleted() }
                        .buttonStyle(.borderedProminent)
                }
            }
        }
        .padding()
        .navigationTitle(passage.title)
        .navigationBarTitleDisplayMode(.inline)
    }

    private func grade(sentence: PassageSentence) {
        let similarity = koreanSimilarity(input.trimmingCharacters(in: .whitespaces), sentence.korean)
        if similarity >= 0.6 {
            feedback = nil
            input = ""
            index += 1
        } else {
            feedback = "핵심 의미가 다른 것 같아요. 다시 시도해보세요."
        }
    }

    // 형태소 분석기 없이 간단한 어절 단위 겹침 비율로 유사도 판정 (오탈자/조사 차이 허용)
    private func koreanSimilarity(_ a: String, _ b: String) -> Double {
        let aTokens = Set(a.split(separator: " ").map(String.init))
        let bTokens = Set(b.split(separator: " ").map(String.init))
        guard !bTokens.isEmpty else { return 0 }
        return Double(aTokens.intersection(bTokens).count) / Double(bTokens.count)
    }

    private func markCompleted() {
        guard let pid = passage.id else { return }
        progressStore.progress.readingCompleted[pid] = true
        progressStore.save()
        xpManager.awardXP(15)
    }
}
