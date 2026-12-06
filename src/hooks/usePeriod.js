import { useCallback, useMemo } from 'react'
import { useSearchParams } from 'react-router-dom'
import { today as todayISO } from '../utils/clock.js'
import { isPeriodKey, resolvePeriod } from '../domain/periods.js'

/*
 * usePeriod — global period selection stored in the URL (plan 5.4):
 *   ?period=month            preset key
 *   ?period=custom&from=…&to=… custom range
 * `asOf` defaults to today() from the clock; pages may inject their own.
 */
export function usePeriod(asOf) {
  const [searchParams, setSearchParams] = useSearchParams()
  const today = asOf ?? todayISO()

  const key = searchParams.get('period')
  const from = searchParams.get('from') ?? undefined
  const to = searchParams.get('to') ?? undefined
  const resolved = useMemo(
    () =>
      resolvePeriod(isPeriodKey(key) ? key : 'month', today, { from, to }) ??
      resolvePeriod('month', today),
    [key, today, from, to],
  )

  const setPeriod = useCallback(
    (nextKey, nextCustom) => {
      setSearchParams(
        (prev) => {
          const params = new URLSearchParams(prev)
          params.set('period', nextKey)
          if (nextKey === 'custom') {
            if (nextCustom?.from) params.set('from', nextCustom.from)
            if (nextCustom?.to) params.set('to', nextCustom.to)
          } else {
            params.delete('from')
            params.delete('to')
          }
          return params
        },
        { replace: true },
      )
    },
    [setSearchParams],
  )

  return { period: resolved, setPeriod }
}
