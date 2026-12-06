import { today, now } from '../../utils/clock.js'
import { addDays, addMonths, startOfMonth } from '../../utils/date.js'
import { newId } from '../../utils/id.js'

/*
 * seed.js — deterministic sample dataset for Phase 1 (plan 3.8).
 * Dates are always relative to today() via clock.js; money is integer
 * paise. buildSampleData() is pure — loadSampleData() (index.js)
 * persists it through the api clients.
 */

// Deterministic PRNG so the demo data is stable between reloads.
function mulberry32(seed) {
  return () => {
    seed |= 0
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const rupees = (n) => Math.round(n * 100)

const MONTHS_BACK = 3

export function buildSampleData() {
  const rand = mulberry32(20261206)
  const randInt = (min, max) => min + Math.floor(rand() * (max - min + 1))
  const pick = (arr) => arr[Math.floor(rand() * arr.length)]

  const todayISO = today()
  const nowISO = now().toISOString()
  const currentMonth = todayISO.slice(0, 7)

  const categories = [
    { id: 'cat-salary', name: 'Salary', kind: 'income', icon: '💼' },
    { id: 'cat-freelance', name: 'Freelance', kind: 'income', icon: '💻' },
    { id: 'cat-food', name: 'Food & Dining', kind: 'expense', icon: '🍔' },
    { id: 'cat-groceries', name: 'Groceries', kind: 'expense', icon: '🛒' },
    { id: 'cat-transport', name: 'Transport', kind: 'expense', icon: '🚗' },
    { id: 'cat-shopping', name: 'Shopping', kind: 'expense', icon: '🛍️' },
    { id: 'cat-housing', name: 'Housing', kind: 'expense', icon: '🏠' },
    { id: 'cat-utilities', name: 'Utilities', kind: 'expense', icon: '💡' },
    { id: 'cat-entertainment', name: 'Entertainment', kind: 'expense', icon: '🎬' },
    { id: 'cat-health', name: 'Health', kind: 'expense', icon: '❤️' },
    { id: 'cat-insurance', name: 'Insurance', kind: 'expense', icon: '🛡️' },
    { id: 'cat-travel', name: 'Travel', kind: 'expense', icon: '✈️' },
    { id: 'cat-education', name: 'Education', kind: 'expense', icon: '📚' },
    { id: 'cat-investment', name: 'Investments', kind: 'expense', icon: '📈' },
    { id: 'cat-other', name: 'Other', kind: 'expense', icon: '➕' },
  ].map((c) => ({ ...c, archived: false }))

  const accounts = [
    {
      id: 'acc-hdfc',
      name: 'HDFC Bank · Savings',
      institution: 'HDFC Bank',
      type: 'bank',
      openingBalance: rupees(85000),
      currency: 'INR',
      archived: false,
      createdAt: nowISO,
    },
    {
      id: 'acc-sbi',
      name: 'SBI · Salary',
      institution: 'State Bank of India',
      type: 'bank',
      openingBalance: rupees(42000),
      currency: 'INR',
      archived: false,
      createdAt: nowISO,
    },
    {
      id: 'acc-icici-card',
      name: 'ICICI · Amazon Pay Card',
      institution: 'ICICI Bank',
      type: 'credit-card',
      openingBalance: 0,
      currency: 'INR',
      archived: false,
      createdAt: nowISO,
    },
    {
      id: 'acc-zerodha',
      name: 'Zerodha · Demat',
      institution: 'Zerodha',
      type: 'investment',
      openingBalance: rupees(180000),
      currency: 'INR',
      archived: false,
      createdAt: nowISO,
    },
    {
      id: 'acc-cash',
      name: 'Cash wallet',
      institution: '',
      type: 'cash',
      openingBalance: rupees(12000),
      currency: 'INR',
      archived: false,
      createdAt: nowISO,
    },
  ]

  // --- Transactions -------------------------------------------------
  const transactions = []
  const pushTxn = (over) => {
    const date = over.date ?? todayISO
    transactions.push({
      id: newId(),
      type: 'expense',
      amount: 0,
      date,
      accountId: 'acc-hdfc',
      createdAt: `${date}T12:00:00.000Z`,
      ...over,
    })
  }

  const monthStart = (back) => startOfMonth(addMonths(todayISO, -back))

  for (let back = MONTHS_BACK; back >= 0; back -= 1) {
    const mStart = monthStart(back)
    const isCurrent = back === 0
    const lastDay = isCurrent ? Number(todayISO.slice(8, 10)) : 28

    // Salary on the 1st (skip if the 1st hasn't happened this month).
    if (!isCurrent || lastDay >= 1) {
      pushTxn({
        type: 'income',
        amount: rupees(randInt(138, 152) * 1000),
        date: mStart,
        accountId: 'acc-sbi',
        categoryId: 'cat-salary',
        merchant: 'TCS Ltd',
        notes: 'Monthly salary',
      })
    }
    // Freelance income ~60% of months.
    if (rand() < 0.6 && (!isCurrent || lastDay >= 12)) {
      pushTxn({
        type: 'income',
        amount: rupees(randInt(18, 65) * 1000),
        date: addDays(mStart, randInt(8, Math.min(24, lastDay))),
        accountId: 'acc-hdfc',
        categoryId: 'cat-freelance',
        merchant: pick(['Upwork', 'Direct client', 'Consulting']),
      })
    }
    // Rent on the 3rd.
    if (!isCurrent || lastDay >= 3) {
      pushTxn({
        amount: rupees(32000),
        date: addDays(mStart, 2),
        accountId: 'acc-hdfc',
        categoryId: 'cat-housing',
        merchant: 'Omkar Realtors',
        notes: 'Monthly rent',
      })
    }
    // Utilities around the 10th.
    if (!isCurrent || lastDay >= 10) {
      pushTxn({
        amount: rupees(randInt(1800, 3200)),
        date: addDays(mStart, 9),
        accountId: 'acc-hdfc',
        categoryId: 'cat-utilities',
        merchant: 'BESCOM',
        notes: 'Electricity bill',
      })
    }
    // Insurance premium on the 15th.
    if (!isCurrent || lastDay >= 15) {
      pushTxn({
        amount: rupees(4850),
        date: addDays(mStart, 14),
        accountId: 'acc-icici-card',
        categoryId: 'cat-insurance',
        merchant: 'HDFC Life',
        notes: 'Term insurance',
      })
    }
    // SIP on the 20th (investment account).
    if (!isCurrent || lastDay >= 20) {
      pushTxn({
        amount: rupees(25000),
        date: addDays(mStart, 19),
        accountId: 'acc-zerodha',
        categoryId: 'cat-investment',
        merchant: 'Zerodha Coin',
        notes: 'SIP — Nifty 50 index fund',
      })
    }

    // Variable day-to-day spending.
    const spenders = [
      {
        merchants: ['Swiggy', 'Zomato', 'Local café'],
        cat: 'cat-food',
        min: 180,
        max: 850,
        count: 6,
      },
      {
        merchants: ['BigBasket', 'Blinkit', 'DMart'],
        cat: 'cat-groceries',
        min: 900,
        max: 4200,
        count: 4,
      },
      {
        merchants: ['Uber', 'Ola', 'BMTC card'],
        cat: 'cat-transport',
        min: 60,
        max: 480,
        count: 8,
      },
      {
        merchants: ['Amazon', 'Myntra', 'Decathlon'],
        cat: 'cat-shopping',
        min: 499,
        max: 6500,
        count: 3,
      },
      {
        merchants: ['PVR', 'BookMyShow', 'Steam'],
        cat: 'cat-entertainment',
        min: 199,
        max: 1400,
        count: 2,
      },
      { merchants: ['Apollo', '1mg', 'Dental'], cat: 'cat-health', min: 250, max: 3200, count: 1 },
      {
        merchants: ['Coursera', 'Udemy'],
        cat: 'cat-education',
        min: 399,
        max: 3999,
        count: rand() < 0.4 ? 1 : 0,
      },
    ]
    for (const s of spenders) {
      for (let i = 0; i < s.count; i += 1) {
        const day = randInt(1, Math.max(1, lastDay))
        if (isCurrent && day > lastDay) continue
        const onCard = rand() < 0.45
        pushTxn({
          amount: rupees(randInt(s.min, s.max)),
          date: addDays(mStart, day - 1),
          accountId: onCard ? 'acc-icici-card' : pick(['acc-hdfc', 'acc-hdfc', 'acc-cash']),
          categoryId: s.cat,
          merchant: pick(s.merchants),
        })
      }
    }
  }

  // --- Budgets (current month) --------------------------------------
  const budgets = [
    { categoryId: 'cat-food', limit: rupees(9000) },
    { categoryId: 'cat-groceries', limit: rupees(14000) },
    { categoryId: 'cat-transport', limit: rupees(5500) },
    { categoryId: 'cat-shopping', limit: rupees(8000) },
    { categoryId: 'cat-entertainment', limit: rupees(3000) },
    { categoryId: 'cat-housing', limit: rupees(33000) },
    { categoryId: 'cat-utilities', limit: rupees(5000) },
    { categoryId: 'cat-health', limit: rupees(5000) },
  ].map((b) => ({
    id: newId(),
    month: currentMonth,
    limit: b.limit,
    categoryId: b.categoryId,
  }))

  // --- Goals + contributions -----------------------------------------
  const goals = [
    {
      name: 'Emergency fund',
      icon: '🛟',
      targetAmount: rupees(600000),
      targetDate: addMonths(todayISO, 14).slice(0, 10),
      monthlyContribution: rupees(25000),
    },
    {
      name: 'Japan vacation',
      icon: '✈️',
      targetAmount: rupees(350000),
      targetDate: addMonths(todayISO, 10).slice(0, 10),
      monthlyContribution: rupees(30000),
    },
    {
      name: 'New laptop',
      icon: '💻',
      targetAmount: rupees(150000),
      targetDate: addMonths(todayISO, 5).slice(0, 10),
      monthlyContribution: rupees(25000),
    },
    {
      name: 'Home down payment',
      icon: '🏠',
      targetAmount: rupees(2500000),
      targetDate: addMonths(todayISO, 84).slice(0, 10),
      monthlyContribution: rupees(60000),
    },
  ].map((g) => ({ id: newId(), ...g, createdAt: nowISO }))

  const contributions = []
  for (const goal of goals) {
    // ~70% of expected contributions already made.
    const count = randInt(3, 8)
    for (let i = 0; i < count; i += 1) {
      contributions.push({
        id: newId(),
        goalId: goal.id,
        amount: goal.monthlyContribution,
        date: addDays(addMonths(todayISO, -randInt(0, 5)), -randInt(0, 20)).slice(0, 10),
        note: 'Monthly contribution',
      })
    }
  }

  // --- Assets ---------------------------------------------------------
  const assets = [
    {
      name: 'Gold jewellery',
      category: 'other',
      currentValue: rupees(420000),
      purchaseValue: rupees(310000),
      purchaseDate: '2023-08-14',
      valuations: [{ date: todayISO, value: rupees(420000) }],
      notes: 'Family gold, worn occasionally',
    },
    {
      name: 'MacBook Pro 14"',
      category: 'other',
      currentValue: rupees(165000),
      purchaseValue: rupees(199000),
      purchaseDate: '2024-02-20',
      valuations: [{ date: todayISO, value: rupees(165000) }],
    },
    {
      name: 'Emergency cash reserve',
      category: 'cash',
      currentValue: rupees(150000),
      purchaseValue: rupees(150000),
      purchaseDate: '2025-11-01',
      valuations: [],
    },
  ].map((a) => ({ id: newId(), ...a }))

  // --- Liabilities -----------------------------------------------------
  const liabilities = [
    {
      name: 'Home loan — Whitefield',
      kind: 'home',
      originalAmount: rupees(4500000),
      balance: rupees(3820000),
      interestRate: 8.5,
      minPayment: rupees(38500),
      dueDay: 7,
      startDate: '2023-06-01',
    },
    {
      name: 'Car loan — Creta',
      kind: 'vehicle',
      originalAmount: rupees(950000),
      balance: rupees(610000),
      interestRate: 9.2,
      minPayment: rupees(21500),
      dueDay: 15,
      startDate: '2024-09-10',
    },
    {
      name: 'ICICI Amazon Pay Card',
      kind: 'credit-card',
      originalAmount: rupees(200000),
      balance: rupees(47000),
      interestRate: 41.5,
      minPayment: rupees(2500),
      dueDay: 22,
      creditLimit: rupees(200000),
      startDate: '2022-04-01',
    },
  ].map((l) => ({ id: newId(), ...l }))

  // --- Holdings ---------------------------------------------------------
  const holdings = [
    {
      name: 'Reliance Industries',
      assetClass: 'equity',
      quantity: 40,
      avgPrice: rupees(2380),
      currentPrice: rupees(2910),
    },
    {
      name: 'HDFC Bank',
      assetClass: 'equity',
      quantity: 70,
      avgPrice: rupees(1420),
      currentPrice: rupees(1688),
    },
    {
      name: 'TCS',
      assetClass: 'equity',
      quantity: 15,
      avgPrice: rupees(3400),
      currentPrice: rupees(3820),
    },
    {
      name: 'Infosys',
      assetClass: 'equity',
      quantity: 30,
      avgPrice: rupees(1500),
      currentPrice: rupees(1590),
    },
    {
      name: 'Nifty 50 Index Fund',
      assetClass: 'mutual-fund',
      quantity: 1000,
      avgPrice: rupees(148),
      currentPrice: rupees(176.4),
    },
    {
      name: 'Parag Parikh Flexi Cap',
      assetClass: 'mutual-fund',
      quantity: 2200,
      avgPrice: rupees(62),
      currentPrice: rupees(74.5),
    },
    {
      name: 'HDFC Short Term Debt',
      assetClass: 'debt',
      quantity: 2200,
      avgPrice: rupees(52),
      currentPrice: rupees(56.2),
    },
    {
      name: 'Sovereign Gold Bond',
      assetClass: 'gold',
      quantity: 12,
      avgPrice: rupees(5800),
      currentPrice: rupees(6900),
    },
    {
      name: 'Bitcoin',
      assetClass: 'crypto',
      quantity: 0.02,
      avgPrice: rupees(2100000),
      currentPrice: rupees(2480000),
    },
    {
      name: 'Embassy REIT',
      assetClass: 'real-estate',
      quantity: 200,
      avgPrice: rupees(290),
      currentPrice: rupees(310),
    },
  ].map((h) => ({ id: newId(), ...h, priceUpdatedAt: nowISO }))

  // --- Recurring ---------------------------------------------------------
  const recurring = [
    {
      name: 'Rent — Omkar Residency',
      categoryId: 'cat-housing',
      amount: rupees(32000),
      billing: 'monthly',
      nextDueDate: addDays(startOfMonth(addMonths(todayISO, 1)), 2).slice(0, 10),
      accountId: 'acc-hdfc',
      variable: false,
      active: true,
      history: [],
    },
    {
      name: 'Netflix',
      categoryId: 'cat-entertainment',
      amount: rupees(649),
      billing: 'monthly',
      nextDueDate: addDays(todayISO, 6).slice(0, 10),
      accountId: 'acc-icici-card',
      variable: false,
      active: true,
      history: [],
    },
    {
      name: 'Spotify',
      categoryId: 'cat-entertainment',
      amount: rupees(119),
      billing: 'monthly',
      nextDueDate: addDays(todayISO, 11).slice(0, 10),
      accountId: 'acc-icici-card',
      variable: false,
      active: true,
      history: [],
    },
    {
      name: 'SIP — Nifty 50 index fund',
      categoryId: 'cat-investment',
      amount: rupees(25000),
      billing: 'monthly',
      nextDueDate: addDays(startOfMonth(addMonths(todayISO, 1)), 19).slice(0, 10),
      accountId: 'acc-zerodha',
      variable: false,
      active: true,
      history: [],
    },
    {
      name: 'Electricity — BESCOM',
      categoryId: 'cat-utilities',
      amount: rupees(2400),
      billing: 'monthly',
      nextDueDate: addDays(startOfMonth(addMonths(todayISO, 1)), 9).slice(0, 10),
      accountId: 'acc-hdfc',
      variable: true,
      active: true,
      history: [],
    },
    {
      name: 'Car EMI — Creta',
      categoryId: 'cat-transport',
      amount: rupees(21500),
      billing: 'monthly',
      nextDueDate: addDays(startOfMonth(addMonths(todayISO, 1)), 14).slice(0, 10),
      accountId: 'acc-hdfc',
      variable: false,
      active: true,
      history: [],
    },
  ].map((r) => ({ id: newId(), ...r }))

  return {
    categories,
    accounts,
    transactions,
    budgets,
    goals,
    contributions,
    assets,
    liabilities,
    holdings,
    recurring,
  }
}
