import SwiftUI

// MARK: - 듀오링고 스타일 디자인 토큰
enum DuoTheme {
    static let green = Color(red: 0.35, green: 0.78, blue: 0.15)      // 정답/성공
    static let greenDark = Color(red: 0.26, green: 0.62, blue: 0.11)  // 버튼 하단 그림자
    static let blue = Color(red: 0.11, green: 0.65, blue: 0.94)       // 메인 포인트
    static let blueDark = Color(red: 0.07, green: 0.5, blue: 0.78)
    static let red = Color(red: 1.0, green: 0.30, blue: 0.30)         // 오답
    static let redDark = Color(red: 0.8, green: 0.18, blue: 0.18)
    static let yellow = Color(red: 1.0, green: 0.76, blue: 0.03)      // XP/코인
    static let yellowDark = Color(red: 0.85, green: 0.6, blue: 0.0)
    static let purple = Color(red: 0.65, green: 0.44, blue: 0.98)     // 리그/특별
    static let gray = Color(red: 0.90, green: 0.91, blue: 0.93)       // 비활성 배경
    static let grayDark = Color(red: 0.78, green: 0.79, blue: 0.81)  // 비활성 그림자
    static let textDark = Color(red: 0.24, green: 0.25, blue: 0.27)
    static let bg = Color(red: 0.98, green: 0.98, blue: 0.99)

    static let titleFont = Font.system(size: 24, weight: .heavy, design: .rounded)
    static let headerFont = Font.system(size: 18, weight: .bold, design: .rounded)
    static let bodyFont = Font.system(size: 16, weight: .semibold, design: .rounded)
    static let bigNumberFont = Font.system(size: 34, weight: .heavy, design: .rounded)
}

// MARK: - 듀오링고식 "3D 눌림" 버튼 스타일
// 아래쪽에 진한 그림자 색이 깔려있고, 누르면 버튼이 아래로 눌리며 그림자가 사라지는 효과
struct DuoButtonStyle: ButtonStyle {
    var color: Color = DuoTheme.green
    var shadowColor: Color = DuoTheme.greenDark
    var disabled: Bool = false

    func makeBody(configuration: Configuration) -> some View {
        let bg = disabled ? DuoTheme.gray : color
        let shadow = disabled ? DuoTheme.grayDark : shadowColor
        configuration.label
            .font(DuoTheme.headerFont)
            .foregroundColor(disabled ? DuoTheme.grayDark : .white)
            .frame(maxWidth: .infinity)
            .padding(.vertical, 16)
            .background(bg)
            .cornerRadius(16)
            .overlay(
                RoundedRectangle(cornerRadius: 16)
                    .stroke(shadow, lineWidth: 0)
            )
            .background(
                RoundedRectangle(cornerRadius: 16)
                    .fill(shadow)
                    .offset(y: configuration.isPressed ? 0 : 4)
            )
            .offset(y: configuration.isPressed ? 4 : 0)
            .animation(.easeOut(duration: 0.08), value: configuration.isPressed)
    }
}

// MARK: - 상단 고정 헤더: 스트릭 불꽃 + XP 코인 + 리그 뱃지
struct DuoStatusBar: View {
    let streak: Int
    let xp: Int
    let leagueEmoji: String

    var body: some View {
        HStack(spacing: 18) {
            HStack(spacing: 4) {
                Text("🔥").font(.system(size: 20))
                Text("\(streak)")
                    .font(DuoTheme.headerFont)
                    .foregroundColor(DuoTheme.textDark)
            }
            HStack(spacing: 4) {
                Text("💎").font(.system(size: 18))
                Text("\(xp)")
                    .font(DuoTheme.headerFont)
                    .foregroundColor(DuoTheme.textDark)
            }
            Spacer()
            Text(leagueEmoji)
                .font(.system(size: 22))
        }
        .padding(.horizontal, 16)
        .padding(.vertical, 10)
        .background(Color.white)
    }
}

// MARK: - 원형 진행률 링 (하트/진도 표시용)
struct DuoProgressRing: View {
    let progress: Double // 0.0 ~ 1.0
    var color: Color = DuoTheme.green
    var lineWidth: CGFloat = 10

    var body: some View {
        ZStack {
            Circle()
                .stroke(DuoTheme.gray, lineWidth: lineWidth)
            Circle()
                .trim(from: 0, to: max(0, min(1, progress)))
                .stroke(color, style: StrokeStyle(lineWidth: lineWidth, lineCap: .round))
                .rotationEffect(.degrees(-90))
                .animation(.easeOut(duration: 0.4), value: progress)
        }
    }
}

// MARK: - 정답/오답 피드백 배너 (화면 하단 슬라이드업)
struct DuoFeedbackBanner: View {
    let isCorrect: Bool
    let message: String
    var xpGained: Int? = nil

    var body: some View {
        HStack(spacing: 12) {
            Text(isCorrect ? "✅" : "❌")
                .font(.system(size: 28))
            VStack(alignment: .leading, spacing: 2) {
                Text(isCorrect ? "정답이에요!" : "아쉬워요")
                    .font(DuoTheme.headerFont)
                    .foregroundColor(.white)
                if !message.isEmpty {
                    Text(message)
                        .font(.system(size: 13, weight: .medium))
                        .foregroundColor(.white.opacity(0.9))
                }
            }
            Spacer()
            if let xpGained, isCorrect {
                Text("+\(xpGained) XP")
                    .font(DuoTheme.headerFont)
                    .foregroundColor(.white)
                    .padding(.horizontal, 10)
                    .padding(.vertical, 6)
                    .background(Color.white.opacity(0.2))
                    .cornerRadius(8)
            }
        }
        .padding(16)
        .background(isCorrect ? DuoTheme.green : DuoTheme.red)
        .cornerRadius(16)
        .padding(.horizontal)
        .transition(.move(edge: .bottom).combined(with: .opacity))
    }
}

// MARK: - 완료 축하 화면 (마스코트 + 콘페티 느낌 애니메이션 + 사운드)
struct DuoCelebrationView: View {
    let title: String
    let xpEarned: Int
    @State private var animate = false

    var body: some View {
        VStack(spacing: 16) {
            DuoMascot(mood: .excited, size: 70)
                .scaleEffect(animate ? 1.0 : 0.4)
                .opacity(animate ? 1 : 0)
                .animation(.spring(response: 0.5, dampingFraction: 0.6), value: animate)
            Text(title)
                .font(DuoTheme.titleFont)
                .foregroundColor(DuoTheme.textDark)
            HStack(spacing: 6) {
                Text("💎").font(.system(size: 20))
                Text("+\(xpEarned) XP 획득!")
                    .font(DuoTheme.headerFont)
                    .foregroundColor(DuoTheme.yellowDark)
            }
        }
        .onAppear {
            animate = true
            SoundManager.playComplete()
        }
    }
}

// MARK: - 사운드 이펙트 매니저 (시스템 사운드로 정답/오답/완료 피드백)
import AudioToolbox

enum SoundManager {
    static func playCorrect() { AudioServicesPlaySystemSound(1057) }   // 경쾌한 톡 소리
    static func playIncorrect() { AudioServicesPlaySystemSound(1053) } // 짧은 틱 소리
    static func playComplete() { AudioServicesPlaySystemSound(1025) }  // 완료 팡파레 느낌
    static func playTap() { AudioServicesPlaySystemSound(1104) }       // 가벼운 탭 소리
}

// MARK: - 마스코트 캐릭터 (부엉이 이모지 기반, 통통 튀는 애니메이션)
struct DuoMascot: View {
    var mood: Mood = .happy
    var size: CGFloat = 72
    @State private var bounce = false

    enum Mood {
        case happy, sad, excited, idle

        var emoji: String {
            switch self {
            case .happy: return "😛"
            case .sad: return "😢"
            case .excited: return "🎉😜"
            case .idle: return "😛"
            }
        }
    }

    var body: some View {
        Text(mood.emoji)
            .font(.system(size: size))
            .offset(y: bounce ? -8 : 0)
            .rotationEffect(.degrees(bounce ? -4 : 4))
            .animation(.easeInOut(duration: 0.6).repeatForever(autoreverses: true), value: bounce)
            .onAppear { bounce = true }
    }
}
enum LeagueTier: Int, CaseIterable, Comparable {
    case bronze = 0, silver, gold, sapphire, diamond

    static func < (lhs: LeagueTier, rhs: LeagueTier) -> Bool { lhs.rawValue < rhs.rawValue }

    var name: String {
        switch self {
        case .bronze: return "브론즈 리그"
        case .silver: return "실버 리그"
        case .gold: return "골드 리그"
        case .sapphire: return "사파이어 리그"
        case .diamond: return "다이아몬드 리그"
        }
    }

    var emoji: String {
        switch self {
        case .bronze: return "🥉"
        case .silver: return "🥈"
        case .gold: return "🥇"
        case .sapphire: return "💠"
        case .diamond: return "💎"
        }
    }

    var color: Color {
        switch self {
        case .bronze: return Color(red: 0.72, green: 0.45, blue: 0.20)
        case .silver: return Color(red: 0.68, green: 0.72, blue: 0.75)
        case .gold: return DuoTheme.yellow
        case .sapphire: return Color(red: 0.15, green: 0.5, blue: 0.9)
        case .diamond: return DuoTheme.purple
        }
    }
}
