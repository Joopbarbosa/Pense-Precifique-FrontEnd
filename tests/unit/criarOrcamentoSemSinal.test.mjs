import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'

// PP-725 (PP-528) — RN-NOVA-37/CEN-NOVO-42: o formulário de criação só tem cliente, itens, prazo, desconto e
// validade; o sinal existe apenas no passo Pagamento da aprovação.

const fonte = readFileSync(new URL('../../src/pages/orcamentos/CriarOrcamentoPage.tsx', import.meta.url), 'utf8')

test('o formulário de criação não exibe a seção de sinal', () => {
  assert.doesNotMatch(fonte, /Cobrar entrada \(sinal\)/)
  assert.doesNotMatch(fonte, /Condições de pagamento/)
  assert.doesNotMatch(fonte, /PagamentoSection/)
  assert.doesNotMatch(fonte, /Sinal solicitado/)
})

test('o corpo enviado na criação/edição não carrega campos de sinal', () => {
  assert.doesNotMatch(fonte, /sinalAtivo|percentualSinal|valorSinal|sinalAte/)
})
