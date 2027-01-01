import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import { MENSAGEM_FAIXA_MARGEM, validarMargemLucro } from '../../src/utils/margemLucro.ts'

// PP-728 (PP-701) — margem fora da faixa mostra a faixa aceita, não "Erro de validação".

test('margens dentro de 0 a 999,99 são aceitas', () => {
  for (const v of [0, 50, 999, 999.99]) assert.equal(validarMargemLucro(v), null)
})

test('margens fora da faixa devolvem a mensagem com a faixa', () => {
  for (const v of [1000, 999.995, -1, NaN]) assert.equal(validarMargemLucro(v), MENSAGEM_FAIXA_MARGEM)
  assert.match(MENSAGEM_FAIXA_MARGEM, /0 e 999,99/)
})

test('a tela de item de catálogo valida a margem antes de salvar/calcular e usa a mensagem dos campos da API', () => {
  const fonte = readFileSync(new URL('../../src/pages/catalogos/NovoItemCatalogoPage.tsx', import.meta.url), 'utf8')
  assert.match(fonte, /validarMargemLucro\(num\(margem\)\)/)
  assert.match(fonte, /extrairErroExplicado\(err, 'Erro ao salvar item do catálogo\.'\)\.mensagem/)
})
