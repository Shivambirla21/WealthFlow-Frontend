import clsx from 'clsx'

/*
 * IconButton — icon-only button; `label` is required and becomes aria-label.
 * Usage: <IconButton icon={CloseIcon} label="Close" onClick={onClose} />
 * Pass `icon` as a component receiving { size } or plain children as fallback.
 */
export default function IconButton({
  icon: Icon,
  label,
  pressed,
  onClick,
  className,
  type = 'button',
  children,
  ...rest
}) {
  if (!label) console.warn('IconButton requires a `label` prop for accessibility')
  return (
    <button
      type={type}
      className={clsx(
        'inline-flex h-9 w-9 items-center justify-center rounded-control text-content-muted transition-colors hover:bg-surface-hover hover:text-content',
        className,
      )}
      aria-label={label}
      aria-pressed={pressed}
      onClick={onClick}
      {...rest}
    >
      {Icon ? <Icon size={18} aria-hidden="true" /> : children}
    </button>
  )
}
