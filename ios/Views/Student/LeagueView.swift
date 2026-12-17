import SwiftUI

struct LeagueView: View {
    @EnvironmentObject var xpManager: XPManager
    @State private var leaderboard: [(name: String, xp: Int, uid: String)] = []
    @State private var isLoading = true

    private var myUid: String? { FirebaseManager.shared.currentUser?.uid }

    var body: some View {
        NavigationStack {
            ScrollView {
                VStack(spacing: 16) {
                    // 리그 헤더 카드
                    VStack(spacing: 8) {
                        Text(xpManager.leagueTier.emoji)
                            .font(.system(size: 56))
                        Text(xpManager.leagueTier.name)
                            .font(DuoTheme.titleFont)
                            .foregroundColor(DuoTheme.textDark)
                        Text("이번 주가 끝나면 상위 랭킹은 승급하고, 하위 랭킹은 강등돼요!")
                            .font(.system(size: 13))
                            .foregroundColor(.secondary)
                            .multilineTextAlignment(.center)
                            .padding(.horizontal, 30)
                    }
                    .padding(.top, 12)

                    // 리그 순서 표시
                    HStack(spacing: 4) {
                        ForEach(LeagueTier.allCases, id: \.self) { tier in
                            Text(tier.emoji)
                                .font(.system(size: tier == xpManager.leagueTier ? 22 : 15))
                                .opacity(tier == xpManager.leagueTier ? 1.0 : 0.35)
                        }
                    }

                    Divider().padding(.horizontal, 24)

                    if isLoading {
                        ProgressView().padding(.top, 40)
                    } else if leaderboard.isEmpty {
                        Text("아직 이번 주 랭킹 데이터가 없어요. 학습을 시작해서 1등을 노려보세요!")
                            .font(.system(size: 14))
                            .foregroundColor(.secondary)
                            .multilineTextAlignment(.center)
                            .padding(.horizontal, 30)
                            .padding(.top, 30)
                    } else {
                        VStack(spacing: 0) {
                            ForEach(Array(leaderboard.enumerated()), id: \.element.uid) { index, entry in
                                leaderboardRow(rank: index + 1, entry: entry)
                                if index < leaderboard.count - 1 {
                                    Divider().padding(.leading, 60)
                                }
                            }
                        }
                        .background(Color.white)
                        .cornerRadius(16)
                        .padding(.horizontal)
                        .padding(.bottom, 24)
                    }
                }
            }
            .background(DuoTheme.bg)
            .navigationTitle("리그")
            .task { await load() }
            .refreshable { await load() }
        }
    }

    @ViewBuilder
    private func leaderboardRow(rank: Int, entry: (name: String, xp: Int, uid: String)) -> some View {
        let isMe = entry.uid == myUid
        let zone = promotionZone(rank: rank, total: leaderboard.count)

        HStack(spacing: 12) {
            Text(rankBadge(rank))
                .font(.system(size: 18, weight: .bold))
                .frame(width: 32)

            Text(entry.name)
                .font(isMe ? DuoTheme.headerFont : DuoTheme.bodyFont)
                .foregroundColor(isMe ? DuoTheme.blue : DuoTheme.textDark)

            if isMe {
                Text("나")
                    .font(.system(size: 11, weight: .bold))
                    .foregroundColor(.white)
                    .padding(.horizontal, 6).padding(.vertical, 2)
                    .background(DuoTheme.blue)
                    .cornerRadius(6)
            }

            Spacer()

            Text("\(entry.xp) XP")
                .font(.system(size: 14, weight: .bold))
                .foregroundColor(.secondary)
        }
        .padding(.horizontal, 16)
        .padding(.vertical, 12)
        .background(zoneColor(zone))
    }

    private func rankBadge(_ rank: Int) -> String {
        switch rank {
        case 1: return "🥇"
        case 2: return "🥈"
        case 3: return "🥉"
        default: return "\(rank)"
        }
    }

    private enum Zone { case promote, safe, demote }

    private func promotionZone(rank: Int, total: Int) -> Zone {
        if xpManager.leagueTier != .diamond && rank <= min(5, max(1, total / 3)) { return .promote }
        if xpManager.leagueTier != .bronze && rank > total - min(5, max(1, total / 3)) { return .demote }
        return .safe
    }

    private func zoneColor(_ zone: Zone) -> Color {
        switch zone {
        case .promote: return DuoTheme.green.opacity(0.08)
        case .demote: return DuoTheme.red.opacity(0.06)
        case .safe: return Color.clear
        }
    }

    private func load() async {
        isLoading = true
        leaderboard = await xpManager.fetchLeaderboard()
        isLoading = false
    }
}
