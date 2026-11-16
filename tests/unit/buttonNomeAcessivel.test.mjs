import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'

// PP-722 (PP-524): Button precisa encaminhar aria-label ao <button>, senão botões só com ícone ficam sem nome acessível.
const fonte = readFileSync(new URL('../../src/components/ui/Button.tsx', import.meta.url), 'utf8')

test('Button declara e encaminha aria-label ao elemento button', () => {
  assert.match(fonte, /'aria-label'\?: string/)
  assert.match(fonte, /'aria-label': ariaLabel/)
  assert.match(fonte, /aria-label=\{ariaLabel\}/)
})
