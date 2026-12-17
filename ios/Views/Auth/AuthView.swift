import SwiftUI

struct AuthView: View {
    @EnvironmentObject var firebase: FirebaseManager

    @State private var email = ""
    @State private var password = ""
    @State private var name = ""
    @State private var isSignUp = false
    @State private var role: UserRole = .student
    @State private var errorMessage: String?
    @State private var isSubmitting = false

    var body: some View {
        NavigationStack {
            VStack(spacing: 16) {
                Text(isSignUp ? "회원가입" : "로그인")
                    .font(.largeTitle.bold())

                if isSignUp {
                    TextField("이름", text: $name)
                        .textFieldStyle(.roundedBorder)

                    Picker("역할", selection: $role) {
                        Text("학생").tag(UserRole.student)
                        Text("선생님").tag(UserRole.teacher)
                    }
                    .pickerStyle(.segmented)
                }

                TextField("이메일", text: $email)
                    .textFieldStyle(.roundedBorder)
                    .keyboardType(.emailAddress)
                    .autocapitalization(.none)

                SecureField("비밀번호", text: $password)
                    .textFieldStyle(.roundedBorder)

                if let errorMessage {
                    Text(errorMessage)
                        .foregroundColor(.red)
                        .font(.caption)
                }

                Button {
                    submit()
                } label: {
                    if isSubmitting {
                        ProgressView()
                    } else {
                        Text(isSignUp ? "가입하기" : "로그인")
                            .frame(maxWidth: .infinity)
                    }
                }
                .buttonStyle(.borderedProminent)
                .disabled(isSubmitting)

                Button(isSignUp ? "이미 계정이 있어요" : "계정이 없어요") {
                    isSignUp.toggle()
                    errorMessage = nil
                }
                .font(.footnote)
            }
            .padding()
        }
    }

    private func submit() {
        errorMessage = nil
        isSubmitting = true
        Task {
            do {
                if isSignUp {
                    try await firebase.signUp(email: email, password: password, name: name, role: role)
                } else {
                    try await firebase.signIn(email: email, password: password)
                }
                // 로그인 성공 시 이후에는 Firebase Auth 세션이 자동 유지되어
                // 앱을 재실행해도 이 화면을 다시 보지 않습니다.
                NotificationManager.shared.requestAuthorization()
            } catch {
                errorMessage = error.localizedDescription
            }
            isSubmitting = false
        }
    }
}
