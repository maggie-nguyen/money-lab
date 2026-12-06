/**
 * The badges a learner can still earn. The seed writes these, and the profile
 * lists only these plus any retired badge the learner already holds, so badges
 * from removed features (old lessons, retired challenges) stay in the database
 * for the people who earned them without being advertised to everyone else.
 */
export const BADGE_CATALOG = [
  {
    code: "CHALLENGE_TIER_3",
    kind: "SPECIAL" as const,
    coinReward: 15,
    criteria: { challengesCompleted: 3 },
    vi: { title: "Tân binh giữ tiền", description: "Hoàn thành 3 thử thách tiết kiệm" },
    en: { title: "Rookie Saver", description: "Complete 3 savings challenges" },
  },
  {
    code: "CHALLENGE_TIER_5",
    kind: "SPECIAL" as const,
    coinReward: 25,
    criteria: { challengesCompleted: 5 },
    vi: { title: "Tay chơi tiết kiệm", description: "Hoàn thành 5 thử thách tiết kiệm" },
    en: { title: "Savvy Saver", description: "Complete 5 savings challenges" },
  },
  {
    code: "CHALLENGE_TIER_7",
    kind: "SPECIAL" as const,
    coinReward: 35,
    criteria: { challengesCompleted: 7 },
    vi: { title: "Cao thủ giữ ví", description: "Hoàn thành 7 thử thách tiết kiệm" },
    en: { title: "Wallet Pro", description: "Complete 7 savings challenges" },
  },
  {
    code: "CHALLENGE_TIER_10",
    kind: "SPECIAL" as const,
    coinReward: 50,
    criteria: { challengesCompleted: 10 },
    vi: { title: "Bậc thầy giữ của", description: "Hoàn thành 10 thử thách tiết kiệm" },
    en: { title: "Master Guardian", description: "Complete 10 savings challenges" },
  },
] as const;

export const ACTIVE_BADGE_CODES: ReadonlySet<string> = new Set(BADGE_CATALOG.map((b) => b.code));
