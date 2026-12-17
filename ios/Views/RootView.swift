import SwiftUI

struct RootView: View {
    @EnvironmentObject var firebase: FirebaseManager

    var body: some View {
        Group {
            if firebase.isLoading {
                ProgressView("로딩 중...")
            } else if !firebase.isLoggedIn {
                // 로그인 기록이 없거나 로그아웃한 경우에만 로그인 화면이 뜹니다.
                // 한번 로그인하면 Firebase Auth 세션이 기기에 저장되어
                // 다음 실행부터는 이 분기를 타지 않고 바로 아래로 진입합니다.
                AuthView()
            } else if firebase.currentUser?.role == .teacher {
                AdminDashboardView()
            } else {
                StudentMainTabView()
            }
        }
    }
}
