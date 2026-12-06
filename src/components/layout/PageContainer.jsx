/*
 * PageContainer — shared horizontal padding and max width for page
 * content (plan 5.1). Pages that need a wider/narrower measure can
 * pass className; defaults match the app's content column.
 */
export default function PageContainer({ children, className = '', as: Tag = 'div' }) {
  return (
    <Tag className={`page-container ${className}`.trim()}>
      {children}
      <style>{`
        .page-container {
          width: 100%;
          max-width: 1200px;
          margin: 0 auto;
          padding: 0 24px 48px;
        }

        @media (max-width: 768px) {
          .page-container {
            padding: 0 16px 40px;
          }
        }
      `}</style>
    </Tag>
  )
}
