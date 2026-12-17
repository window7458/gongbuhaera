import Foundation
import Speech
import AVFoundation
import Combine

@MainActor
final class SpeechRecognitionManager: ObservableObject {

    @Published var isListening: Bool = false
    @Published var recognizedText: String = ""
    @Published var lastMatchSucceeded: Bool? = nil

    private var audioEngine = AVAudioEngine()
    private var request: SFSpeechAudioBufferRecognitionRequest?
    private var task: SFSpeechRecognitionTask?
    private var recognizer: SFSpeechRecognizer?

    // locale: 한글 해석 말하기 = ko-KR, 중학생 영어 말하기 모드 = en-US
    func configure(locale: Locale) {
        recognizer = SFSpeechRecognizer(locale: locale)
    }

    func requestPermission(completion: @escaping (Bool) -> Void) {
        SFSpeechRecognizer.requestAuthorization { authStatus in
            DispatchQueue.main.async {
                completion(authStatus == .authorized)
            }
        }
    }

    func startListening() throws {
        stopListening()
        recognizedText = ""
        lastMatchSucceeded = nil

        let audioSession = AVAudioSession.sharedInstance()
        try audioSession.setCategory(.record, mode: .measurement, options: .duckOthers)
        try audioSession.setActive(true, options: .notifyOthersOnDeactivation)

        let req = SFSpeechAudioBufferRecognitionRequest()
        req.shouldReportPartialResults = true
        self.request = req

        let inputNode = audioEngine.inputNode
        task = recognizer?.recognitionTask(with: req) { [weak self] result, error in
            guard let self else { return }
            if let result {
                Task { @MainActor in
                    self.recognizedText = result.bestTranscription.formattedString
                }
            }
            if error != nil || (result?.isFinal ?? false) {
                self.stopListening()
            }
        }

        let recordingFormat = inputNode.outputFormat(forBus: 0)
        inputNode.installTap(onBus: 0, bufferSize: 1024, format: recordingFormat) { buffer, _ in
            req.append(buffer)
        }

        audioEngine.prepare()
        try audioEngine.start()
        isListening = true
    }

    func stopListening() {
        if audioEngine.isRunning {
            audioEngine.stop()
            audioEngine.inputNode.removeTap(onBus: 0)
        }
        request?.endAudio()
        task?.cancel()
        request = nil
        task = nil
        isListening = false
    }

    // MARK: - 한 줄 단위 채점
    // 순서대로 한 줄씩 말하면 다음 줄로 넘어가는 구조이므로,
    // 완벽히 똑같지 않아도 핵심 단어 일치율로 통과 여부를 판단합니다 (오타/조사 차이 허용).
    func matches(spoken: String, target: String, threshold: Double = 0.7) -> Bool {
        let normalize: (String) -> [String] = { text in
            text.lowercased()
                .components(separatedBy: CharacterSet.punctuationCharacters.union(.whitespaces))
                .filter { !$0.isEmpty }
        }
        let spokenTokens = Set(normalize(spoken))
        let targetTokens = Set(normalize(target))
        guard !targetTokens.isEmpty else { return false }

        let overlap = spokenTokens.intersection(targetTokens).count
        let ratio = Double(overlap) / Double(targetTokens.count)
        let success = ratio >= threshold
        lastMatchSucceeded = success
        return success
    }
}
