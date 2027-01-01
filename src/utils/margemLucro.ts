/** PP-728 (PP-701) — faixa aceita para a margem de lucro de um item de catálogo (espelha a validação da API). */
export const MARGEM_LUCRO_MIN = 0
export const MARGEM_LUCRO_MAX = 999.99

export const MENSAGEM_FAIXA_MARGEM = 'A margem de lucro deve estar entre 0 e 999,99%.'

/** Devolve a mensagem da faixa quando a margem está fora de 0 a 999,99, ou null quando é válida. */
export function validarMargemLucro(valor: number): string | null {
  if (!Number.isFinite(valor) || valor < MARGEM_LUCRO_MIN || valor > MARGEM_LUCRO_MAX) return MENSAGEM_FAIXA_MARGEM
  return null
}
