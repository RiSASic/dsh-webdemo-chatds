/** Reserve names within a draft, keeping the extension and any existing numbered files. */
export function reserveAttachmentName(reserved: Set<string>, name: string): string {
  const dot = name.lastIndexOf('.')
  const base = dot > 0 ? name.slice(0, dot) : name
  const extension = dot > 0 ? name.slice(dot) : ''
  let candidate = name
  for (let index = 1; reserved.has(candidate.normalize('NFC').toLowerCase()); index++) {
    candidate = `${base}${index}${extension}`
  }
  reserved.add(candidate.normalize('NFC').toLowerCase())
  return candidate
}
