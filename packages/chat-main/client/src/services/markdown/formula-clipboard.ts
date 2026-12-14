import { copyText } from '../../utils/clipboard.js'

/** The parser normally supplies a math node's bare source. Accept wrapped source too. */
export function clipboardLatex(value: string, display: boolean): string {
  const source = value.trim()
  const wrapped = /^(?:\$\$([\s\S]*)\$\$|\\\[([\s\S]*)\\\]|\\\(([\s\S]*)\\\)|\$(?!\$)([\s\S]*?)(?<!\\)\$)([.,;:!?，。；：！？]?)$/.exec(source)
  const body = wrapped ? (wrapped[1] ?? wrapped[2] ?? wrapped[3] ?? wrapped[4]!).replace(/^\r?\n|\r?\n$/g, '') + (wrapped[5] ?? '') : value
  return display ? `$$\n${body}\n$$` : `$${body}$`
}

export const copyLatex = (value: string, display: boolean): Promise<boolean> =>
  copyText(clipboardLatex(value, display))
