import Foundation
import FamilyControls
import ManagedSettings
import SwiftUI
import Combine

// ==========================================================================
// ⚠️ 이 파일은 "골격"입니다. 아래 조건이 갖춰져야 실제로 동작합니다:
//
// 1. Xcode 프로젝트 → Signing & Capabilities → "+ Capability" → "Family Controls" 추가
// 2. 위 캐퍼빌리티는 애플 개발자 계정으로 별도 신청서를 내야 하는 항목입니다.
//    https://developer.apple.com/contact/request/family-controls-distribution
//    (본인 명의 개인 개발용은 심사 없이 바로 되는 경우가 많지만, 배포용은 애플 승인이 필요할 수 있어요)
// 3. 시뮬레이터에서는 전혀 동작하지 않습니다. 반드시 실기기(아이폰/아이패드)에서 테스트해야 해요.
// 4. 학생 본인 명의 기기에서 "본인 기기 제한"(.individual) 권한을 학생이 직접 동의해야 합니다.
//    (부모가 자녀 기기를 원격으로 잠그는 건 Family Sharing + Screen Time 부모용 앱이 필요한 완전히 다른 구조예요)
// 5. 어떤 앱이 "게임/유튜브/인스타그램"인지는 FamilyActivityPicker로 학생이 최초 1회 직접 선택해야
//    토큰을 얻을 수 있습니다 (앱 이름을 문자열로 지정해서 자동으로 차단할 수는 없어요, 애플 정책).
//
// 즉, 완전 자동으로 "미완료 시 서버에서 원격 잠금"은 안 되고, 학생 기기에 앱이 켜져 있을 때
// 스스로 검사해서 스스로 자기 기기에 shield를 거는 방식입니다.
// ==========================================================================

@MainActor
final class AppBlockManager: ObservableObject {
    static let shared = AppBlockManager()
    private let store = ManagedSettingsStore()
    private let center = AuthorizationCenter.shared

    @Published var isAuthorized = false
    @Published var selectedCategories = FamilyActivitySelection()

    // 최초 1회, 학생 기기에서 권한 요청 (설정 화면에서 호출)
    func requestAuthorization() async {
        do {
            try await center.requestAuthorization(for: .individual)
            isAuthorized = true
        } catch {
            print("Family Controls 권한 요청 실패: \(error)")
            isAuthorized = false
        }
    }

    // 지난 7일 중 미완료 3일 이상 + 오늘 미완료면, 게임/유튜브/인스타 중 하나를 랜덤으로 잠금
    func checkAndApplyBlockIfNeeded(recentIncompleteCount: Int, todayCompleted: Bool) {
        guard isAuthorized else { return }
        guard recentIncompleteCount >= 3, !todayCompleted else {
            // 조건 해당 안 되면 잠금 해제
            store.shield.applicationCategories = nil
            store.shield.applications = nil
            return
        }

        // 학생이 FamilyActivityPicker로 미리 선택해둔 카테고리들 중 랜덤 하나만 오늘 잠금
        let categories = selectedCategories.categoryTokens
        guard let randomCategory = categories.randomElement() else { return }

        store.shield.applicationCategories = .specific([randomCategory])
    }

    func liftBlock() {
        store.shield.applicationCategories = nil
        store.shield.applications = nil
    }
}

// 학생이 최초 설정 시 "어떤 앱들이 게임/유튜브/인스타인지" 선택하는 화면
struct AppBlockSetupView: View {
    @StateObject private var manager = AppBlockManager.shared
    @State private var showPicker = false

    var body: some View {
        VStack(spacing: 20) {
            Text("⏰")
                .font(.system(size: 50))
            Text("학습 미루기 방지 설정")
                .font(DuoTheme.titleFont)
            Text("이번 주 3일 이상 학습을 미루면, 다음 주부터 미완료인 날에 아래에서 고른 앱 중 하나가 랜덤으로 잠겨요.")
                .font(.system(size: 13))
                .foregroundColor(.secondary)
                .multilineTextAlignment(.center)
                .padding(.horizontal, 24)

            if !manager.isAuthorized {
                Button("권한 허용하기") {
                    Task { await manager.requestAuthorization() }
                }
                .buttonStyle(DuoButtonStyle())
                .padding(.horizontal, 40)
            } else {
                Button("잠글 앱 카테고리 선택하기") {
                    showPicker = true
                }
                .buttonStyle(DuoButtonStyle(color: DuoTheme.purple, shadowColor: DuoTheme.blueDark))
                .padding(.horizontal, 40)
                .familyActivityPicker(isPresented: $showPicker, selection: $manager.selectedCategories)
            }
        }
        .padding()
    }
}
