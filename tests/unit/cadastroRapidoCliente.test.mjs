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

// PP-732 (PP-529) — Nome obrigatório sem "(opcional)" e com a mensagem junto ao campo.
import { MENSAGEM_NOME_OBRIGATORIO, distribuirErroCadastroRapido } from '../../src/utils/cadastroRapidoCliente.ts'

test('erro do campo nome vai para o campo; o resto fica no geral', () => {
  assert.deepEqual(distribuirErroCadastroRapido({ nome: 'O nome é obrigatório' }, 'Erro de validação'), { nome: 'O nome é obrigatório', geral: '' })
  assert.deepEqual(distribuirErroCadastroRapido({ nome: 'x', whatsapp: 'Telefone inválido' }, 'Erro'), { nome: 'x', geral: 'Telefone inválido' })
  assert.deepEqual(distribuirErroCadastroRapido({ whatsapp: 'Telefone inválido' }, 'Telefone inválido'), { geral: 'Telefone inválido' })
  assert.deepEqual(distribuirErroCadastroRapido(undefined, 'Falhou'), { geral: 'Falhou' })
  assert.equal(MENSAGEM_NOME_OBRIGATORIO, 'O nome é obrigatório')
})

test('a modal não marca Nome como opcional e mostra o erro dele no campo', () => {
  const fonte = readFileSync(new URL('../../src/components/cliente/CadastroRapidoClienteModal.tsx', import.meta.url), 'utf8')
  assert.doesNotMatch(fonte, /campo\('Nome', 'nome'\)/)
  assert.match(fonte, /<Field label="Nome" required size="md" erro=\{nomeErro/)
})
