import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import { CADASTRO_RAPIDO_VAZIO, cadastroRapidoTemDados } from '../../src/utils/cadastroRapidoCliente.ts'

// PP-731 (PP-529) — modal vazia fecha sem pedir "Descartar o cadastro?".

test('formulário inicial (tipoPessoa FISICA) não tem dados', () => {
  assert.equal(cadastroRapidoTemDados(CADASTRO_RAPIDO_VAZIO), false)
})

test('espaços em branco não contam como dado', () => {
  assert.equal(cadastroRapidoTemDados({ ...CADASTRO_RAPIDO_VAZIO, nome: '   ', email: ' ' }), false)
})

test('nome, outro campo de texto ou trocar o tipo de pessoa contam como dado', () => {
  assert.equal(cadastroRapidoTemDados({ ...CADASTRO_RAPIDO_VAZIO, nome: 'Ana' }), true)
  assert.equal(cadastroRapidoTemDados({ ...CADASTRO_RAPIDO_VAZIO, observacoes: 'x' }), true)
  assert.equal(cadastroRapidoTemDados({ ...CADASTRO_RAPIDO_VAZIO, tipoPessoa: 'JURIDICA' }), true)
})

test('a modal usa o helper em vez de contar qualquer string', () => {
  const fonte = readFileSync(new URL('../../src/components/cliente/CadastroRapidoClienteModal.tsx', import.meta.url), 'utf8')
  assert.match(fonte, /cadastroRapidoTemDados\(form\)/)
})
