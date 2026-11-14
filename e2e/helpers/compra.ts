import { APIRequestContext } from '@playwright/test'
import { API_URL } from './auth'

/**
 * V0.15.0 (#541) — `POST /lotes-compra` foi removido; entrada de estoque real agora é uma compra
 * confirmada (`POST /compras/confirmar`, tudo ou nada). Custo pela média ponderada, igual ao lote antigo.
 */
export async function registrarCompraConfirmada(
  request: APIRequestContext,
  token: string,
  itens: { insumoId: string; quantidade: number; precoTotal: number }[],
) {
  const hoje = new Date()
  const dataCompra = `${hoje.getFullYear()}-${String(hoje.getMonth() + 1).padStart(2, '0')}-${String(hoje.getDate()).padStart(2, '0')}`
  const res = await request.post(`${API_URL}/compras/confirmar`, {
    headers: { Authorization: `Bearer ${token}` },
    data: { dataCompra, multiplosFornecedores: false, pago: false, vencimento: dataCompra, itens },
  })
  if (!res.ok()) throw new Error(`Falha ao registrar compra de teste: ${res.status()} ${await res.text()}`)
  return res.json()
}

/** V0.18.0 — compra pendente de recebimento (entrega imediata Não, com previsão), pelo mesmo endpoint da confirmação. */
export async function registrarCompraPendente(
  request: APIRequestContext,
  token: string,
  itens: { insumoId: string; quantidade: number; precoTotal: number }[],
  previsaoEntrega: string,
  dataCompra: string,
) {
  const res = await request.post(`${API_URL}/compras/confirmar`, {
    headers: { Authorization: `Bearer ${token}` },
    data: { dataCompra, multiplosFornecedores: false, pago: false, vencimento: previsaoEntrega, itens, entregaImediata: false, previsaoEntrega },
  })
  if (!res.ok()) throw new Error(`Falha ao registrar compra pendente de teste: ${res.status()} ${await res.text()}`)
  return (await res.json()).compra as { id: string; numero: number; identificador: string }
}
