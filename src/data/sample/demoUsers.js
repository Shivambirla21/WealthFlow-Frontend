const STORAGE_KEY = 'wf-dashboard-demo-users'

// Temporary demo profiles for test accounts until real profile data exists.
// Keyed by user id; remove this file and its usages when profiles ship.
const SEED_USERS = {
  7: { name: 'Demo User' },
}

function readMap() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (raw === null) {
      const seeded = { ...SEED_USERS }
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(seeded))
      return seeded
    }
    return JSON.parse(raw) || {}
  } catch {
    return { ...SEED_USERS }
  }
}

export function getDemoUser(userId) {
  if (userId === null || userId === undefined) return null
  return readMap()[userId] || null
}
