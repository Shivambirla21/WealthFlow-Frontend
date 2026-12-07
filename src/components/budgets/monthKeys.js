import { addMonths } from '../../utils/date.js'
import { today } from '../../utils/clock.js'

export function currentMonthKey() {
  return today().slice(0, 7)
}

export function shiftMonthKey(key, delta) {
  return addMonths(`${key}-15`, delta).slice(0, 7)
}
