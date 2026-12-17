import SwiftUI

struct PassageAdminView: View {
    @State private var passages: [Passage] = []
    @State private var showingEditor = false

    var body: some View {
        List {
            ForEach(passages) { p in
                VStack(alignment: .leading) {
                    Text(p.title).bold()
                    Text("문장 \(p.sentences.count)개 · \(p.gradeLevel == .middle ? "중학생" : "고등학생")")
                        .font(.caption).foregroundColor(.secondary)
                }
            }
            .onDelete(perform: delete)
        }
        .navigationTitle("지문 관리")
        .toolbar {
            Button { showingEditor = true } label: { Image(systemName: "plus") }
        }
        .sheet(isPresented: $showingEditor) {
            PassageEditorView { newPassage in
                do {
                    try ContentManager.shared.addPassage(newPassage)
                    Task { await load() }
                } catch { print(error) }
            }
        }
        .task { await load() }
    }

    private func load() async {
        do { passages = try await ContentManager.shared.fetchPassages() } catch { print(error) }
    }

    private func delete(at offsets: IndexSet) {
        for i in offsets {
            guard let id = passages[i].id else { continue }
            Task { try? await ContentManager.shared.deletePassage(id: id) }
        }
    }
}

// 지문 생성 폼: 제목/학년 설정 후 문장을 한 줄씩 추가
struct PassageEditorView: View {
    let onSave: (Passage) -> Void
    @Environment(\.dismiss) private var dismiss

    @State private var title = ""
    @State private var gradeLevel: GradeLevel = .high
    @State private var sentences: [PassageSentence] = []

    @State private var english = ""
    @State private var korean = ""
    @State private var grammarNote = ""
    @State private var grammarType: GrammarType?

    var body: some View {
        NavigationStack {
            Form {
                Section("지문 정보") {
                    TextField("제목", text: $title)
                    Picker("대상", selection: $gradeLevel) {
                        Text("고등학생").tag(GradeLevel.high)
                        Text("중학생").tag(GradeLevel.middle)
                    }
                }

                Section("문장 추가 (순서대로)") {
                    TextField("영어 원문", text: $english, axis: .vertical)
                    TextField("한글 해석", text: $korean, axis: .vertical)
                    TextField("문법 분석 (독해 대상 문장이면 필수, 아니면 비워두기)", text: $grammarNote, axis: .vertical)
                    Picker("문법 유형", selection: $grammarType) {
                        Text("없음").tag(GrammarType?.none)
                        ForEach(GrammarType.allCases, id: \.self) { t in
                            Text(label(t)).tag(GrammarType?.some(t))
                        }
                    }
                    Button("이 문장 추가") { addSentence() }
                        .disabled(english.isEmpty || korean.isEmpty)
                }

                Section("추가된 문장 (\(sentences.count))") {
                    ForEach(sentences) { s in
                        VStack(alignment: .leading) {
                            Text("\(s.order). \(s.english)").font(.caption)
                            Text(s.korean).font(.caption2).foregroundColor(.secondary)
                        }
                    }
                }
            }
            .navigationTitle("지문 생성")
            .toolbar {
                ToolbarItem(placement: .cancellationAction) {
                    Button("취소") { dismiss() }
                }
                ToolbarItem(placement: .confirmationAction) {
                    Button("저장") {
                        let passage = Passage(title: title, sentences: sentences, gradeLevel: gradeLevel)
                        onSave(passage)
                        dismiss()
                    }
                    .disabled(title.isEmpty || sentences.isEmpty)
                }
            }
        }
    }

    private func addSentence() {
        let s = PassageSentence(
            order: sentences.count,
            english: english,
            korean: korean,
            grammarNote: grammarNote.isEmpty ? nil : grammarNote,
            grammarType: grammarNote.isEmpty ? nil : grammarType
        )
        sentences.append(s)
        english = ""; korean = ""; grammarNote = ""; grammarType = nil
    }

    private func label(_ t: GrammarType) -> String {
        switch t {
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
