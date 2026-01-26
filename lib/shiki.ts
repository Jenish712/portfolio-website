import { codeToHtml } from 'shiki'

/**
 * Highlight code with Shiki (server-side only)
 * Supports dark mode theme with syntax highlighting
 *
 * @param code - Code string to highlight
 * @param lang - Language identifier (typescript, javascript, python, c, cpp, rust, bash, json, yaml, sql, etc.)
 * @returns HTML string with syntax highlighting
 */
export async function highlightCode(code: string, lang: string): Promise<string> {
  const html = await codeToHtml(code, {
    lang,
    theme: 'github-dark', // Good for dark mode default
  })
  return html
}
