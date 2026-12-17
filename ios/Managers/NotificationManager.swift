import Foundation
import UserNotifications
import FirebaseMessaging
import FirebaseFunctions
import Combine
import UIKit
import FirebaseDatabase

final class NotificationManager: NSObject, ObservableObject {
    static let shared = NotificationManager()

    private override init() { super.init() }

    // MARK: - 권한 요청 (앱 최초 실행/로그인 직후 호출)
    func requestAuthorization() {
        UNUserNotificationCenter.current().delegate = self
        UNUserNotificationCenter.current().requestAuthorization(options: [.alert, .sound, .badge]) { granted, _ in
            if granted {
                DispatchQueue.main.async {
                    UIApplication.shared.registerForRemoteNotifications()
                }
            }
        }
    }

    // MARK: - 듀오링고 스타일 강제 리마인더 스케줄링
    // 오늘 학습이 끝나지 않았으면 하루 동안 여러 번, 점점 더 자주 알림을 보냅니다.
    // isFullyCompleted가 true가 되는 순간 pending 알림을 모두 취소합니다.
    func scheduleDailyReminders(isCompleted: Bool) {
        let center = UNUserNotificationCenter.current()
        center.removePendingNotificationRequests(withIdentifiers: Self.reminderIDs)

        guard !isCompleted else { return }

        // 예시 스케줄: 09:00, 13:00, 17:00, 19:00, 20:30, 21:30, 22:30 (미완료 시에만 실제로 울림)
        let reminderHours: [(hour: Int, minute: Int, message: String)] = [
            (9, 0, "오늘 학습 아직 시작 안 했어요! 지금 5분만 투자해봐요 ✏️"),
            (13, 0, "점심시간 틈타서 단어 한 판 어때요?"),
            (17, 0, "오늘 목표까지 얼마 안 남았어요. 지금 확인해봐요!"),
            (19, 0, "저녁 먹기 전에 끝내버리는 건 어때요?"),
            (20, 30, "오늘 학습이 아직 완료되지 않았어요 😳"),
            (21, 30, "잠들기 전 마지막 기회! 지금 안 하면 스트릭이 끊겨요 🔥"),
            (22, 30, "진짜 마지막 알림이에요. 지금 안 하면 오늘 기록 실패!")
        ]

        for (index, r) in reminderHours.enumerated() {
            let content = UNMutableNotificationContent()
            content.title = "오늘의 영어 학습"
            content.body = r.message
            content.sound = .default
            content.categoryIdentifier = "STUDY_REMINDER"

            var dateComponents = DateComponents()
            dateComponents.hour = r.hour
            dateComponents.minute = r.minute

            let trigger = UNCalendarNotificationTrigger(dateMatching: dateComponents, repeats: false)
            let identifier = Self.reminderIDs[index]
            let request = UNNotificationRequest(identifier: identifier, content: content, trigger: trigger)
            center.add(request)
        }
    }

    func cancelAllReminders() {
        UNUserNotificationCenter.current().removePendingNotificationRequests(withIdentifiers: Self.reminderIDs)
    }

    private static let reminderIDs = (0..<7).map { "dailyReminder_\($0)" }

    // MARK: - FCM 토큰을 Realtime Database 유저 노드에 저장 (원격 콕 찌르기용)
    func saveFCMToken(_ token: String, for uid: String) {
        rtdbRoot().child("users").child(uid)
            .updateChildValues(["fcmToken": token])
    }

    // ⚠️ 아래 pokeStudent는 서버(Cloud Functions)가 admin.firestore()로 짜여있어서,
    // functions/index.js 쪽도 admin.database()로 함께 바꿔야 실제로 동작합니다.
    // (Cloud Functions 배포는 Blaze 요금제가 필요해서, 배포 전까지는 이 호출이 에러가 나도 정상입니다.)

    // MARK: - 선생님이 특정 학생 "콕 찌르기"
    // Cloud Functions(HTTPS callable)를 호출해 서버에서 해당 학생 fcmToken으로 푸시를 보냅니다.
    // 클라이언트에서 직접 FCM 서버키를 다루지 않도록 반드시 Functions를 경유합니다.
    func pokeStudent(studentUid: String, teacherName: String) async throws {
        let functions = Functions.functions(region: "asia-northeast3")
        let callable = functions.httpsCallable("pokeStudent")
        _ = try await callable.call([
            "studentUid": studentUid,
            "teacherName": teacherName
        ])
    }
}

extension NotificationManager: UNUserNotificationCenterDelegate {
    func userNotificationCenter(_ center: UNUserNotificationCenter,
                                 willPresent notification: UNNotification) async -> UNNotificationPresentationOptions {
        return [.banner, .sound, .badge]
    }
}
