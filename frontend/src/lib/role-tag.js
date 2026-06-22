const ROLE_RE = /\[ROLE:([^\]]+)\]/

/**
 * Strip [ROLE:xxx] tag from text.
 * @param {string} text
 * @returns {{ cleanText: string, role: string|null }}
 */
export function extractRoleTag(text) {
  const m = text.match(ROLE_RE)
  if (!m) return { cleanText: text, role: null }
  return {
    cleanText: text.replace(m[0], '').trim(),
    role: m[1],
  }
}
