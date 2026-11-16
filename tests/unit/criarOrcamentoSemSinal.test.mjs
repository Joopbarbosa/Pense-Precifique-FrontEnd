import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'

// PP-725 (PP-528) — RN-NOVA-37/CEN-NOVO-42: a criação não tem seção de sinal nem envia campos de sinal;
// o sinal é definido só no passo Pagamento da aprovação (RN-NOVA-37); a edição também não tem seção de sinal (decidido pelo Gestor, lote 3),
// mas reenvia o sinal já gravado para não zerá-lo no PUT.

const fonte = readFileSync(new URL('../../src/pages/orcamentos/CriarOrcamentoPage.tsx', import.meta.url), 'utf8')

test('a seção "Condições de pagamento" (sinal) não é renderizada nem na criação nem na edição', () => {
  assert.doesNotMatch(fonte, /<SectionCard[^>]*label="Condições de pagamento"/)
  assert.doesNotMatch(fonte, /<PagamentoSection/)
})

test('o corpo da criação não carrega campos de sinal (só a edição reenvia o já gravado)', () => {
  assert.match(fonte, /\.\.\.\(editando \? \{\s*sinalAtivo,\s*percentualSinal:[^}]*valorSinal:[^}]*sinalAte:[^}]*\} : \{\}\)/)
  assert.doesNotMatch(fonte, /\n      sinalAtivo,\n/)
})
