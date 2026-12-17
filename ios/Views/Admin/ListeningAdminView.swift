import SwiftUI

struct ListeningAdminView: View {
    @State private var sets: [ListeningSet] = []
    @State private var showingEditor = false

    var body: some View {
        List {
            ForEach(sets) { s in
                VStack(alignment: .leading) {
                    Text(s.title).bold()
                    Text("문항 \(s.items.count)개").font(.caption).foregroundColor(.secondary)
                }
            }
        }
        .navigationTitle("듣기 세트 관리")
        .toolbar {
            Button { showingEditor = true } label: { Image(systemName: "plus") }
        }
        .sheet(isPresented: $showingEditor) {
            ListeningSetEditorView { newSet in
                do {
                    try ContentManager.shared.addListeningSet(newSet)
                    Task { await load() }
                } catch { print(error) }
            }
        }
        .task { await load() }
    }

    private func load() async {
        do { sets = try await ContentManager.shared.fetchListeningSets() } catch { print(error) }
    }
}

struct ListeningSetEditorView: View {
    let onSave: (ListeningSet) -> Void
    @Environment(\.dismiss) private var dismiss

    @State private var title = ""
    @State private var items: [ListeningItem] = []

    @State private var audioURL = ""
    @State private var sentenceText = ""
    @State private var mode: ListeningMode = .choice
    @State private var choicesText = ""      // 쉼표로 구분
    @State private var blankSentence = ""
    @State private var answer = ""

    var body: some View {
        NavigationStack {
            Form {
                Section("세트 정보") {
                    TextField("세트 제목", text: $title)
                }

                Section("문항 추가") {
                    TextField("오디오 URL (또는 나중에 업로드)", text: $audioURL)
                    TextField("정답 문장 (전체)", text: $sentenceText, axis: .vertical)

                    Picker("유형", selection: $mode) {
                        Text("단어 선택").tag(ListeningMode.choice)
                        Text("받아쓰기").tag(ListeningMode.dictation)
                        Text("빈칸 채우기").tag(ListeningMode.fillBlank)
                    }

                    if mode == .choice {
                        TextField("선택지 (쉼표로 구분)", text: $choicesText)
                    }
                    if mode == .fillBlank {
                        TextField("빈칸 포함 문장 (예: I ___ to school.)", text: $blankSentence)
                    }
                    TextField("정답", text: $answer)

                    Button("문항 추가") { addItem() }
                        .disabled(sentenceText.isEmpty || answer.isEmpty)
                }

                Section("추가된 문항 (\(items.count))") {
                    ForEach(items) { i in
                        Text(i.sentenceText).font(.caption)
                    }
                }
            }
            .navigationTitle("듣기 세트 생성")
            .toolbar {
                ToolbarItem(placement: .cancellationAction) {
                    Button("취소") { dismiss() }
                }
                ToolbarItem(placement: .confirmationAction) {
                    Button("저장") {
                        let set = ListeningSet(title: title, items: items)
                        onSave(set)
                        dismiss()
                    }
                    .disabled(title.isEmpty || items.isEmpty)
                }
            }
        }
    }

    private func addItem() {
        let choices = choicesText.split(separator: ",").map { $0.trimmingCharacters(in: .whitespaces) }
        let item = ListeningItem(
            audioURL: audioURL.isEmpty ? nil : audioURL,
            sentenceText: sentenceText,
            mode: mode,
            choices: mode == .choice ? choices : nil,
            blankSentence: mode == .fillBlank ? blankSentence : nil,
            answer: answer
        )
        items.append(item)
        audioURL = ""; sentenceText = ""; choicesText = ""; blankSentence = ""; answer = ""
    }
}
