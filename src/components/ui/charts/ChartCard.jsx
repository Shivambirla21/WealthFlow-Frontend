import { useState } from 'react'
import clsx from 'clsx'
import Card from '../Card.jsx'
import Tabs from '../Tabs.jsx'
import Skeleton from '../Skeleton.jsx'
import EmptyState from '../EmptyState.jsx'
import ErrorState from '../ErrorState.jsx'

/*
 * ChartCard — consistent chart container: title, description, range tabs
 * slot, loading / empty / error states, and an optional "view as table"
 * toggle that swaps the chart for tabular data.
 * Usage:
 *   <ChartCard title="Net Worth" description="Last 12 months"
 *     rangeTabs={[{id:'1M',label:'1M'},{id:'1Y',label:'1Y'}]}
 *     activeRange="1Y" onRangeChange={setRange}
 *     loading={isLoading} error={error} empty={!hasData}
 *     table={<table>...</table>}>
 *     <LineChart ... />
 *   </ChartCard>
 */
export default function ChartCard({
  title,
  description,
  rangeTabs,
  activeRange,
  onRangeChange,
  loading = false,
  error = null,
  empty = false,
  emptyTitle = 'No data yet',
  emptyDescription,
  table = null,
  tableLabel = 'View as table',
  children,
  className,
}) {
  const [showTable, setShowTable] = useState(false)
  const hasTable = table != null

  return (
    <Card className={clsx('flex flex-col gap-3 p-4', className)}>
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          {title && <h3 className="text-base font-semibold text-content">{title}</h3>}
          {description && <p className="text-xs text-content-muted">{description}</p>}
        </div>
        <div className="flex items-center gap-2">
          {rangeTabs?.length > 0 && (
            <Tabs tabs={rangeTabs} active={activeRange} onChange={onRangeChange} />
          )}
          {hasTable && (
            <button
              type="button"
              aria-pressed={showTable}
              onClick={() => setShowTable((v) => !v)}
              className="rounded-control border border-line bg-surface px-2.5 py-1 text-xs font-medium text-content-muted hover:bg-surface-hover hover:text-content"
            >
              {showTable ? 'View chart' : tableLabel}
            </button>
          )}
        </div>
      </div>

      <div className="min-h-40 flex-1">
        {loading ? (
          <div className="flex h-full flex-col gap-2">
            <Skeleton className="h-4 w-1/3" />
            <Skeleton className="h-full min-h-32 w-full" />
          </div>
        ) : error ? (
          <ErrorState message={typeof error === 'string' ? error : 'Failed to load chart'} />
        ) : empty ? (
          <EmptyState title={emptyTitle} description={emptyDescription} />
        ) : showTable && hasTable ? (
          <div className="overflow-x-auto">{table}</div>
        ) : (
          children
        )}
      </div>
    </Card>
  )
}
