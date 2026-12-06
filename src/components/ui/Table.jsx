import { useState } from 'react'
import clsx from 'clsx'

/*
 * Table — data table with sortable headers (click cycles asc/desc/none,
 * aria-sort on the active header).
 * Usage:
 *   <Table columns={[{ key:'name', label:'Name', sortable:true }, ...]}
 *     rows={[...]} />
 *   columns: { key, label, render?(row), sortable?, className? }
 */
export default function Table({ columns = [], rows = [], className, onRowClick }) {
  const [sort, setSort] = useState({ key: null, dir: 1 })

  const sortedRows = [...rows].sort((a, b) => {
    if (!sort.key) return 0
    const av = a[sort.key]
    const bv = b[sort.key]
    if (av == null && bv == null) return 0
    if (av == null) return 1
    if (bv == null) return -1
    return (av > bv ? 1 : av < bv ? -1 : 0) * sort.dir
  })

  const toggleSort = (key) => {
    setSort((current) =>
      current.key !== key
        ? { key, dir: 1 }
        : current.dir === 1
          ? { key, dir: -1 }
          : { key: null, dir: 1 },
    )
  }

  return (
    <div className={clsx('overflow-x-auto', className)}>
      <table className="w-full border-collapse text-sm">
        <thead>
          <tr className="border-b border-line text-left">
            {columns.map((col) => (
              <th
                key={col.key}
                scope="col"
                aria-sort={
                  sort.key === col.key ? (sort.dir === 1 ? 'ascending' : 'descending') : undefined
                }
                className={clsx('px-3 py-2 font-medium text-content-muted', col.className)}
              >
                {col.sortable ? (
                  <button
                    type="button"
                    className="inline-flex items-center gap-1 hover:text-content"
                    onClick={() => toggleSort(col.key)}
                  >
                    {col.label}
                    <span aria-hidden="true">
                      {sort.key === col.key ? (sort.dir === 1 ? '↑' : '↓') : '↕'}
                    </span>
                  </button>
                ) : (
                  col.label
                )}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {sortedRows.map((row, rowIndex) => (
            <tr
              key={row.id ?? rowIndex}
              className={clsx(
                'border-b border-line last:border-0',
                onRowClick && 'cursor-pointer hover:bg-surface-hover',
              )}
              onClick={onRowClick ? () => onRowClick(row) : undefined}
            >
              {columns.map((col) => (
                <td key={col.key} className="px-3 py-2.5 text-content">
                  {col.render ? col.render(row) : row[col.key]}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
