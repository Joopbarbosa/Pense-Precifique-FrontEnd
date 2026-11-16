import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import { descricaoExclusaoOcorrencia } from '../../src/utils/financeiro.ts'

// PP-719 (PP-523) — concordância do diálogo e mensagem do campo (fieldErrors) no formulário de conta avulsa.

test('diálogo de exclusão concorda com o plural', () => {
  assert.equal(descricaoExclusaoOcorrencia(true), 'A ocorrência e as seguintes em aberto serão excluídas; as ocorrências pagas permanecem.')
  assert.equal(descricaoExclusaoOcorrencia(false), 'A ocorrência será excluída; as ocorrências pagas permanecem.')
})

test('a tela usa o texto do helper', () => {
  const fonte = readFileSync(new URL('../../src/pages/financeiro/FinanceiroPage.tsx', import.meta.url), 'utf8')
  assert.match(fonte, /descricaoExclusaoOcorrencia\(!!excluindo\?\.seguintes\)/)
  assert.doesNotMatch(fonte, /serão' : 'será'\} excluída/)
})

test('o formulário de conta avulsa mostra a mensagem do campo e não o "Erro de validação" genérico', () => {
  const fonte = readFileSync(new URL('../../src/pages/financeiro/NovaContaAvulsaPage.tsx', import.meta.url), 'utf8')
  assert.match(fonte, /extrairErroExplicado\(e, 'Não foi possível salvar a conta\.'\)\.mensagem/)
})
