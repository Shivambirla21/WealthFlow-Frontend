/*
 * EmptyState — placeholder for empty lists/sections.
 * Usage: <EmptyState icon={Icon} title="No transactions" description="Add your first one" action={<Button>Add</Button>} />
 */
export default function EmptyState({ icon: Icon, title, description, action }) {
  return (
    <div className="flex flex-col items-center justify-center gap-2 px-6 py-12 text-center">
      {Icon && <Icon size={36} className="text-content-faint" aria-hidden="true" />}
      <p className="text-base font-semibold text-content">{title}</p>
      {description && <p className="text-sm text-content-muted">{description}</p>}
      {action && <div className="mt-3">{action}</div>}
    </div>
  )
}
