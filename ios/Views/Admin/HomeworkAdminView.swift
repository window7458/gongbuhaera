import SwiftUI

struct HomeworkAdminView: View {
    @State private var students: [AppUser] = []
    @State private var selectedStudentUid: String = "all"
    @State private var title = ""
    @State private var detail = ""
    @State private var dueDate = Date()
    @State private var allHomework: [HomeworkAssignment] = []
    @State private var errorMessage: String?

    var body: some View {
        Form {
            Section("새 숙제 등록") {
                Picker("대상", selection: $selectedStudentUid) {
                    Text("전체 학생 공통").tag("all")
                    ForEach(students) { s in
                        Text(s.name).tag(s.uid)
                    }
                }
                TextField("제목 (예: Day 12 단어 암기)", text: $title)
                TextField("상세 설명 (선택)", text: $detail, axis: .vertical)
                DatePicker("마감일", selection: $dueDate, displayedComponents: .date)
                Button("등록") { addHomework() }
                    .disabled(title.isEmpty)
            }

            Section("등록된 숙제 목록") {
                ForEach(allHomework) { item in
                    VStack(alignment: .leading, spacing: 2) {
                        HStack {
                            Text(item.title).bold()
                            if item.completed {
                                Text("완료").font(.caption).foregroundColor(.green)
                            }
                        }
                        Text("\(studentName(item.studentUid)) · 마감 \(item.dueDate)")
                            .font(.caption).foregroundColor(.secondary)
                    }
                }
                .onDelete(perform: delete)
            }

            if let errorMessage {
                Text(errorMessage).foregroundColor(.red).font(.caption)
            }
        }
        .navigationTitle("숙제 관리")
        .task { await loadAll() }
    }

    private func studentName(_ uid: String) -> String {
        if uid == "all" { return "전체 공통" }
        return students.first(where: { $0.uid == uid })?.name ?? "알 수 없음"
    }

    private func addHomework() {
        let formatter = DateFormatter()
        formatter.dateFormat = "yyyy-MM-dd"
        let dueDateKey = formatter.string(from: dueDate)

        let hw = HomeworkAssignment(
            studentUid: selectedStudentUid,
            title: title,
            detail: detail.isEmpty ? nil : detail,
            dueDate: dueDateKey,
            createdBy: FirebaseManager.shared.currentUser?.name ?? "선생님"
        )
        do {
            try ContentManager.shared.addHomework(hw)
            title = ""; detail = ""
            Task { await loadAll() }
        } catch {
            errorMessage = error.localizedDescription
        }
    }

    private func loadAll() async {
        do {
            students = try await FirebaseManager.shared.fetchAllStudents()
            allHomework = try await ContentManager.shared.fetchAllHomework()
        } catch {
            errorMessage = error.localizedDescription
        }
    }

    private func delete(at offsets: IndexSet) {
        for i in offsets {
            guard let id = allHomework[i].id else { continue }
            Task { try? await ContentManager.shared.deleteHomework(id: id) }
        }
    }
}
