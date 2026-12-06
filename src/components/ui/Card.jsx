import clsx from 'clsx'

/*
 * Card — surface container for content blocks.
 * Usage: <Card className="p-5"><h3>Title</h3>...</Card>
 */
export default function Card({ className, children, ...rest }) {
  return (
    <div className={clsx('rounded-card border border-line bg-surface', className)} {...rest}>
      {children}
    </div>
  )
}
