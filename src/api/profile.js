const PROFILE_KEY = 'wf-dashboard-profile'

const DEFAULTS = {
  fullName: '',
  email: '',
  currency: 'INR',
  timezone: 'IST',
  financialYear: 'apr-mar',
  financialGoal: 'savings',
}

export async function fetchProfile() {
  try {
    const raw = window.localStorage.getItem(PROFILE_KEY)
    return raw ? { ...DEFAULTS, ...JSON.parse(raw) } : { ...DEFAULTS }
  } catch {
    return { ...DEFAULTS }
  }
}

export async function saveProfile(profile) {
  try {
    window.localStorage.setItem(PROFILE_KEY, JSON.stringify(profile))
  } catch {
    // storage unavailable; profile applies for this session only
  }
}
