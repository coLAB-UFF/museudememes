// Lista de e-mails autorizados: _data/admins.yml guarda só hashes SHA-256 (o repositório é público).
export const ADMINS_PATH = '_data/admins.yml'

export interface AdminEntry { hash: string; label: string }

const ENTRY = /^(\s*)-\s*([0-9a-f]{64})\s*(?:#\s*(.*))?$/i

export function parseAdmins(text: string): AdminEntry[] {
  return text.split('\n').flatMap((l) => {
    const m = l.replace(/\r$/, '').match(ENTRY)
    return m ? [{ hash: m[2].toLowerCase(), label: (m[3] ?? '').trim() }] : []
  })
}

export function cleanLabel(raw: string): string {
  return raw.replace(/[\r\n#]+/g, ' ').trim().slice(0, 40)
}

export function addAdmin(text: string, hash: string, label: string): string {
  if (parseAdmins(text).some((e) => e.hash === hash)) throw new Error('Este e-mail já tem acesso.')
  const lines = text.replace(/\r\n/g, '\n').split('\n')
  const lastIdx = lines.map((l) => ENTRY.test(l)).lastIndexOf(true)
  const indent = lastIdx >= 0 ? (lines[lastIdx].match(ENTRY)![1] ?? '') : '  '
  const row = `${indent}- ${hash}${label ? `  # ${label}` : ''}`
  if (lastIdx >= 0) lines.splice(lastIdx + 1, 0, row)
  else {
    const keyIdx = lines.findIndex((l) => /^emails_sha256:/.test(l))
    if (keyIdx < 0) throw new Error('Formato inesperado em _data/admins.yml.')
    lines[keyIdx] = 'emails_sha256:'
    lines.splice(keyIdx + 1, 0, row)
  }
  return lines.join('\n').replace(/\n*$/, '\n')
}

export function removeAdmin(text: string, hash: string): string {
  const lines = text.replace(/\r\n/g, '\n').split('\n').filter((l) => l.match(ENTRY)?.[2].toLowerCase() !== hash)
  if (!lines.some((l) => ENTRY.test(l))) {
    const keyIdx = lines.findIndex((l) => /^emails_sha256:/.test(l))
    if (keyIdx >= 0) lines[keyIdx] = 'emails_sha256: []'
  }
  return lines.join('\n').replace(/\n*$/, '\n')
}
