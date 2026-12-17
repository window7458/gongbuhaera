import SwiftUI

struct GrammarAdminView: View {
    @State private var categories: [GrammarCategory] = []
    @State private var newCategoryTitle = ""

    @State private var selectedCategoryId: String?
    @State private var term = ""
    @State private var explanation = ""
    @State private var example = ""

    var body: some View {
        Form {
            Section("새 카테고리 추가") {
                TextField("카테고리명 (예: 지각동사)", text: $newCategoryTitle)
                Button("카테고리 추가") { addCategory() }
                    .disabled(newCategoryTitle.isEmpty)
            }

            Section("항목 추가") {
                Picker("카테고리 선택", selection: $selectedCategoryId) {
                    Text("선택 안 함").tag(String?.none)
                    ForEach(categories) { c in
                        Text(c.title).tag(c.id)
                    }
                }
                TextField("용어/동사 (예: see, watch, hear)", text: $term)
                TextField("설명", text: $explanation, axis: .vertical)
                TextField("예문 (선택)", text: $example)
                Button("항목 추가") { addItem() }
                    .disabled(selectedCategoryId == nil || term.isEmpty)
            }

            Section("카테고리 목록") {
                ForEach(categories) { c in
                    Text(c.title)
                }
            }
        }
        .navigationTitle("문법 관리")
        .task { await loadCategories() }
    }

    private func addCategory() {
        let category = GrammarCategory(title: newCategoryTitle, order: categories.count)
        do {
            try ContentManager.shared.addGrammarCategory(category)
            newCategoryTitle = ""
            Task { await loadCategories() }
        } catch { print(error) }
    }

    private func addItem() {
        guard let cid = selectedCategoryId else { return }
        let item = GrammarItem(categoryId: cid, term: term, explanation: explanation, example: example.isEmpty ? nil : example)
        do {
            try ContentManager.shared.addGrammarItem(item)
            term = ""; explanation = ""; example = ""
        } catch { print(error) }
    }

    private func loadCategories() async {
        do { categories = try await ContentManager.shared.fetchGrammarCategories() }
        catch { print(error) }
    }
}
