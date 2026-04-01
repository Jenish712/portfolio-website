interface CodeBlockProps {
  title?: string
  html: string
}

/**
 * CodeBlock component for displaying syntax-highlighted code
 * Receives pre-highlighted HTML from Shiki (server-side)
 * Server Component - no client-side JavaScript needed
 */
export function CodeBlock({ title, html }: CodeBlockProps) {
  return (
    <div className="rounded-lg overflow-hidden bg-[#0d1117] border border-gray-800">
      {title && (
        <div className="px-4 py-2 bg-[#161b22] text-sm text-gray-400 font-mono border-b border-gray-800">
          {title}
        </div>
      )}
      <div
        className="p-4 overflow-x-auto text-sm"
        dangerouslySetInnerHTML={{ __html: html }}
      />
    </div>
  )
}
