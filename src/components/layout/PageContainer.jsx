/*
 * PageContainer — shared horizontal padding and max width for page
 * content (plan 5.1). Pages that need a wider/narrower measure can
 * pass className; defaults match the app's content column.
 */
export default function PageContainer({ children, className = '', as: Tag = 'div' }) {
  return <Tag className={`page-container ${className}`.trim()}>{children}</Tag>
}
