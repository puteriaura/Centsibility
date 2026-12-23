export type GlossaryKey =
  | "hibah"
  | "qard_hasan"
  | "sadaqah"
  | "zakat"
  | "tabung"
  | "riba"
  | "amanah";

export interface GlossaryEntry {
  key: GlossaryKey;
  term: string;
  en: string;
  ms: string;
}

export const GLOSSARY_TERMS: Record<GlossaryKey, GlossaryEntry> = {
  hibah: {
    key: "hibah",
    term: "Hibah",
    en: "A gift given willingly without expecting anything back, like weekly pocket money.",
    ms: "Pemberian ikhlas tanpa mengharapkan balasan, seperti duit poket mingguan.",
  },
  qard_hasan: {
    key: "qard_hasan",
    term: "Qard Hasan",
    en: "An interest-free loan where you return only the exact amount you borrowed.",
    ms: "Pinjaman tanpa faedah di mana kamu hanya memulangkan jumlah yang dipinjam.",
  },
  sadaqah: {
    key: "sadaqah",
    term: "Sadaqah",
    en: "Voluntary charity given to help others and share kindness.",
    ms: "Sedekah sukarela untuk membantu orang lain dan berkongsi kebaikan.",
  },
  zakat: {
    key: "zakat",
    term: "Zakat",
    en: "An annual share of savings (2.5% above nisab) set aside to support those in need.",
    ms: "Bahagian tahunan daripada simpanan (2.5% melebihi nisab) untuk membantu golongan memerlukan.",
  },
  tabung: {
    key: "tabung",
    term: "Tabung",
    en: "A dedicated savings pot for a goal you are working towards.",
    ms: "Tabung simpanan khas untuk matlamat yang sedang kamu usahakan.",
  },
  riba: {
    key: "riba",
    term: "Riba",
    en: "Extra money charged on a loan or guaranteed as interest, which Islam forbids.",
    ms: "Bayaran tambahan atau faedah atas pinjaman yang dilarang dalam Islam.",
  },
  amanah: {
    key: "amanah",
    term: "Amanah",
    en: "Trustworthiness and keeping your promise with money and responsibilities.",
    ms: "Sifat amanah dan menunaikan janji dalam mengurus wang dan tanggungjawab.",
  },
};

export interface KidCopySet {
  home: string;
  wallet: string;
  goals: string;
  more: string;
  missions: string;
  sadaqah: string;
  send: string;
  askForMoney: string;
  loans: string;
  outstandingBorrowing: string;
  history: string;
  insights: string;
  notifications: string;
  myBalance: string;
  saveForGoal: string;
  tapSpeakerHint: string;
  spendLabel: string;
  tabungLabel: string;
  pennyIdle: string;
  pennyMoneyIn: string;
  pennyGoalReached: string;
  pennyThinking: string;
  pennyDeclined: string;
  pennyStreakAtRisk: string;
  choresTitle: string;
  markDone: string;
  waitingParent: string;
  approved: string;
  declined: string;
  open: string;
  agesPrefix: string;
  toSpend: string;
  daySingular: string;
  dayPlural: string;
  streakLabel: string;
  sadaqahHeroLabel: string;
  giveAnytime: string;
  sadaqahBannerTitle: string;
  sadaqahBannerBody: string;
}

const EN_COPY: KidCopySet = {
  home: "Home",
  wallet: "Wallet",
  goals: "Tabung",
  more: "More",
  missions: "Missions",
  sadaqah: "Sadaqah",
  send: "Send",
  askForMoney: "Ask for money",
  loans: "Loans",
  outstandingBorrowing: "Outstanding borrowing",
  history: "Transactions",
  insights: "Insights",
  notifications: "Notifications",
  myBalance: "My balance",
  saveForGoal: "Save for a goal",
  tapSpeakerHint: "Tap the speaker on any card to hear it read aloud.",
  spendLabel: "Spend",
  tabungLabel: "Tabung",
  pennyIdle: "Ready when you are.",
  pennyMoneyIn: "Money arrived! Nice steady progress.",
  pennyGoalReached: "Goal reached! You watered your sprout to full bloom.",
  pennyThinking: "Thinking carefully...",
  pennyDeclined: "Not approved this time. You can try again later.",
  pennyStreakAtRisk: "Evening check-in: keep your streak alive today.",
  choresTitle: "Chores",
  markDone: "Mark done",
  waitingParent: "Waiting for parent",
  approved: "Approved",
  declined: "Not approved",
  open: "To do",
  agesPrefix: "Ages",
  toSpend: "to spend",
  daySingular: "day",
  dayPlural: "days",
  streakLabel: "Streak",
  sadaqahHeroLabel: "Pledged this year",
  giveAnytime: "Give anytime",
  sadaqahBannerTitle: "Make a practice Sadaqah pledge from RM1",
  sadaqahBannerBody: "This is practice money. The cause receives a donation only if your parent passes it on.",
};

export function getKidCopy(
  ageGroup?: "6-9" | "10-12" | "13-17" | string,
): KidCopySet {
  if (ageGroup === "6-9") {
    return {
      ...EN_COPY,
      outstandingBorrowing: "Money I owe",
      insights: "My summary",
    };
  }
  return EN_COPY;
}
