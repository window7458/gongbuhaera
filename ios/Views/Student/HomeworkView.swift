import SwiftUI

struct HomeworkView: View {
    @EnvironmentObject var firebase: FirebaseManager
    @State private var items: [HomeworkAssignment] = []
    @State private var isLoading = true

    var body: some View {
        NavigationStack {
            Group {
                if isLoading {
                    ProgressView()
                } else if items.isEmpty {
                    VStack(spacing: 10) {
                        Text("🎈").font(.system(size: 40))
                        Text("오늘 등록된 숙제가 없어요")
                            .foregroundColor(.secondary)
                    }
                    .frame(maxWidth: .infinity, maxHeight: .infinity)
                } else {
                    List {
                        ForEach(items) { item in
                            homeworkRow(item)
                        }
                    }
                    .listStyle(.plain)
                }
            }
            .background(DuoTheme.bg)
            .navigationTitle("숙제장")
            .task { await load() }
            .refreshable { await load() }
        }
    }

    private func homeworkRow(_ item: HomeworkAssignment) -> some View {
        HStack(alignment: .top, spacing: 12) {
            Button {
                toggle(item)
            } label: {
                Image(systemName: item.completed ? "checkmark.circle.fill" : "circle")
                    .font(.system(size: 22))
                    .foregroundColor(item.completed ? DuoTheme.green : .secondary)
            }

            VStack(alignment: .leading, spacing: 4) {
                Text(item.title)
                    .font(DuoTheme.bodyFont)
                    .strikethrough(item.completed)
                    .foregroundColor(item.completed ? .secondary : DuoTheme.textDark)
                if let detail = item.detail, !detail.isEmpty {
                    Text(detail)
                        .font(.system(size: 13))
                        .foregroundColor(.secondary)
                }
                HStack(spacing: 6) {
                    Text("마감 \(item.dueDate)")
                        .font(.system(size: 11))
                        .foregroundColor(item.dueDate < FirebaseManager.dateKey(Date()) && !item.completed ? DuoTheme.red : .secondary)
                    if item.studentUid == "all" {
                        Text("전체 공통")
                            .font(.system(size: 10, weight: .bold))
                            .foregroundColor(.white)
                            .padding(.horizontal, 6).padding(.vertical, 2)
                            .background(DuoTheme.purple)
                            .cornerRadius(6)
                    }
                }
            }
            Spacer()
        }
        .padding(.vertical, 4)
    }

    private func load() async {
        guard let uid = firebase.currentUser?.uid else { return }
        isLoading = true
        do {
            items = try await ContentManager.shared.fetchHomework(studentUid: uid, todayKey: FirebaseManager.dateKey(Date()))
        } catch {
            print("숙제 로드 실패: \(error)")
        }
        isLoading = false
    }

    private func toggle(_ item: HomeworkAssignment) {
        guard let id = item.id else { return }
        let newValue = !item.completed
        if let idx = items.firstIndex(where: { $0.id == id }) {
            items[idx].completed = newValue
        }
        SoundManager.playTap()
        do {
            try ContentManager.shared.toggleHomeworkCompletion(id: id, completed: newValue)
        } catch {
            print("숙제 완료 업데이트 실패: \(error)")
        }
    }
}
