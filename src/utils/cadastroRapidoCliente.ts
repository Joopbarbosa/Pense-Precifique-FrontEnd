import type { ClienteRequest } from '../types/cliente'

/** Estado inicial do cadastro rápido de cliente (Novo orçamento, botão "+"). */
export const CADASTRO_RAPIDO_VAZIO: ClienteRequest = { nome: '', ehCliente: true, ehFornecedor: false, tipoPessoa: 'FISICA' }

/**
 * PP-731 (PP-529) — só pede confirmação de descarte quando a pessoa digitou algo. Os valores do estado
 * inicial (ehCliente, ehFornecedor e tipoPessoa FISICA) não contam; trocar o tipo de pessoa conta.
 */
export function cadastroRapidoTemDados(form: ClienteRequest): boolean {
  return Object.entries(form).some(([chave, valor]) => {
    if (chave === 'ehCliente' || chave === 'ehFornecedor') return false
    if (chave === 'tipoPessoa') return valor !== CADASTRO_RAPIDO_VAZIO.tipoPessoa
    return typeof valor === 'string' && !!valor.trim()
  })
}

/** PP-732 (PP-529) — mensagem do nome obrigatório, mostrada junto ao campo Nome. */
export const MENSAGEM_NOME_OBRIGATORIO = 'O nome é obrigatório'

/**
 * Separa o erro da API por campo: `fieldErrors.nome` vai para o campo Nome; o resto continua no parágrafo
 * geral da modal. Sem `fieldErrors` do nome, devolve só a mensagem geral.
 */
export function distribuirErroCadastroRapido(fieldErrors: Record<string, string> | null | undefined, mensagemGeral: string): { nome?: string; geral: string } {
  const nome = fieldErrors?.nome
  if (!nome) return { geral: mensagemGeral }
  const outros = Object.entries(fieldErrors ?? {}).filter(([k]) => k !== 'nome').map(([, v]) => v)
  return { nome, geral: outros.join(' ') }
}
