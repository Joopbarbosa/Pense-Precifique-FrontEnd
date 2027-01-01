import React, { useState, useEffect, useRef } from 'react'
import OpcaoInativa from '../../components/shared/OpcaoInativa'
import { useNavigate, useSearchParams } from 'react-router-dom'
import clsx from 'clsx'
import AppLayout from '../../components/layout/AppLayout'
import { Button, Stepper, TextArea } from '../../components/ui'
import ConfirmacaoModal from '../../components/shared/ConfirmacaoModal'
import Toast from '../../components/shared/Toast'
import { Search, Box, Trash2, Calendar, StickyNote, Plus, AlertTriangle } from 'lucide-react'
import { EstoqueTags, MultiploRendimentoAviso } from '../../components/ui/Badge'
import { produtoService } from '../../services/produtoService'
import { producaoService } from '../../services/producaoService'
import type { ProdutoResponse } from '../../types/produto'
import type { AlertaInsumo } from '../../types/producao'
import { useToast } from '../../hooks/useToast'
import { useDebouncedValue } from '../../hooks/useDebouncedValue'
import { useAlturaListaBusca } from '../../hooks/useAlturaListaBusca'
import { limitarOpcoesBusca } from '../../constants/buscadores'
import { extractApiError } from '../../utils/apiError'
import { dataLocalIso } from '../../utils/data'

interface ProdutoSelecionado {
  produtoId: string
  nome: string
  identificador?: string
  quantidade: number
  // PDC-027 (reversão de PDC-005, #214) — presente quando algum insumo da ficha técnica não é
  // fracionável: quantidade deve ser múltiplo deste valor (rendimento do produto), validado pelo backend.
  multiploRendimento?: number
  algumInsumoNaoFracionavel: boolean
  permitirEstoqueNegativo: boolean
  estoqueAtual: number
}

function QuoteCard({ step, label, hint, children }: {
  step: string
  label: string
  hint: string
  children: React.ReactNode
}) {
  return (
    <div className="rounded-card border border-[#F0EEE9] bg-white shadow-[0_2px_8px_rgba(0,0,0,0.05)]">
      <div className="flex items-start gap-3 border-b border-line px-5 py-4">
        <span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-teal/12 text-[13.5px] font-bold text-teal">{step}</span>
        <div>
          <div className="text-[15.5px] font-bold text-dark">{label}</div>
          <div className="mt-0.5 text-[12.5px] text-muted">{hint}</div>
        </div>
      </div>
      {children}
    </div>
  )
}

function ProdutoSearch({ onSelect }: { onSelect: (produto: ProdutoResponse) => void }) {
  const [q, setQ] = useState('')
  const [open, setOpen] = useState(false)
  const [results, setResults] = useState<ProdutoResponse[]>([])
  const [loading, setLoading] = useState(false)
  const wrapRef = useRef<HTMLDivElement>(null)
  const panelRef = useRef<HTMLDivElement>(null)
  const versaoLinhas = open ? results.map(produto => produto.id).join(',') : ''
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
    // #357 (correção) — guard contra fetch prematuro: reabrir o painel (open muda) dispara este
    // efeito imediatamente, mesmo que debouncedQ ainda não tenha alcançado o q atual (assentamento
    // do debounce é assíncrono, dessincronizado de `open`) — sem o guard, um fetch com query velha
    // corre contra o fetch correto e pode sobrescrevê-lo por último.
    if (!open || debouncedQ !== q) return
    setLoading(true)
    // #616 (RN-NOVA-40) — inativos depois dos ativos, riscados, sem poder escolher.
    produtoService.listar(0, 10, 'PRODUTO', debouncedQ.trim() || undefined, undefined, undefined, true)
      .then(data => setResults(limitarOpcoesBusca(data.content)))
      .catch(() => setResults([]))
      .finally(() => setLoading(false))
  }, [debouncedQ, open, q])

  return (
    <div ref={wrapRef} className="relative">
      <span className="pointer-events-none absolute left-3.5 top-1/2 flex -translate-y-1/2 text-muted">
        <Search size={18} />
      </span>
      <input
        value={q}
        onChange={e => { setQ(e.target.value); setOpen(true) }}
        onFocus={() => setOpen(true)}
        placeholder="Buscar produto..."
        className="h-12 w-full rounded-input border-[1.5px] border-line bg-white py-0 pl-[42px] pr-4 font-[inherit] text-[14.5px] text-dark outline-hidden transition-[border-color,box-shadow] duration-150 focus:border-teal focus:ring-4 focus:ring-teal/12"
      />
      {open && (
        <div ref={panelRef} data-testid="busca-produtos-producao" style={maxHeight != null ? { maxHeight } : undefined}
          className="absolute inset-x-0 top-[54px] z-30 min-h-[60px] animate-pop overflow-y-auto rounded-xl border border-line bg-white p-1.5 shadow-[0_12px_30px_-8px_rgba(0,0,0,0.18)]">
          {loading ? (
            <div className="p-5 text-center text-sm text-muted">Buscando...</div>
          ) : results.length === 0 ? (
            <div className="p-5 text-center text-sm text-muted">Nenhum produto encontrado.</div>
          ) : results.map(p => p.ativo === false ? (
            <OpcaoInativa key={p.id}>
              <div className="truncate text-[14.5px] font-semibold">{p.nome}</div>
              <div className="text-[12.5px]">{p.identificador}</div>
            </OpcaoInativa>
          ) : (
            <button
              key={p.id}
              data-search-row
              onClick={() => { onSelect(p); setOpen(false); setQ('') }}
              className="flex w-full items-center gap-3 rounded-lg border-none bg-transparent px-3 py-2.5 text-left font-[inherit] transition-colors duration-100 hover:bg-cream"
            >
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-teal/10 text-teal">
                <Box size={16} />
              </span>
              <div className="min-w-0 flex-1">
                <div className="overflow-hidden text-ellipsis whitespace-nowrap text-[14.5px] font-semibold text-dark">{p.nome}</div>
                <div className="text-[12.5px] text-muted">{p.identificador}</div>
                <EstoqueTags
                  className="mt-1"
                  fracionavel={!p.algumInsumoNaoFracionavel}
                  permitirEstoqueNegativo={p.permitirEstoqueNegativo}
                  estoqueAtual={p.estoqueAtual}
                  variant="busca"
                />
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

function ProdutoRow({ item, onQuantidade, onRemove }: {
  item: ProdutoSelecionado
  onQuantidade: (produtoId: string, quantidade: number) => void
  onRemove: (produtoId: string) => void
}) {
  const passo = item.multiploRendimento ?? 1

  return (
    <div className="flex items-center gap-4 border-t border-line px-5 py-4">
      <div className="min-w-[160px] flex-1">
        <div className="text-[15px] font-semibold text-dark">{item.nome}</div>
        {item.identificador && <div className="mt-0.5 text-[12.5px] text-muted">{item.identificador}</div>}
        <EstoqueTags
          className="mt-1"
          fracionavel={!item.algumInsumoNaoFracionavel}
          permitirEstoqueNegativo={item.permitirEstoqueNegativo}
          estoqueAtual={item.estoqueAtual}
          variant="busca"
        />
        {item.multiploRendimento != null && <MultiploRendimentoAviso rendimento={item.multiploRendimento} />}
      </div>
      <Stepper
        value={item.quantidade}
        onChange={v => onQuantidade(item.produtoId, v)}
        min={passo}
        step={passo}
      />
      <button
        onClick={() => onRemove(item.produtoId)}
        className="grid h-[38px] w-[38px] shrink-0 place-items-center rounded-[9px] border border-transparent bg-transparent text-faint transition-colors duration-100 hover:bg-[#FCF1ED] hover:text-danger"
      >
        <Trash2 size={16} />
      </button>
    </div>
  )
}

function AlertasInsumos({ alertas }: { alertas: AlertaInsumo[] }) {
  const relevantes = alertas.filter(a => a.situacao !== 'SUFICIENTE')
  if (relevantes.length === 0) return null

  return (
    <div className="flex flex-col gap-2">
      {relevantes.map((a, i) => {
        const bloqueio = a.situacao === 'BLOQUEIO_FUTURO'
        return (
          <div
            key={i}
            className={clsx(
              'flex items-start gap-2.5 rounded-input border px-3.5 py-3 text-[13.5px]',
              bloqueio ? 'border-danger/40 bg-danger-bg text-danger' : 'border-orange/30 bg-orange/8 text-warning-alt'
            )}
          >
            <AlertTriangle size={16} className="mt-0.5 shrink-0" />
            <span>
              <strong>{a.nomeInsumo}:</strong> necessário {a.quantidadeNecessaria}, disponível {a.estoqueAtual}
              {bloqueio && ' (bloqueará ao iniciar)'}
            </span>
          </div>
        )
      })}
    </div>
  )
}

export default function NovaProducaoPage() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const produtoIdParam = searchParams.get('produtoId')
  const quantidadeParam = searchParams.get('quantidade')
  const { toast, setToast } = useToast()
  const [dataInicio, setDataInicio] = useState(() => dataLocalIso())
  const [dataTerminoPrevista, setDataTerminoPrevista] = useState('')
  const [observacoes, setObservacoes] = useState('')
  const [produtos, setProdutos] = useState<ProdutoSelecionado[]>([])
  const [loading, setLoading] = useState(false)
  const [alertas, setAlertas] = useState<AlertaInsumo[] | null>(null)
  const [producaoIdCriada, setProducaoIdCriada] = useState<string | null>(null)
  const [alertasAtuais, setAlertasAtuais] = useState<AlertaInsumo[]>([])
  const [avisoPendente, setAvisoPendente] = useState<{ candidato: ProdutoSelecionado[]; alertas: AlertaInsumo[] } | null>(null)
  const [verificandoAlertas, setVerificandoAlertas] = useState(false)
  const ultimoConfirmadoRef = useRef<ProdutoSelecionado[]>([])
  const debounceQuantidadeRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  // #357 (achado durante a implementação) — handleSelectProduto/handleQuantidade liam `produtos`
  // (state) como base do próximo candidato, mas `avaliarAlertas` é assíncrono (round-trip de
  // simularAlertas) e só confirma via setProdutos depois de resolver. Selecionar o mesmo produto
  // várias vezes em sequência rápida (mais rápido que o round-trip) fazia 2+ chamadas lerem a
  // MESMA base desatualizada, perdendo incremento(s) — corrida pré-existente, exposta pela
  // mudança de timing de #357 num teste E2E que seleciona o mesmo produto 4x seguidas
  // (criar-producao.spec.ts #155). Ref espelha o candidato mais recente OTIMISTICAMENTE (antes do
  // await), pra próxima chamada rápida sempre encadear a partir do estado real, não de uma
  // closure velha.
  const produtosBaseRef = useRef<ProdutoSelecionado[]>(produtos)
  useEffect(() => { produtosBaseRef.current = produtos }, [produtos])
  // Números de sequência: mesmo com a base sempre correta (ref acima), 2 chamadas concorrentes
  // podem resolver FORA de ordem (a mais antiga responde por último) — sem isto, a resposta velha
  // sobrescreve a nova via setProdutos. Só a chamada mais recente pode de fato aplicar o resultado.
  const avaliarAlertasSeqRef = useRef(0)

  useEffect(() => () => {
    if (debounceQuantidadeRef.current) clearTimeout(debounceQuantidadeRef.current)
  }, [])

  const avaliarAlertas = async (candidato: ProdutoSelecionado[]) => {
    const seq = ++avaliarAlertasSeqRef.current
    setVerificandoAlertas(true)
    try {
      const alertasSimulados = await producaoService.simularAlertas(
        candidato.map(p => ({ produtoId: p.produtoId, quantidade: p.quantidade }))
      )
      if (seq !== avaliarAlertasSeqRef.current) return // resposta obsoleta — uma chamada mais nova já está em voo

      const bloqueios = alertasSimulados.filter(a => a.situacao === 'BLOQUEIO_FUTURO')
      if (bloqueios.length > 0) {
        setToast(`Insumo insuficiente: ${bloqueios.map(b => b.nomeInsumo).join(', ')}`)
        // produtosBaseRef precisa ser revertido EXPLICITAMENTE aqui — handleSelectProduto/
        // handleQuantidade já escreveram nele otimisticamente antes deste await; se
        // ultimoConfirmadoRef.current for === ao produtos atual (nada mudou de fato), o
        // setProdutos abaixo não dispara o efeito de sincronização (bailout de referência do
        // React), deixando o ref "vazado" com o candidato rejeitado pra sempre.
        produtosBaseRef.current = ultimoConfirmadoRef.current
        setProdutos(ultimoConfirmadoRef.current)
        return
      }

      const avisos = alertasSimulados.filter(a => a.situacao === 'AVISO')
      if (avisos.length > 0) {
        setAvisoPendente({ candidato, alertas: avisos })
        return
      }

      setProdutos(candidato)
      ultimoConfirmadoRef.current = candidato
      setAlertasAtuais(avisos)
    } catch (err: any) {
      if (seq !== avaliarAlertasSeqRef.current) return
      setToast(extractApiError(err, 'Erro ao verificar disponibilidade de insumos.'))
      produtosBaseRef.current = ultimoConfirmadoRef.current
      setProdutos(ultimoConfirmadoRef.current)
    } finally {
      if (seq === avaliarAlertasSeqRef.current) setVerificandoAlertas(false)
    }
  }

  // RN-NOVA-5 (#194) — pré-preenchimento vindo do botão "Criar produção" no Detalhe do Orçamento
  // (item sem estoque suficiente). Mesmo padrão de query params de NovoItemCatalogoPage.
  useEffect(() => {
    if (!produtoIdParam) return
    produtoService.buscarPorId(produtoIdParam)
      .then(produto => {
        // PDC-027 — insumo não-fracionável: quantidade nasce em 1× o rendimento (múltiplo mínimo),
        // mas segue editável; ignora ?quantidade= da query nesse caso.
        const multiplo = produto.algumInsumoNaoFracionavel ? (produto.rendimento ?? 1) : undefined
        const quantidade = multiplo ?? Math.max(1, parseInt(quantidadeParam || '1', 10) || 1)
        avaliarAlertas([{
          produtoId: produto.id, nome: produto.nome, identificador: produto.identificador,
          quantidade, multiploRendimento: multiplo,
          algumInsumoNaoFracionavel: produto.algumInsumoNaoFracionavel ?? false,
          permitirEstoqueNegativo: produto.permitirEstoqueNegativo,
          estoqueAtual: produto.estoqueAtual,
        }])
      })
      .catch(() => setToast('Não foi possível pré-carregar o produto informado.'))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [produtoIdParam, quantidadeParam])

  const handleSelectProduto = async (produto: ProdutoResponse) => {
    const base = produtosBaseRef.current
    const existente = base.find(p => p.produtoId === produto.id)
    const multiplo = produto.algumInsumoNaoFracionavel ? (produto.rendimento ?? 1) : undefined

    const quantidade = existente
      ? existente.quantidade + (multiplo ?? 1)
      : (multiplo ?? 1)

    const candidato = existente
      ? base.map(p => p.produtoId === produto.id ? { ...p, quantidade, multiploRendimento: multiplo } : p)
      : [...base, {
          produtoId: produto.id, nome: produto.nome, identificador: produto.identificador, quantidade, multiploRendimento: multiplo,
          algumInsumoNaoFracionavel: produto.algumInsumoNaoFracionavel ?? false,
          permitirEstoqueNegativo: produto.permitirEstoqueNegativo,
          estoqueAtual: produto.estoqueAtual,
        }]

    produtosBaseRef.current = candidato
    await avaliarAlertas(candidato)
  }

  const handleQuantidade = (produtoId: string, quantidade: number) => {
    const candidato = produtosBaseRef.current.map(p => p.produtoId === produtoId ? { ...p, quantidade } : p)
    produtosBaseRef.current = candidato
    setProdutos(candidato)

    if (debounceQuantidadeRef.current) clearTimeout(debounceQuantidadeRef.current)
    // lê produtosBaseRef.current DENTRO do timeout (no disparo, não no agendamento) — se uma
    // seleção rápida (handleSelectProduto) acontecer nesse meio-tempo, o debounce de quantidade
    // dispara depois com a base mais fresca, nunca com o `candidato` capturado por closure 350ms
    // atrás (que já estaria desatualizado e, combinado com avaliarAlertasSeqRef, venceria por
    // ordem de sequência mesmo carregando um valor antigo).
    debounceQuantidadeRef.current = setTimeout(() => avaliarAlertas(produtosBaseRef.current), 350)
  }

  const confirmarAvisoPendente = () => {
    if (!avisoPendente) return
    produtosBaseRef.current = avisoPendente.candidato
    setProdutos(avisoPendente.candidato)
    ultimoConfirmadoRef.current = avisoPendente.candidato
    setAlertasAtuais(avisoPendente.alertas)
    setAvisoPendente(null)
  }

  const handleRemoverProduto = async (produtoId: string) => {
    const novaLista = produtosBaseRef.current.filter(p => p.produtoId !== produtoId)
    produtosBaseRef.current = novaLista
    setProdutos(novaLista)
    ultimoConfirmadoRef.current = novaLista

    if (novaLista.length === 0) {
      if (alertasAtuais.length === 1) {
        setToast(`Alerta de ${alertasAtuais[0].nomeInsumo} resolvido`)
      } else if (alertasAtuais.length > 1) {
        setToast(`Alertas de ${alertasAtuais.map(a => a.nomeInsumo).join(', ')} resolvidos`)
      }
      setAlertasAtuais([])
      return
    }

    try {
      const alertasSimulados = await producaoService.simularAlertas(
        novaLista.map(p => ({ produtoId: p.produtoId, quantidade: p.quantidade }))
      )
      const relevantes = alertasSimulados.filter(a => a.situacao !== 'SUFICIENTE')
      const resolvidos = alertasAtuais.filter(a => !relevantes.some(r => r.nomeInsumo === a.nomeInsumo))

      if (resolvidos.length === 1) {
        setToast(`Alerta de ${resolvidos[0].nomeInsumo} resolvido`)
      } else if (resolvidos.length > 1) {
        setToast(`Alertas de ${resolvidos.map(r => r.nomeInsumo).join(', ')} resolvidos`)
      }

      setAlertasAtuais(relevantes)
    } catch (err: any) {
      setToast(extractApiError(err, 'Erro ao verificar disponibilidade de insumos.'))
    }
  }

  const handleSubmit = async () => {
    if (!dataInicio) {
      setToast('Informe a data de início.')
      return
    }
    if (!dataTerminoPrevista) {
      setToast('Informe a data de término prevista.')
      return
    }
    if (produtos.length === 0) {
      setToast('Adicione pelo menos um produto.')
      return
    }

    setLoading(true)
    try {
      const result = await producaoService.criar({
        dataInicio,
        dataTerminoPrevista,
        observacoes: observacoes || undefined,
        produtos: produtos.map(p => ({ produtoId: p.produtoId, quantidade: p.quantidade })),
      })

      const temAlerta = result.alertasInsumos.some(a => a.situacao !== 'SUFICIENTE')
      if (temAlerta) {
        setAlertas(result.alertasInsumos)
        setProducaoIdCriada(result.id)
      } else {
        navigate(`/producao/${result.id}`)
      }
    } catch (err: any) {
      setToast(extractApiError(err, 'Erro ao criar produção.'))
    } finally {
      setLoading(false)
    }
  }

  if (alertas && producaoIdCriada) {
    return (
      <AppLayout active="producao" compact>
        <div className="mx-auto max-w-[640px]">
          <QuoteCard step="!" label="Produção criada com alertas de insumo" hint="Revise antes de prosseguir.">
            <div className="flex flex-col gap-4 px-5 py-5">
              <AlertasInsumos alertas={alertas} />
              <Button variant="primary" fullWidth onClick={() => navigate(`/producao/${producaoIdCriada}`)}>
                Ver Produção Criada
              </Button>
            </div>
          </QuoteCard>
        </div>
      </AppLayout>
    )
  }

  return (
    <AppLayout active="producao" compact>
      <div className="mb-[22px]">
        <div className="mb-[5px] text-[12.5px] font-semibold uppercase tracking-wider text-teal">
          Produção / Nova Produção
        </div>
        <h1 className="m-0 text-[29px] font-bold tracking-tight text-dark">Nova Produção</h1>
      </div>

      <div className="mx-auto flex max-w-[720px] flex-col gap-section">
        <QuoteCard step="1" label="Datas" hint="Quando a produção começa e quando deve terminar.">
          <div className="flex flex-wrap gap-4 px-5 py-5">
            <label className="block flex-1">
              <span className="mb-[7px] flex items-center gap-[7px] text-[13px] font-semibold text-body">
                <Calendar size={16} className="text-teal" /> Data de início <span className="text-orange">*</span>
              </span>
              <input
                type="date"
                value={dataInicio}
                onChange={e => setDataInicio(e.target.value)}
                className="h-[46px] w-full rounded-input border-[1.5px] border-line bg-white px-3.5 font-[inherit] text-[14.5px] text-dark outline-hidden transition-[border-color,box-shadow] duration-150 focus:border-teal focus:ring-4 focus:ring-teal/12"
              />
            </label>
            <label className="block flex-1">
              <span className="mb-[7px] flex items-center gap-[7px] text-[13px] font-semibold text-body">
                <Calendar size={16} className="text-teal" /> Data de término prevista <span className="text-orange">*</span>
              </span>
              <input
                type="date"
                value={dataTerminoPrevista}
                min={dataInicio || undefined}
                onChange={e => setDataTerminoPrevista(e.target.value)}
                className="h-[46px] w-full rounded-input border-[1.5px] border-line bg-white px-3.5 font-[inherit] text-[14.5px] text-dark outline-hidden transition-[border-color,box-shadow] duration-150 focus:border-teal focus:ring-4 focus:ring-teal/12"
              />
            </label>
          </div>
        </QuoteCard>

        <QuoteCard step="2" label="Produtos" hint="O que será produzido.">
          <div className="px-5 pt-4">
            <ProdutoSearch onSelect={handleSelectProduto} />
          </div>
          {verificandoAlertas && (
            <div className="px-5 pt-3 text-[12.5px] text-muted">Verificando disponibilidade de insumos...</div>
          )}
          {produtos.length === 0 ? (
            <div className="mx-5 mb-5 mt-4 rounded-[14px] border-[1.5px] border-dashed border-line bg-cream px-6 py-8 text-center">
              <div className="text-[14.5px] font-semibold text-dark">Nenhum produto adicionado</div>
              <p className="mb-0 mt-1.5 text-[13px] text-muted">Busque um produto acima para adicionar.</p>
            </div>
          ) : (
            <div className="mb-1 mt-4">
              {produtos.map(p => (
                <ProdutoRow
                  key={p.produtoId}
                  item={p}
                  onQuantidade={handleQuantidade}
                  onRemove={handleRemoverProduto}
                />
              ))}
              <div className="h-2" />
            </div>
          )}
          {alertasAtuais.length > 0 && (
            <div className="px-5 pb-5 pt-1">
              <AlertasInsumos alertas={alertasAtuais} />
            </div>
          )}
        </QuoteCard>

        <QuoteCard step="3" label="Observações" hint="Alguma informação adicional sobre esta produção?">
          <div className="px-5 py-5">
            <label className="block">
              <span className="mb-[7px] flex items-center gap-[7px] text-[13px] font-semibold text-body">
                <StickyNote size={15} /> Observações (opcional)
              </span>
              <TextArea
                value={observacoes}
                onChange={setObservacoes}
                rows={3}
                textSize="text-sm"
                placeholder="Ex: Priorizar entrega da tarde"
              />
            </label>
          </div>
        </QuoteCard>

        <div className="flex items-center justify-end gap-3">
          <Button variant="ghost" onClick={() => navigate('/producao')}>Cancelar</Button>
          <Button variant="primary" icon={<Plus size={16} />} disabled={loading || produtos.length === 0} onClick={handleSubmit}>
            {loading ? 'Criando...' : 'Criar Produção'}
          </Button>
        </div>
      </div>

      <Toast message={toast} />

      <ConfirmacaoModal
        open={!!avisoPendente}
        onClose={() => { produtosBaseRef.current = ultimoConfirmadoRef.current; setProdutos(ultimoConfirmadoRef.current); setAvisoPendente(null) }}
        onConfirm={confirmarAvisoPendente}
        title="Estoque insuficiente"
        description="Este produto vai deixar o estoque de algum insumo negativo. Deseja adicionar mesmo assim?"
        icon={<AlertTriangle size={18} />}
        variant="danger"
        confirmLabel="Adicionar mesmo assim"
        cancelLabel="Cancelar"
      >
        {avisoPendente && <AlertasInsumos alertas={avisoPendente.alertas} />}
      </ConfirmacaoModal>
    </AppLayout>
  )
}
