// Hinglish Copy System - Hindi written in English script
// Trust comes from familiar language

export const COPY = {
  // App Name & Tagline
  app: {
    name: "Clear Hai",
    tagline: "Hisaab Kitaab, Bina Jhanjhat",
    description: "Apne doston ke saath kharche track karo, bina kisi ladai ke",
  },

  // Navigation
  nav: {
    dashboard: "Ghar",
    groups: "Groups",
    expenses: "Kharche",
    settings: "Settings",
    profile: "Profile",
    logout: "Bahar Niklo",
  },

  // Dashboard
  dashboard: {
    title: "Tera Hisaab",
    greeting: (name: string) => `Namaste, ${name}!`,
    totalOwed: "Tujhe milne wale",
    totalOwe: "Tujhe dene hain",
    allClear: "Sab Clear Hai! 🎉",
    noGroups: "Abhi koi group nahi hai",
    createFirst: "Pehla group banao",
    recentActivity: "Haal hi mein",
  },

  // Groups
  groups: {
    title: "Saare Groups",
    create: "Naya Group Banao",
    join: "Group mein Judo",
    members: "Members",
    memberCount: (count: number) => `${count} log`,
    noExpenses: "Abhi koi kharcha nahi",
    addFirst: "Pehla kharcha daalo",
    groupSettings: "Group Settings",
    leaveGroup: "Group Chodo",
    deleteGroup: "Group Delete Karo",
    inviteLink: "Invite Link Copy Karo",
  },

  // Create Group Form
  createGroup: {
    title: "Naya Group",
    name: "Group ka naam",
    namePlaceholder: "Goa Trip, Flat Expenses...",
    description: "Description (optional)",
    descriptionPlaceholder: "Is group ke baare mein thoda batao...",
    currency: "Currency",
    submit: "Group Banao",
    cancel: "Rehne Do",
  },

  // Expenses
  expense: {
    title: "Kharche",
    add: "Naya Kharcha Daalo",
    edit: "Kharcha Edit Karo",
    delete: "Kharcha Delete Karo",
    paidBy: "Kisne bhara?",
    splitWith: "Kiske saath baatna hai?",
    amount: "Kitna?",
    amountPlaceholder: "₹0",
    description: "Kya kharcha tha?",
    descriptionPlaceholder: "Chai, Auto, Khaana...",
    category: "Category",
    splitType: "Kaise baatein?",
    equal: "Barabar Barabar",
    exact: "Exact Amount",
    percentage: "Percentage se",
    shares: "Shares se",
    date: "Kab hua?",
    submit: "Kharcha Save Karo",
    update: "Update Karo",
    cancel: "Rehne Do",
    locked: "Ye kharcha lock hai",
    deleted: "Ye kharcha delete ho chuka",
  },

  // Expense Preview (before commit)
  preview: {
    title: "Ek Baar Check Karo",
    breakdown: "Kaun kitna dega:",
    confirm: "Haan, Sahi Hai",
    goBack: "Wapas Jao",
  },

  // Settlements
  settlement: {
    title: "Settlements",
    settle: "Settle Karo",
    payTo: "Ko de",
    amount: "Ye amount",
    method: "Kaise diya?",
    upi: "UPI",
    cash: "Cash",
    bank: "Bank Transfer",
    note: "Note (optional)",
    notePlaceholder: "Google Pay se diya...",
    confirm: "Pakka Settle Karo",
    success: "Ho gaya settle! 🤝",
    preview: "Settle karne se pehle dekho",
  },

  // Balances
  balance: {
    youOwe: "Tujhe dena hai",
    owesYou: "Tujhse lena hai",
    clear: "Clear",
    netBalance: "Net Balance",
    simplified: "Simplified Settlements",
    simplifiedInfo: "Ye minimum transactions mein settle ho sakta hai",
  },

  // Comments & Disputes
  comments: {
    title: "Comments",
    add: "Comment Daalo",
    placeholder: "Kya baat hai...",
    noComments: "Koi comment nahi",
  },

  // Categories
  categories: {
    food: "Khaana 🍕",
    transport: "Travel 🚗",
    shopping: "Shopping 🛍️",
    entertainment: "Masti 🎬",
    bills: "Bills 📄",
    rent: "Rent 🏠",
    groceries: "Groceries 🛒",
    medical: "Medical 🏥",
    other: "Aur Kuch 📦",
  },

  // Auth
  auth: {
    login: "Login Karo",
    signup: "Account Banao",
    phone: "Phone Number",
    phonePlaceholder: "+91 98765 43210",
    otp: "OTP Daalo",
    sendOtp: "OTP Bhejo",
    verifyOtp: "Verify Karo",
    name: "Tera Naam",
    namePlaceholder: "Tumhara naam...",
    welcome: "Clear Hai mein aapka swagat hai!",
    logout: "Bahar Niklo",
  },

  // Errors
  errors: {
    generic: "Kuch gadbad ho gayi, dobara try karo",
    network: "Internet check karo bhai",
    notFound: "Ye cheez nahi mili",
    unauthorized: "Pehle login karo",
    forbidden: "Ye tumhare liye nahi hai",
    invalidAmount: "Ye amount sahi nahi lag raha",
    invalidPhone: "Phone number sahi nahi hai",
    expireSplit: "Split ka total amount match nahi kar raha",
    alreadySettled: "Ye toh pehle hi settle ho chuka",
    cannotEdit: "Ye edit nahi ho sakta ab",
    serverError: "Server pe kuch gadbad hai",
  },

  // Success messages
  success: {
    expenseAdded: "Kharcha add ho gaya! ✅",
    expenseUpdated: "Kharcha update ho gaya!",
    expenseDeleted: "Kharcha delete ho gaya",
    settled: "Settle ho gaya! 🤝",
    groupCreated: "Group ban gaya!",
    memberAdded: "Member add ho gaya",
    copied: "Copy ho gaya! 📋",
  },

  // Empty states
  empty: {
    noExpenses: "Abhi tak koi kharcha nahi",
    noGroups: "Koi group nahi hai",
    noSettlements: "Koi settlement nahi",
    allSettled: "Sabka hisaab clear hai! 🎉",
  },

  // Confirmations
  confirm: {
    deleteExpense: "Pakka delete karna hai ye kharcha?",
    leaveGroup: "Pakka group chhod na hai?",
    deleteGroup: "Warning: Ye sab data delete ho jayega!",
    yes: "Haan",
    no: "Nahi",
    cancel: "Rehne Do",
  },

  // Tooltips & Help
  help: {
    splitEqual: "Sabko barabar amount dena hoga",
    splitExact: "Har ek ka exact amount daalo",
    splitPercentage: "Percentage se divide hoga (total 100% hona chahiye)",
    splitShares: "Shares ke hisaab se divide hoga",
    settlement: "Jab koi kisi ko paisa de, tab ye daalo",
    minimized: "Ye minimum transactions mein settle karne ka suggestion hai",
  },

  // Time (relative)
  time: {
    justNow: "Abhi abhi",
    minutesAgo: (n: number) => `${n} minute pehle`,
    hoursAgo: (n: number) => `${n} ghante pehle`,
    daysAgo: (n: number) => `${n} din pehle`,
    weeksAgo: (n: number) => `${n} hafte pehle`,
    monthsAgo: (n: number) => `${n} mahine pehle`,
  },

  // Currency formatting
  currency: {
    format: (paise: number) => {
      const rupees = paise / 100;
      return `₹${rupees.toLocaleString("en-IN", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      })}`;
    },
    formatShort: (paise: number) => {
      const rupees = paise / 100;
      if (rupees >= 10000000) return `₹${(rupees / 10000000).toFixed(1)}Cr`;
      if (rupees >= 100000) return `₹${(rupees / 100000).toFixed(1)}L`;
      if (rupees >= 1000) return `₹${(rupees / 1000).toFixed(1)}K`;
      return `₹${rupees.toFixed(0)}`;
    },
  },
} as const;

// Type for accessing copy
export type CopyKey = keyof typeof COPY;
