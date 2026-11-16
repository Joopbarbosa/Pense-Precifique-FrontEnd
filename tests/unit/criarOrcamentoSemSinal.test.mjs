import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'

// PP-725 (PP-528) — RN-NOVA-37/CEN-NOVO-42: a criação não tem seção de sinal nem envia campos de sinal;
// o sinal novo é escolhido só no passo Pagamento da aprovação (a edição de orçamento existente continua igual).

const fonte = readFileSync(new URL('../../src/pages/orcamentos/CriarOrcamentoPage.tsx', import.meta.url), 'utf8')

test('a seção "Condições de pagamento" (sinal) só é renderizada na edição', () => {
  assert.match(fonte, /\{editando && \(\s*<SectionCard step="4" label="Condições de pagamento"/)
})

test('o corpo da criação não carrega campos de sinal (só a edição os envia)', () => {
  assert.match(fonte, /\.\.\.\(editando \? \{\s*sinalAtivo,\s*percentualSinal:[^}]*valorSinal:[^}]*sinalAte:[^}]*\} : \{\}\)/)
  assert.doesNotMatch(fonte, /\n      sinalAtivo,\n/)
})
