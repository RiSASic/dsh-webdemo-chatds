// @vitest-environment jsdom
import { describe, expect, it, vi } from 'vitest'
import { clipboardLatex, copyLatex } from '../src/services/markdown/formula-clipboard.js'

describe('LaTeX clipboard', () => {
  it('writes the complete display source to Clipboard API', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined)
    Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText } })
    const formula = String.raw`(x',y')=(F\lambda f_u,F\lambda f_v).`
    expect(await copyLatex(formula, true)).toBe(true)
    expect(writeText).toHaveBeenCalledWith('$$\n' + formula + '\n$$')
  })

  it('preserves multiline source and avoids doubled wrappers', () => {
    const matrix = String.raw`\begin{bmatrix}
\frac{1}{2} & \alpha_1 \\
\lambda & x^2
\end{bmatrix}`
    expect(clipboardLatex('$$\n' + matrix + '\n$$', true)).toBe('$$\n' + matrix + '\n$$')
    expect(clipboardLatex(String.raw`\(a_1\)`, false)).toBe('$a_1$')
    expect(clipboardLatex(String.raw`\[a^2\].`, true)).toBe('$$\na^2.\n$$')
  })
})
