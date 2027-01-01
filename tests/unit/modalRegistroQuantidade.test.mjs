import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'

// PP-721 (PP-694): a quantidade da linha já chega formatada (texto); converter com Number() gerava "NaN".
const fonte = readFileSync(new URL('../../src/components/cliente/ModalRegistro.tsx', import.meta.url), 'utf8')

test('coluna Qtd. do ModalRegistro não converte texto formatado em número', () => {
  assert.doesNotMatch(fonte, /Number\(l\.quantidade\)/)
  assert.match(fonte, /\{l\.quantidade\}/)
})

test('taxa da maquininha usa formatador de percentual sem zeros à direita', () => {
  assert.match(fonte, /formatarPercentual\(p\.taxaPercentualAplicada\)/)
})
