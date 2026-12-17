import SwiftUI
import AVFoundation
import Combine

struct ListeningView: View {
    @State private var sets: [ListeningSet] = []

    var body: some View {
        NavigationStack {
            List(sets) { set in
                NavigationLink(set.title) {
                    ListeningSetDetailView(set: set)
                }
            }
            .navigationTitle("듣기")
            .task {
                do { sets = try await ContentManager.shared.fetchListeningSets() }
                catch { print("듣기 세트 로드 실패: \(error)") }
            }
        }
    }
}

struct ListeningSetDetailView: View {
    let set: ListeningSet
    @EnvironmentObject var progressStore: ProgressStore
    @EnvironmentObject var xpManager: XPManager
    @StateObject private var player = AudioPlayer()

    @State private var index = 0
    @State private var choiceSelection: String?
    @State private var textInput = ""
    @State private var feedback: String?

    var body: some View {
        VStack(spacing: 16) {
            if index < set.items.count {
                let item = set.items[index]
                Text("\(index + 1) / \(set.items.count)")
                    .foregroundColor(.secondary)

                Button {
                    if let urlStr = item.audioURL, let url = URL(string: urlStr) {
                        player.play(url: url)
                    }
                } label: {
                    Label("다시 듣기", systemImage: "speaker.wave.2.fill")
                }
                .buttonStyle(.bordered)

                switch item.mode {
                case .choice:
                    VStack(spacing: 8) {
                        ForEach(item.choices ?? [], id: \.self) { choice in
                            Button {
                                choiceSelection = choice
                            } label: {
                                Text(choice)
                                    .frame(maxWidth: .infinity)
                                    .padding()
                                    .background(choiceSelection == choice ? Color.accentColor.opacity(0.2) : Color(.secondarySystemBackground))
                                    .cornerRadius(8)
                            }
                        }
                    }
                case .dictation:
                    TextField("들은 문장을 그대로 받아쓰세요", text: $textInput, axis: .vertical)
                        .textFieldStyle(.roundedBorder)
                case .fillBlank:
                    VStack(alignment: .leading) {
                        Text(item.blankSentence ?? "")
                        TextField("빈칸에 들어갈 단어", text: $textInput)
                            .textFieldStyle(.roundedBorder)
                    }
                }

                if let feedback {
                    Text(feedback).font(.caption).foregroundColor(.orange)
                }

                Button("제출") { grade(item: item) }
                    .buttonStyle(.borderedProminent)
            } else {
                VStack(spacing: 12) {
                    Text("듣기 완료! 🎉").font(.title2.bold())
                    Button("완료 저장") { markCompleted() }
                        .buttonStyle(.borderedProminent)
                }
            }
        }
        .padding()
        .navigationTitle(set.title)
        .navigationBarTitleDisplayMode(.inline)
    }

    private func grade(item: ListeningItem) {
        let isCorrect: Bool
        switch item.mode {
        case .choice:
            isCorrect = choiceSelection == item.answer
        case .dictation:
            isCorrect = textInput.trimmingCharacters(in: .whitespaces).lowercased()
                == item.answer.trimmingCharacters(in: .whitespaces).lowercased()
        case .fillBlank:
            isCorrect = textInput.trimmingCharacters(in: .whitespaces).lowercased()
                == item.answer.trimmingCharacters(in: .whitespaces).lowercased()
        }

        if isCorrect {
            feedback = nil
            choiceSelection = nil
            textInput = ""
            index += 1
        } else {
            feedback = "틀렸어요. 다시 들어보고 시도해보세요."
        }
    }

    private func markCompleted() {
        guard let sid = set.id else { return }
        progressStore.progress.listeningCompleted[sid] = true
        progressStore.save()
        xpManager.awardXP(15)
    }
}

// 간단한 오디오 재생 래퍼
final class AudioPlayer: NSObject, ObservableObject {
    private var player: AVPlayer?
    func play(url: URL) {
        player = AVPlayer(url: url)
        player?.play()
    }
}
