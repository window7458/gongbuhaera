import SwiftUI
import AVFoundation
import Combine

struct SpeakingView: View {
    @EnvironmentObject var progressStore: ProgressStore
    @EnvironmentObject var xpManager: XPManager
    @StateObject private var speech = SpeechRecognitionManager()
    @StateObject private var tts = TTSPlayer()

    @State private var todaysItems: [SpeakingItem] = []
    @State private var index = 0
    @State private var permissionDenied = false
    @State private var completedIds: Set<String> = []

    var body: some View {
        NavigationStack {
            VStack(spacing: 20) {
                if index < todaysItems.count {
                    let item = todaysItems[index]

                    DuoProgressRing(progress: Double(index) / Double(max(todaysItems.count, 1)), color: DuoTheme.purple, lineWidth: 8)
                        .frame(width: 40, height: 40)
                        .overlay(Text("\(index + 1)/\(todaysItems.count)").font(.system(size: 10, weight: .bold)))
                        .padding(.top, 8)

                    Text(item.level.label)
                        .font(.system(size: 12, weight: .bold))
                        .foregroundColor(.white)
                        .padding(.horizontal, 10).padding(.vertical, 4)
                        .background(DuoTheme.purple)
                        .cornerRadius(8)

                    Text(item.text)
                        .font(.system(size: item.level == .word ? 34 : 22, weight: .heavy, design: .rounded))
                        .multilineTextAlignment(.center)
                        .foregroundColor(DuoTheme.textDark)
                        .padding(.horizontal, 24)

                    Text(item.meaning)
                        .font(.system(size: 15))
                        .foregroundColor(.secondary)

                    if let note = item.note {
                        Text("💡 " + note)
                            .font(.system(size: 12))
                            .foregroundColor(DuoTheme.blueDark)
                            .padding(.horizontal, 24)
                            .multilineTextAlignment(.center)
                    }

                    Button {
                        tts.speak(item.text)
                    } label: {
                        Label("발음 듣기", systemImage: "speaker.wave.2.fill")
                    }
                    .buttonStyle(DuoButtonStyle(color: DuoTheme.blue, shadowColor: DuoTheme.blueDark))
                    .padding(.horizontal, 40)

                    Divider().padding(.horizontal, 40)

                    Text(speech.recognizedText.isEmpty ? "마이크를 눌러 따라 말해보세요" : speech.recognizedText)
                        .font(.system(size: 15))
                        .padding()
                        .frame(maxWidth: .infinity, minHeight: 60)
                        .background(DuoTheme.gray)
                        .cornerRadius(12)
                        .padding(.horizontal, 24)

                    if let success = speech.lastMatchSucceeded {
                        Text(success ? "발음이 잘 들려요! ✅" : "다시 한번 또박또박 말해보세요")
                            .font(.system(size: 13, weight: .bold))
                            .foregroundColor(success ? DuoTheme.green : DuoTheme.red)
                    }

                    Button {
                        toggleListening(item: item)
                    } label: {
                        Image(systemName: speech.isListening ? "stop.circle.fill" : "mic.circle.fill")
                            .resizable()
                            .frame(width: 60, height: 60)
                            .foregroundColor(speech.isListening ? DuoTheme.red : DuoTheme.purple)
                    }

                    Spacer()

                    Button("다음") { advance() }
                        .buttonStyle(DuoButtonStyle())
                        .padding(.horizontal, 24)
                        .padding(.bottom, 16)
                } else {
                    VStack(spacing: 16) {
                        Spacer()
                        DuoCelebrationView(title: "스피킹 연습 완료!", xpEarned: 15)
                        Spacer()
                        Button("완료 저장") { markCompleted() }
                            .buttonStyle(DuoButtonStyle())
                            .padding(.horizontal, 24)
                            .padding(.bottom, 24)
                    }
                }

                if permissionDenied {
                    Text("설정에서 마이크/음성 인식 권한을 허용해주세요.")
                        .font(.caption).foregroundColor(.red)
                }
            }
            .background(DuoTheme.bg)
            .navigationTitle("스피킹")
            .onAppear {
                if todaysItems.isEmpty { todaysItems = randomSpeakingSet(count: 5) }
                speech.configure(locale: Locale(identifier: "en-US"))
                speech.requestPermission { granted in permissionDenied = !granted }
            }
        }
    }

    private func toggleListening(item: SpeakingItem) {
        if speech.isListening {
            speech.stopListening()
            _ = speech.matches(spoken: speech.recognizedText, target: item.text, threshold: 0.6)
        } else {
            speech.recognizedText = ""
            speech.lastMatchSucceeded = nil
            try? speech.startListening()
        }
    }

    private func advance() {
        completedIds.insert(todaysItems[index].id)
        speech.recognizedText = ""
        speech.lastMatchSucceeded = nil
        index += 1
    }

    private func markCompleted() {
        let key = FirebaseManager.dateKey(Date())
        progressStore.progress.speakingCompleted[key] = true
        progressStore.save()
        xpManager.awardXP(15)
    }
}

// AVSpeechSynthesizer 래퍼 - 발음 듣기용 TTS
final class TTSPlayer: NSObject, ObservableObject {
    private let synthesizer = AVSpeechSynthesizer()

    func speak(_ text: String) {
        let utterance = AVSpeechUtterance(string: text)
        utterance.voice = AVSpeechSynthesisVoice(language: "en-US")
        utterance.rate = 0.42
        synthesizer.speak(utterance)
    }
}
