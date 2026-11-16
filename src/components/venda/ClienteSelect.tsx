import { useState, useEffect, useRef } from 'react'
import { AlertCircle, ExternalLink, Phone, RotateCw, Search } from 'lucide-react'
import Spinner from '../ui/Spinner'
import { InativoBadge } from '../cliente/PapelTags'
import OpcaoInativa from '../shared/OpcaoInativa'
import { clienteService } from '../../services/clienteService'
import { useDebouncedValue } from '../../hooks/useDebouncedValue'
import type { ClienteResponse } from '../../types/cliente'
import { useAlturaListaBusca } from '../../hooks/useAlturaListaBusca'
import { limitarOpcoesBusca } from '../../constants/buscadores'
import CadastroRapidoClienteModal from '../cliente/CadastroRapidoClienteModal'

/**
 * Busca + seleção de cliente — usado por Orçamento e Caixa (#502, V0.12.0). Extraído de
 * `CriarOrcamentoPage.tsx` (função local `ClienteSelect`, OpenProject #243) sem mudança de
 * comportamento — mesma paridade "busca dispara ao focar, mesmo sem digitar" (ORC-030) e mesma
 * calibragem de altura via `[data-search-row]` do `ItemSearch`.
 *
 * V0.15.0: só cadastros ativos com papel Cliente (#539, RN-NOVA-3 — `?papel=CLIENTE`, ativo omitido =
 * só ativos) e estados de carregando/vazio/erro com "Tentar de novo" (#342, CEN-NOVO-5). Um cliente
 * já vinculado que ficou inativo continua exibido (e marcado), só não aparece para escolha nova.
 * #583 (RN-NOVA-40): a lista mostra os inativos do papel depois dos ativos, riscados, sem poder escolher.
 */
export default function ClienteSelect({ cliente, onSelect, onClear }: {
  cliente: ClienteResponse | null
  onSelect: (c: ClienteResponse) => void
  onClear: () => void
}) {
  const [q, setQ] = useState('')
  const [open, setOpen] = useState(false)
  const [results, setResults] = useState<ClienteResponse[]>([])
  const [estado, setEstado] = useState<'carregando' | 'pronto' | 'erro'>('carregando')
  const [tentativa, setTentativa] = useState(0)
  const wrapRef = useRef<HTMLDivElement>(null)
  const panelRef = useRef<HTMLDivElement>(null)
  const versaoLinhas = open ? results.map(cliente => cliente.id).join(',') : ''
  const maxHeight = useAlturaListaBusca(panelRef, versaoLinhas)

  useEffect(() => {
    const h = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', h)
    return () => document.removeEventListener('mousedown', h)
  }, [])

  const debouncedQ = useDebouncedValue(q, 300)
  useEffect(() => {
    // #357 (correção) — guard contra fetch prematuro: ver nota completa em NovaProducaoPage.tsx.
    if (!open || debouncedQ !== q) return
    let cancelado = false
    setEstado('carregando')
    clienteService.listar(0, 20, debouncedQ.trim() || undefined, { papel: 'CLIENTE', incluirInativos: true })
      .then(data => { if (!cancelado) { setResults(limitarOpcoesBusca(data.content)); setEstado('pronto') } })
      .catch(err => {
        console.error('Erro ao buscar clientes:', err)
        if (!cancelado) { setResults([]); setEstado('erro') }
      })
    return () => { cancelado = true }
  }, [debouncedQ, open, q, tentativa])

  if (cliente) {
    return (
      <div className="px-5 pb-5 pt-3.5">
        <div className="flex items-center gap-3.5 rounded-xl border border-teal/20 bg-teal/[0.07] px-4 py-3.5">
          <span className="grid h-[46px] w-[46px] shrink-0 place-items-center rounded-full bg-teal/15 text-lg font-bold text-teal">
            {cliente.nome.charAt(0)}
          </span>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2 text-[15.5px] font-semibold text-dark">
              {cliente.nome}
              {cliente.ativa === false && <InativoBadge />}
            </div>
            <div className="mt-0.5 flex items-center gap-1.5 text-[13.5px] text-body">
              <Phone size={16} className="text-teal" /> {cliente.whatsapp || 'Sem telefone'}
            </div>
          </div>
          <button onClick={onClear} className="shrink-0 cursor-pointer border-none bg-transparent px-2 py-1.5 text-[13px] font-semibold text-teal">
            Trocar
          </button>
          <button type="button" aria-label="Abrir detalhe do cliente em nova aba" title="Abrir detalhe do cliente" onClick={() => window.open(`/clientes/${cliente.id}`, '_blank', 'noopener,noreferrer')}
            className="grid h-9 w-9 shrink-0 place-items-center rounded-lg border border-line bg-white text-teal"><ExternalLink size={16} /></button>
          <CadastroRapidoClienteModal onCriado={onSelect} />
        </div>
      </div>
    )
  }

  return (
    <div className="px-5 pb-5 pt-3.5">
      <div ref={wrapRef} className="relative">
        <span className="pointer-events-none absolute left-3.5 top-1/2 flex -translate-y-1/2 text-muted">
          <Search size={18} />
        </span>
        <input
          value={q}
          onChange={e => { setQ(e.target.value); setOpen(true) }}
          onFocus={() => setOpen(true)}
          placeholder="Selecionar cliente..."
          className="h-12 w-full rounded-input border-[1.5px] border-line bg-white py-0 pl-[42px] pr-24 font-[inherit] text-[14.5px] text-dark outline-hidden transition-[border-color,box-shadow] duration-150 focus:border-teal focus:ring-4 focus:ring-teal/12"
        />
        <button type="button" aria-label="Abrir detalhe do cliente em nova aba" title="Selecione um cliente para abrir o detalhe" disabled
          className="absolute right-[58px] top-1/2 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-lg border border-line bg-white text-muted opacity-50 disabled:cursor-not-allowed"><ExternalLink size={16} /></button>
        <CadastroRapidoClienteModal onCriado={onSelect} triggerClassName="absolute right-2 top-1.5 inline-grid h-9 w-10 place-items-center rounded-input border border-line bg-white text-teal hover:bg-teal/5" />
        {open && estado === 'carregando' && results.length === 0 && (
          <div role="status" className="absolute inset-x-0 top-[54px] z-30 flex items-center gap-2.5 rounded-xl border border-line bg-white px-4 py-3.5 text-sm text-muted shadow-[0_12px_30px_-8px_rgba(0,0,0,0.18)]">
            <Spinner size={16} trackColor="#EFEDE8" /> Buscando clientes…
          </div>
        )}
        {open && estado === 'pronto' && results.length === 0 && (
          <div role="status" className="absolute inset-x-0 top-[54px] z-30 rounded-xl border border-line bg-white px-4 py-3.5 text-sm text-muted shadow-[0_12px_30px_-8px_rgba(0,0,0,0.18)]">
            Nenhum cliente encontrado
          </div>
        )}
        {open && estado === 'erro' && (
          <div role="alert" className="absolute inset-x-0 top-[54px] z-30 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#F2D8CF] bg-danger-bg px-4 py-3 text-[13.5px] text-danger-deep shadow-[0_12px_30px_-8px_rgba(0,0,0,0.18)]">
            <span className="flex items-center gap-2"><AlertCircle size={16} /> Não foi possível carregar os clientes.</span>
            <button type="button" onClick={() => setTentativa(t => t + 1)}
              className="inline-flex items-center gap-1.5 border-none bg-transparent font-[inherit] text-[13px] font-semibold text-teal">
              <RotateCw size={14} /> Tentar de novo
            </button>
          </div>
        )}
        {open && results.length > 0 && estado !== 'erro' && (
          <div
            ref={panelRef}
            style={maxHeight != null ? { maxHeight } : undefined}
            className="absolute inset-x-0 top-[54px] z-30 animate-pop overflow-y-auto rounded-xl border border-line bg-white p-1.5 shadow-[0_12px_30px_-8px_rgba(0,0,0,0.18)]"
          >
            {results.map(c => !c.ativa ? (
              <OpcaoInativa key={c.id}>
                <div className="text-[14.5px] font-semibold">{c.nome}</div>
                <div className="text-[12.5px]">{c.whatsapp || 'Sem telefone'}</div>
              </OpcaoInativa>
            ) : (
              <button
                key={c.id}
                data-search-row
                onClick={() => { onSelect(c); setOpen(false); setQ('') }}
                className="flex w-full items-center gap-3 rounded-lg border-none bg-transparent px-3 py-2.5 text-left font-[inherit] transition-colors duration-100 hover:bg-cream"
              >
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-teal/12 font-bold text-teal">
                  {c.nome.charAt(0)}
                </span>
                <div>
                  <div className="text-[14.5px] font-semibold text-dark">{c.nome}</div>
                  <div className="text-[12.5px] text-muted">{c.whatsapp || 'Sem telefone'}</div>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
