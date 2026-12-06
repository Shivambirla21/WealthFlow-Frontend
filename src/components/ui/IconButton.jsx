export default function IconButton({
  icon: Icon,
  label,
  pressed,
  onClick,
  className = '',
  type = 'button',
  ...rest
}) {
  return (
    <button
      type={type}
      className={className}
      aria-label={label}
      aria-pressed={pressed}
      onClick={onClick}
      {...rest}
    >
      <Icon size={18} aria-hidden="true" />
    </button>
  )
}
