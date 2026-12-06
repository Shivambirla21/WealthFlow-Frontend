import * as LucideIcons from 'lucide-react'

// Re-export all Lucide icons for direct import
// eslint-disable-next-line react-refresh/only-export-components -- barrel re-export of icon components
export * from 'lucide-react'

// Common icon component for easy access
export const Icon = ({ name, size = 20, className = '', ...props }) => {
  const IconComponent = LucideIcons[name]

  if (!IconComponent) {
    console.warn(`Icon "${name}" not found in lucide-react`)
    return null
  }

  return <IconComponent size={size} className={className} {...props} />
}

export default Icon
