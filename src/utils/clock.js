let testNow = null

export function now() {
  return testNow ?? new Date()
}

export function today() {
  const d = now()
  const month = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${d.getFullYear()}-${month}-${day}`
}

export function setClockForTests(date) {
  testNow = date
}
