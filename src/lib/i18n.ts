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

const MS_COPY: KidCopySet = {
  home: "Utama",
  wallet: "Dompet",
  goals: "Tabung",
  more: "Lagi",
  missions: "Misi",
  sadaqah: "Sadaqah",
  send: "Hantar",
  askForMoney: "Minta duit",
  loans: "Pinjaman",
  outstandingBorrowing: "Pinjaman belum selesai",
  history: "Transaksi",
  insights: "Ringkasan",
  notifications: "Notifikasi",
  myBalance: "Baki saya",
  saveForGoal: "Simpan untuk matlamat",
  tapSpeakerHint: "Tekan ikon pembesar suara untuk mendengar bacaan.",
  spendLabel: "Belanja",
  tabungLabel: "Tabung",
  pennyIdle: "Sedia bila-bila masa.",
  pennyMoneyIn: "Duit sudah masuk! Usaha yang mantap.",
  pennyGoalReached: "Matlamat tercapai! Tunas kamu sudah mekar penuh.",
  pennyThinking: "Sedang berfikir...",
  pennyDeclined: "Belum diluluskan kali ini. Boleh cuba lagi nanti.",
  pennyStreakAtRisk: "Semakan petang: kekalkan rentak hari ini.",
  choresTitle: "Tugasan",
  markDone: "Tanda siap",
  waitingParent: "Menunggu ibu bapa",
  approved: "Diluluskan",
  declined: "Tidak diluluskan",
  open: "Perlu dibuat",
  agesPrefix: "Umur",
  toSpend: "untuk belanja",
  daySingular: "hari",
  dayPlural: "hari",
  streakLabel: "Rentak",
  sadaqahHeroLabel: "Ikrar tahun ini",
  giveAnytime: "Beri bila-bila masa",
  sadaqahBannerTitle: "Buat ikrar Sadaqah latihan dari RM1",
  sadaqahBannerBody: "Ini ialah wang latihan. Penerima hanya menerima derma jika ibu bapa meneruskannya.",
};

export function getKidCopy(
  ageGroup?: "6-9" | "10-12" | "13-17" | string,
  lang: "en" | "ms" = "en",
): KidCopySet {
  const base = lang === "ms" ? MS_COPY : EN_COPY;
  if (ageGroup === "6-9") {
    return lang === "ms"
      ? {
          ...base,
          outstandingBorrowing: "Duit yang perlu dipulangkan",
          insights: "Ringkasan saya",
        }
      : {
          ...base,
          outstandingBorrowing: "Money I owe",
          insights: "My summary",
        };
  }
  return base;
}

export function getAppearanceCopy(lang: "en" | "ms" = "en") {
  if (lang === "ms") {
    return {
      previewLabel: "Pratonton kad",
      previewBalance: "Baki contoh",
      previewTag: "Tema aktif",
      language: "Bahasa",
      languageHelp: "Ditukar serta-merta dan disimpan pada peranti ini.",
      appearance: "Paparan",
      light: "Cerah",
      dark: "Gelap",
      system: "Sistem",
      appearanceHelp: "Disimpan pada peranti ini. Sistem mengikut tetapan peranti anda.",
      cardColour: "Warna kad",
      contrastNote: "kontras",
      aaNote: "AA memerlukan 4.5:1",
      reduceAnimations: "Kurangkan animasi",
      reducedActive: "Pergerakan dikurangkan sedang aktif. Tetapan peranti sentiasa diutamakan.",
      motionEnabled: "Animasi ringkas dan sambutan Penny diaktifkan.",
      settingsTitle: "Tetapan",
    };
  }
  return {
    previewLabel: "Live card preview",
    previewBalance: "Sample balance",
    previewTag: "Active theme",
    language: "Language",
    languageHelp: "Applies immediately and stays saved on this device.",
    appearance: "Appearance",
    light: "Light",
    dark: "Dark",
    system: "System",
    appearanceHelp: "Saved on this device. System follows your device's appearance.",
    cardColour: "Card colour",
    contrastNote: "contrast",
    aaNote: "AA needs 4.5:1",
    reduceAnimations: "Reduce animations",
    reducedActive: "Reduced motion is active. Your device's reduced-motion preference always takes priority.",
    motionEnabled: "Brief movement and Penny celebrations are enabled.",
    settingsTitle: "Settings",
  };
}

export function getAuthCopy(lang: "en" | "ms" = "en") {
  if (lang === "ms") {
    return {
      parentRole: "Ibu bapa",
      kidRole: "Anak",
      asideTitle: "Ibu bapa membimbing. Anak belajar.",
      asideBody: "Urus duit poket, tabung simpanan, sedekah dan pinjaman tanpa faedah dalam satu ruang keluarga.",
      previewOwner: "Tabung Aiman",
      previewTitle: "Basikal baharu",
      previewProgress: "RM174 daripada RM200",
      previewNote: "Contoh matlamat",
      pillar1Title: "RM0 faedah",
      pillar1Body: "Pinjaman keluarga tanpa caj",
      pillar2Title: "Kelulusan ibu bapa",
      pillar2Body: "Setiap wang keluar menunggu izin anda",
      pillar3Title: "Umur 6 hingga 17",
      pillar3Body: "Misi dan bimbingan ikut umur",
      parentHeading: "Log masuk ibu bapa",
      parentSub: "Ibu bapa baharu mendapat akaun keluarga secara automatik.",
      googleCta: "Teruskan dengan Google",
      googleLoading: "Membuka Google...",
      lastUsed: "Terakhir digunakan",
      privacy: "Notis privasi",
      kidHeading: "Log masuk anak",
      kidSub: "Masukkan nama pengguna dan PIN 6 digit anda.",
      usernameLabel: "Nama pengguna",
      usernamePlaceholder: "nama_pengguna",
      pinLabel: "PIN rahsia 6 digit",
      kidSignIn: "Log masuk",
      checking: "Menyemak...",
      forgotOrFirst: "Kali pertama atau lupa PIN? Guna kod ibu bapa",
      backToPin: "Kembali ke nama pengguna dan PIN",
      codeHeading: "Masukkan kod akses",
      codeSub: "Tanya ibu bapa anda untuk kod 6 aksara sekali guna.",
      codeLabel: "Kod akses",
      continueBtn: "Teruskan",
      createPinHeading: "Cipta PIN 6 digit",
      createPinSub: "Pilih 6 nombor yang mudah diingati tetapi sukar diteka.",
      chooseUsernameLabel: "Pilih nama pengguna",
      usernameHint: "3-24 huruf kecil, nombor, titik, garis bawah atau sempang.",
      yourUsernameLabel: "Nama pengguna log masuk anda",
      yourUsernameHint: "Gunakan nama pengguna ini bersama PIN baharu anda nanti.",
      nicknameLabel: "Nama panggilan",
      nicknamePlaceholder: "Nama panggilan anda",
      birthdayLabel: "Tarikh lahir",
      newPinLabel: "PIN 6 digit baharu",
      confirmPinLabel: "Sahkan PIN",
      savePinBtn: "Simpan PIN",
      parentSwitch: "Ibu bapa? Log masuk di sini",
      kidSwitch: "Anak? Log masuk dengan PIN",
    };
  }
  return {
    parentRole: "Parent",
    kidRole: "Young saver",
    asideTitle: "Parents guide. Kids learn.",
    asideBody: "Run pocket money, savings goals, giving, and interest-free loans in one calm family space.",
    previewOwner: "Aiman's Tabung",
    previewTitle: "New bicycle",
    previewProgress: "RM174 of RM200",
    previewNote: "Example goal",
    pillar1Title: "RM0 interest",
    pillar1Body: "Family loans with zero fees",
    pillar2Title: "Parent approval",
    pillar2Body: "Every outflow waits for your OK",
    pillar3Title: "Ages 6 to 17",
    pillar3Body: "Quests and guidance that grow with them",
    parentHeading: "Parent sign in",
    parentSub: "New parents get a family account automatically.",
    googleCta: "Continue with Google",
    googleLoading: "Opening Google...",
    lastUsed: "Last used",
    privacy: "Privacy notice",
    kidHeading: "Young saver sign in",
    kidSub: "Enter your username and 6-digit PIN.",
    usernameLabel: "Username",
    usernamePlaceholder: "your_username",
    pinLabel: "6-digit PIN",
    kidSignIn: "Sign in",
    checking: "Checking...",
    forgotOrFirst: "First time or forgot PIN? Use a parent code",
    backToPin: "Back to username and PIN",
    codeHeading: "Enter access code",
    codeSub: "Ask your parent for a one-time 6-character code.",
    codeLabel: "Access code",
    continueBtn: "Continue",
    createPinHeading: "Create a 6-digit PIN",
    createPinSub: "Pick 6 numbers that are easy for you to remember.",
    chooseUsernameLabel: "Choose a username",
    usernameHint: "3-24 lowercase letters, numbers, dots, underscores or hyphens.",
    yourUsernameLabel: "Your sign-in username",
    yourUsernameHint: "Use this username with your new PIN next time you sign in.",
    nicknameLabel: "Nickname",
    nicknamePlaceholder: "Your nickname",
    birthdayLabel: "Birthday",
    newPinLabel: "New 6-digit PIN",
    confirmPinLabel: "Confirm PIN",
    savePinBtn: "Save PIN",
    parentSwitch: "Parent? Sign in here",
    kidSwitch: "Kid? Sign in with PIN",
  };
}

export function getNavCopy(lang: "en" | "ms" = "en") {
  if (lang === "ms") {
    return {
      home: "Utama",
      wallet: "Dompet",
      send: "Hantar",
      insights: "Ringkasan",
      more: "Lagi",
      approvals: "Kelulusan",
      settings: "Tetapan",
      profile: "Profil",
      notifications: "Notifikasi",
      signOut: "Log keluar",
      askPenny: "Tanya Penny",
    };
  }
  return {
    home: "Home",
    wallet: "Wallet",
    send: "Send",
    insights: "Insights",
    more: "More",
    approvals: "Approvals",
    settings: "Settings",
    profile: "Profile",
    notifications: "Notifications",
    signOut: "Sign out",
    askPenny: "Ask Penny",
  };
}

export function getParentCopy(lang: "en" | "ms" = "en") {
  if (lang === "ms") {
    return {
      familyTotal: "Jumlah keluarga",
      childrenCount: (n: number) => `${n} anak`,
      waitingPill: (n: number) => `${n} menunggu`,
      send: "Hantar",
      statements: "Penyata",
      addChild: "Tambah anak",
      needsYou: "Perlu tindakan",
      seeAll: "Lihat semua",
      children: "Anak-anak",
      setupNeeded: "Perlu tetapan",
      allCaughtUp: "Semua selesai",
      settingsAccount: "Akaun & keselamatan",
      settingsPrefs: "Tetapan aplikasi",
      settingsProfile: "Profil saya",
      settingsKids: "Avatar anak",
      settingsPin: "PIN papan pemuka",
      settingsPrivacy: "Data & privasi",
      settingsPush: "Notifikasi tolak",
      settingsSoundAppearance: "Bunyi & paparan",
      muteSounds: "Senyapkan bunyi",
      unmuteSounds: "Aktifkan bunyi",
      insightsCashflowAria: "Aliran tunai keluarga",
      insightsFamilyPeriod: "Keluarga · 90 hari",
      insightsKidPeriod: (name: string) => `${name} · 90 hari`,
      insightsUnlockToView: "Buka untuk lihat",
      insightsBreakdownAria: "Pecahan aliran tunai 90 hari",
      insightsMoneyIn: "Wang masuk",
      insightsTransactions: "Transaksi",
      insightsSpendingRecap: "Ringkasan perbelanjaan",
      insightsSearchChildren: (n: number) => `Cari ${n} anak...`,
      insightsAll: (n: number) => `Semua (${n})`,
      insightsTopCategories: "Kategori utama",
      insightsViewStatements: "Lihat penyata bulanan",
    };
  }
  return {
    familyTotal: "Family total",
    childrenCount: (n: number) => `${n} ${n === 1 ? "child" : "children"}`,
    waitingPill: (n: number) => `${n} waiting`,
    send: "Send",
    statements: "Statements",
    addChild: "Add child",
    needsYou: "Needs you",
    seeAll: "See all",
    children: "Children",
    setupNeeded: "Setup needed",
    allCaughtUp: "All caught up",
    settingsAccount: "Account & security",
    settingsPrefs: "App preferences",
    settingsProfile: "My profile",
    settingsKids: "Children avatars",
    settingsPin: "Dashboard PIN",
    settingsPrivacy: "Data & privacy",
    settingsPush: "Push notifications",
    settingsSoundAppearance: "Sound & appearance",
    muteSounds: "Mute sounds",
    unmuteSounds: "Unmute sounds",
    insightsCashflowAria: "Family cashflow",
    insightsFamilyPeriod: "Family · 90 days",
    insightsKidPeriod: (name: string) => `${name} · 90 days`,
    insightsUnlockToView: "Unlock to view",
    insightsBreakdownAria: "90-day cashflow breakdown",
    insightsMoneyIn: "Money in",
    insightsTransactions: "Transactions",
    insightsSpendingRecap: "Spending recap",
    insightsSearchChildren: (n: number) => `Search ${n} children...`,
    insightsAll: (n: number) => `All (${n})`,
    insightsTopCategories: "Top categories",
    insightsViewStatements: "View monthly statements",
  };
}

export function getLandingCopy(lang: "en" | "ms" = "en") {
  if (lang === "ms") {
    return {
      navHow: "Cara ia berfungsi",
      navInside: "Dalam aplikasi",
      navPrinciples: "Prinsip kami",
      navKidSignIn: "Log masuk anak",
      navParentSignIn: "Log masuk ibu bapa",
      heroEyebrow: "Wang keluarga patuh Syariah, umur 6 hingga 17",
      heroTitle: "Bank duit poket keluarga anda.",
      heroBody: "Ibu bapa mengurus bank keluarga sementara anak belajar menyimpan, bersedekah dan meminjam tanpa faedah. Setiap transaksi keluar menunggu kelulusan anda.",
      heroPrimary: "Mula sebagai ibu bapa",
      heroSecondary: "Log masuk anak",
      heroGoalOwner: "Tabung Aiman",
      heroGoalName: "Basikal baharu",
      heroGoalProgress: "RM174 daripada RM200",
      heroGoalLeft: "Baki RM26 lagi",
      heroExampleNote: "Contoh matlamat. Jumlah adalah rekaan.",
      trust1Title: "6 hingga 17",
      trust1Body: "Sesuai untuk umur sekolah.",
      trust2Title: "RM0",
      trust2Body: "Faedah pinjaman keluarga. Tiada denda lewat.",
      trust3Title: "Kata putus anda",
      trust3Body: "Pengeluaran, pinjaman dan ganjaran menunggu kelulusan ibu bapa.",
      featuresKicker: "Cara ia berfungsi",
      featuresTitle: "Simpan, pinjam, beri.",
      featuresBody: "Ketiga-tiganya berlaku dalam satu dompet yang boleh anda pantau.",
      tabungLabel: "Tabung",
      tabungTitle: "Tabung untuk barang yang benar-benar mereka mahu.",
      tabungBody: "Mereka menamakan matlamat, menetapkan harga dan melihat gelang terisi dengan setiap simpanan. Anda boleh menambah hadiah Hibah. Ia hadiah, bukan pulangan yang dijanjikan.",
      tabungCardName: "Basikal baharu",
      tabungSaved: "disimpan",
      tabungCardProgress: "RM174 daripada RM200",
      tabungGiftPill: "+RM5 hadiah Hibah",
      qardLabel: "Qard al-Hasan",
      qardTitle: "Meminjam daripada keluarga, dengan cara yang betul.",
      qardBody: "Anak anda meminta pinjaman kecil. Anda bersetuju dengan tarikh bayar balik, kemudian kedua-duanya menandatangani. Tiada faedah, tiada denda lewat.",
      qardCardTitle: "Perjanjian pinjaman",
      qardBorrow: "Pinjam",
      qardDue: "Bayar balik sebelum",
      qardInterest: "Faedah",
      qardKidSigned: "Aiman tandatangan",
      qardParentSigned: "Ibu bapa tandatangan",
      givingLabel: "Sadaqah dan Zakat",
      givingTitle: "Sebahagiannya untuk orang lain.",
      givingBody: "Anak memberi Sadaqah kepada masjid tempatan dan projek air bersih. Kalkulator Zakat membimbing Nisab dan kadar 2.5%, langkah demi langkah.",
      givingCause: "Air bersih",
      givingFrom: "Dari dompet Aiman",
      givingZakatNote: "Zakat: 2.5% melebihi Nisab",
      pennyTitle: "Penny terangkan bahagian yang sukar.",
      pennyBody: "Misi dan kuiz ringkas memberi mata ganjaran. Penny menjawab soalan kewangan dalam bahasa mudah. Ayat pendek dan Hadis memberi konteks.",
      pennyChipMissions: "Misi",
      pennyChipRewards: "Ganjaran",
      pennyChipAsk: "Tanya Penny",
      showcaseKicker: "Dalam aplikasi",
      showcaseTitle: "Apa yang anak anda lihat.",
      showcaseBody: "Butang besar, ayat ringkas dan paparan yang terasa seperti milik mereka. Ini ialah skrin sebenar dengan jumlah contoh.",
      showcaseTablistAria: "Pilih pratonton skrin aplikasi",
      showcasePreviewAria: "Pratonton skrin aplikasi anak",
      showcaseHome: "Utama",
      showcaseInsights: "Ringkasan",
      showcasePractice: "Kad latihan",
      familyKicker: "Untuk seisi keluarga",
      familyTitle: "Mereka menyimpan. Anda kekal maklum.",
      familyKidLabel: "Untuk penyimpan muda",
      familyKidQuote: "\"Saya sedang simpan untuk ini.\"",
      familyKidBullets: [
        "Matlamat, rentak harian dan mata ganjaran",
        "Kad latihan dengan had harian sendiri",
        "Penny, bila mereka perlukan bantuan",
      ],
      familyParentLabel: "Untuk ibu bapa",
      familyParentQuote: "\"Saya di sini untuk membantu.\"",
      familyParentBullets: [
        "Hantar duit poket dan hadiah Hibah",
        "Luluskan pengeluaran, pinjaman dan ganjaran",
        "Lihat perbelanjaan setiap anak, bulan demi bulan",
        "Kunci aplikasi dengan PIN pada telefon berkongsi",
      ],
      pillarsKicker: "Prinsip kami",
      pillarsTitle: "Aturan wang di sini.",
      pillarsBody: "Empat konsep kewangan Islam menentukan cara wang bergerak dalam Centsibility.",
      pillarQardMeaning: "Pinjaman tanpa faedah",
      pillarQardText: "Bayar balik tepat jumlah yang dipinjam. Tiada faedah, tiada denda.",
      pillarHibahMeaning: "Hadiah, bukan pulangan",
      pillarHibahText: "Ibu bapa boleh menghadiahkan simpanan. Ia sukarela, tiada keuntungan dijanjikan.",
      pillarSadaqahMeaning: "Beri ikut kemampuan",
      pillarSadaqahText: "Jumlah kecil tetap bermakna. Anak pilih tujuan dan beri dari dompet sendiri.",
      pillarZakatMeaning: "Tahu jumlah wajib",
      pillarZakatText: "Kalkulator menerangkan Nisab, tahun hijrah dan kadar 2.5%.",
      ctaTitle: "Apa yang mereka sedang simpan?",
      ctaBody: "Log masuk, kemudian sediakan tabung pertama bersama.",
      footerTagline: "Aplikasi kewangan keluarga untuk kanak-kanak di Malaysia.",
    };
  }
  return {
    navHow: "How it works",
    navInside: "Inside the app",
    navPrinciples: "Our principles",
    navKidSignIn: "Young saver",
    navParentSignIn: "Parent sign in",
    heroEyebrow: "Shariah-aligned family money, ages 6 to 17",
    heroTitle: "Your family's pocket money bank.",
    heroBody: "Parents run the family bank while children learn to save, give, and borrow without interest. You see every step and approve what leaves their wallet.",
    heroPrimary: "Start as a parent",
    heroSecondary: "Young saver sign in",
    heroGoalOwner: "Aiman's tabung",
    heroGoalName: "New bicycle",
    heroGoalProgress: "RM174 of RM200",
    heroGoalLeft: "RM26 to go",
    heroExampleNote: "Example goal. Amounts are made up.",
    trust1Title: "6 to 17",
    trust1Body: "The ages it's made for.",
    trust2Title: "RM0",
    trust2Body: "Interest on a family loan. No late fees either.",
    trust3Title: "Your say",
    trust3Body: "Withdrawals, loans and rewards wait for a parent's OK.",
    featuresKicker: "How it works",
    featuresTitle: "Save, borrow, give.",
    featuresBody: "All three happen in one wallet that you can see.",
    tabungLabel: "Tabung",
    tabungTitle: "A tabung for the thing they actually want.",
    tabungBody: "They name the goal, set the price and watch the ring fill up with each deposit. You can top it up with a Hibah gift. It's a gift, never a promised return.",
    tabungCardName: "New bicycle",
    tabungSaved: "saved",
    tabungCardProgress: "RM174 of RM200",
    tabungGiftPill: "+RM5 Hibah gift",
    qardLabel: "Qard al-Hasan",
    qardTitle: "Borrowing from family, done properly.",
    qardBody: "Your child asks for a small loan. You agree on when it gets paid back, then you both sign. No interest, no late fees.",
    qardCardTitle: "Loan agreement",
    qardBorrow: "Borrow",
    qardDue: "Pay back by",
    qardInterest: "Interest",
    qardKidSigned: "Aiman signed",
    qardParentSigned: "Parent signed",
    givingLabel: "Sadaqah and Zakat",
    givingTitle: "Some of it goes to others.",
    givingBody: "Kids give Sadaqah to causes like local masjids and clean water projects. The Zakat calculator walks through Nisab and the 2.5% rate, one step at a time.",
    givingCause: "Clean water",
    givingFrom: "From Aiman's wallet",
    givingZakatNote: "Zakat: 2.5% above Nisab",
    pennyTitle: "Penny explains the tricky bits.",
    pennyBody: "Missions and quick quizzes earn reward points. Penny answers money questions in plain words. Short verses and Hadith give the choices some context.",
    pennyChipMissions: "Missions",
    pennyChipRewards: "Rewards",
    pennyChipAsk: "Ask Penny",
    showcaseKicker: "Inside the app",
    showcaseTitle: "What your child sees.",
    showcaseBody: "Big buttons, very few words and a screen that feels like theirs. These are real screens with made-up amounts.",
    showcaseTablistAria: "Choose app screen preview",
    showcasePreviewAria: "Child app screens preview",
    showcaseHome: "Home",
    showcaseInsights: "Insights",
    showcasePractice: "Practice card",
    familyKicker: "For the whole family",
    familyTitle: "They save. You stay in the loop.",
    familyKidLabel: "For young savers",
    familyKidQuote: "\"I'm saving for this.\"",
    familyKidBullets: [
      "Goals, streaks and reward points",
      "A practice card with its own daily limit",
      "Penny, for when they're stuck",
    ],
    familyParentLabel: "For parents",
    familyParentQuote: "\"I'm here to help.\"",
    familyParentBullets: [
      "Send pocket money and Hibah gifts",
      "Approve withdrawals, loans and rewards",
      "See each child's spending, month by month",
      "Lock the app with a PIN on shared phones",
    ],
    pillarsKicker: "Our principles",
    pillarsTitle: "The rules money follows here.",
    pillarsBody: "Four ideas from Islamic finance decide how money moves in Centsibility.",
    pillarQardMeaning: "Loans without interest",
    pillarQardText: "Repay exactly what you borrowed. No interest, no penalty fees.",
    pillarHibahMeaning: "Gifts, not returns",
    pillarHibahText: "Parents can reward saving with a gift. It's voluntary, so no profit is promised.",
    pillarSadaqahMeaning: "Give what you can",
    pillarSadaqahText: "Small amounts count. Kids choose a cause and give from their own wallet.",
    pillarZakatMeaning: "Know what's due",
    pillarZakatText: "The calculator explains Nisab, the lunar year and the 2.5% rate.",
    ctaTitle: "What are they saving for?",
    ctaBody: "Sign in, then set up their first tabung together.",
    footerTagline: "A family money app for kids in Malaysia.",
  };
}

export function getParentPinCopy(lang: "en" | "ms" = "en") {
  if (lang === "ms") {
    return {
      badge: "PIN Ibu Bapa",
      unlockTitle: "Masukkan PIN 6 digit anda",
      unlockSub: "Buka kelulusan, pindahan dan tetapan keluarga.",
      googleInstead: "Log masuk dengan Google sahaja",
      keyboardHint: "Anda juga boleh menaip pada papan kekunci",
      helpToast: "PIN keselamatan menghalang anak daripada mengakses kawalan ibu bapa.",
      cancelAria: "Batal dan keluar",
      helpAria: "Maklumat bantuan",
      stepLabel: (n: number) => `Langkah ${n} daripada 3`,
      stepName: "Nama anda",
      stepPin: "PIN 6 digit",
      stepDone: "Sedia",
      onboardTitle: "Salam, selamat datang ke Centsibility",
      onboardSub: "Apakah panggilan anak-anak dan Penny untuk anda?",
      pickOrType: "Pilih satu atau taip sendiri",
      comfortLabel: "Nama panggilan anda",
      comfortPlaceholder: "cth. Mama, Papa, Ummi",
      previewCall: "Aplikasi dan Penny akan memanggil anda",
      nextSetPin: "Seterusnya: tetapkan PIN",
      createPinTitle: "Cipta PIN 6 digit anda",
      createPinSub: "Ia melindungi tetapan ibu bapa dan kelulusan pinjaman.",
      backToName: "Kembali ke nama",
      allSetTitle: (name: string) => `Semua sedia, ${name}`,
      allSetSub: "Papan pemuka keluarga anda sudah siap.",
      openDashboard: "Buka papan pemuka keluarga",
      checkPin: "diaktifkan",
      checkSavings: "ganjaran diaktifkan",
      checkPenny: "sedia membantu keluarga anda",
    };
  }
  return {
    badge: "Parent PIN",
    unlockTitle: "Enter your 6-digit PIN",
    unlockSub: "Unlock approvals, transfers, and family settings.",
    googleInstead: "Sign in with Google instead",
    keyboardHint: "You can also type on your keyboard",
    helpToast: "Security PIN prevents children from accessing parent controls.",
    cancelAria: "Cancel and exit",
    helpAria: "Help information",
    stepLabel: (n: number) => `Step ${n} of 3`,
    stepName: "Your name",
    stepPin: "6-digit PIN",
    stepDone: "All set",
    onboardTitle: "Salam, welcome to Centsibility",
    onboardSub: "What should your children and Penny call you?",
    pickOrType: "Pick one or type your own",
    comfortLabel: "Your Comfort Name",
    comfortPlaceholder: "e.g. Mama, Papa, Ummi",
    previewCall: "The app and Penny will call you",
    nextSetPin: "Next: set your PIN",
    createPinTitle: "Create your 6-digit PIN",
    createPinSub: "It protects parent settings and loan approvals.",
    backToName: "Back to name",
    allSetTitle: (name: string) => `You're all set, ${name}`,
    allSetSub: "Your family dashboard is ready.",
    openDashboard: "Open my family dashboard",
    checkPin: "is on",
    checkSavings: "rewards are on",
    checkPenny: "is ready to help your family",
  };
}
