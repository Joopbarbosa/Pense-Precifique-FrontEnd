import test from 'node:test'
import assert from 'node:assert/strict'
import { formatarMoeda2, formatarNumero2 } from '../../src/utils/formatacao.ts'
import { formatQuantidade } from '../../src/utils/quantidade.ts'

test('formatador comum arredonda e sempre exibe duas casas sem alterar entrada', () => {
  const original = 1.125
  assert.equal(formatarNumero2(original), '1,13')
  assert.equal(formatarNumero2(0.25), '0,25')
  assert.equal(formatarNumero2(1000), '1.000,00')
  assert.equal(formatarMoeda2(original), 'R$ 1,13')
  assert.equal(original, 1.125)
})

test('quantidades, inclusive antigas e não fracionáveis, mostram duas casas', () => {
  assert.equal(formatQuantidade(1.125, true, 'FRACAO'), '1,13')
  assert.equal(formatQuantidade(2, false), '2,00')
})

test('formatador mantém duas casas em números negativos e extremos', () => {
  assert.equal(formatarNumero2(-1.125), '-1,13')
  assert.equal(formatarNumero2(1e20), '100.000.000.000.000.000.000,00')
})

// PP-721 (PP-694): percentual sem zeros à direita ("3%", não "3,00%").
test('percentual mostra "3%" e mantém casas só quando existem', async () => {
  const { formatarPercentual } = await import('../../src/utils/formatacao.ts')
  assert.equal(formatarPercentual(3), '3%')
  assert.equal(formatarPercentual(2.5), '2,5%')
  assert.equal(formatarPercentual(1.125), '1,13%')
  assert.equal(formatarPercentual(0), '0%')
})
