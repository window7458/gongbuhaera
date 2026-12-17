import SwiftUI
import FirebaseCore
import FirebaseMessaging
import UIKit

final class AppDelegate: NSObject, UIApplicationDelegate, UNUserNotificationCenterDelegate, MessagingDelegate {
    func application(_ application: UIApplication,
                      didFinishLaunchingWithOptions launchOptions: [UIApplication.LaunchOptionsKey: Any]?) -> Bool {
        FirebaseApp.configure()
        Messaging.messaging().delegate = self
        UNUserNotificationCenter.current().delegate = self
        return true
    }

    func application(_ application: UIApplication, didRegisterForRemoteNotificationsWithDeviceToken deviceToken: Data) {
        Messaging.messaging().apnsToken = deviceToken
    }

    // FCM 토큰이 갱신될 때마다 현재 로그인된 유저 문서에 저장 (선생님의 콕 찌르기가 도달하도록)
    func messaging(_ messaging: Messaging, didReceiveRegistrationToken fcmToken: String?) {
        guard let fcmToken, let uid = FirebaseManager.shared.currentUser?.uid else { return }
        NotificationManager.shared.saveFCMToken(fcmToken, for: uid)
    }
}

@main
struct EnglishStudyAppApp: App {
    @UIApplicationDelegateAdaptor(AppDelegate.self) var appDelegate
    @StateObject private var firebase = FirebaseManager.shared

    var body: some Scene {
        WindowGroup {
            RootView()
                .environmentObject(firebase)
        }
    }
}
