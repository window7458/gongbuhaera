import SwiftUI

struct PassageMemorizeView: View {
    @State private var passages: [Passage] = []

    var body: some View {
        NavigationStack {
            List(passages) { passage in
                NavigationLink(value: passage) {
                    VStack(alignment: .leading) {
                        Text(passage.title).font(.headline)
                        Text(passage.source).font(.caption).foregroundColor(.secondary)
                        if passage.gradeLevel == .middle {
                            Text("중학생 모드").font(.caption2).foregroundColor(.blue)
                        }
                    }
                }
            }
            .navigationTitle("지문 암기")
            .navigationDestination(for: Passage.self) { passage in
                PassageModeMenuView(passage: passage)
            }
            .task {
                do { passages = try await ContentManager.shared.fetchPassages() }
                catch { print("지문 로드 실패: \(error)") }
            }
        }
    }
}

extension Passage: Hashable {
    static func == (lhs: Passage, rhs: Passage) -> Bool { lhs.id == rhs.id }
    func hash(into hasher: inout Hasher) { hasher.combine(id) }
}
