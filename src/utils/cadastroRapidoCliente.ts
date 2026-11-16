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
