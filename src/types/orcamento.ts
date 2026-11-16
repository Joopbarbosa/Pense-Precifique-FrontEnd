import type { AvisoEstoqueNegativo } from './producao';
import type { ItemCatalogoComponenteResponse } from './itemCatalogo';
import type { MetodoPagamentoRef } from './compra';

export type StatusOrcamento =
  'RASCUNHO' | 'ENVIADO' | 'APROVADO' | 'AGUARDANDO_SINAL' |
  'SINAL_PAGO' | 'EM_PRODUCAO' | 'FINALIZADO' | 'ENTREGUE' | 'PAGO' | 'CANCELADO';

export interface OrcamentoItemCustomizacaoRequest {
  produtoId: string;
  quantidade: number;
}

export interface OrcamentoItemRequest {
  itemCatalogoId?: string;
  produtoId?: string;
  precoUnitario?: number;
  quantidade: number;
  customizacoes: OrcamentoItemCustomizacaoRequest[];
}

// V0.13.0 (#516, RN-NOVA-1) — produtoId/nomeProduto/fracionavel/estoqueAtual/permitirEstoqueNegativo
// removidos (não fazem mais sentido para um item com N componentes, cada um com seu próprio
// estoque). `nome` (nome do próprio item, também alvo do filtro `busca`) e `componentes`
// substituem. A sinalização fina de estoque insuficiente continua só depois de adicionar ao
// carrinho, via simulação (SimulacaoEstoqueProdutoResponse) — `algumComponenteSemEstoque` (#527)
// é só o sinal grosseiro pra busca (bloqueio duro atual, sem considerar quantidade do pedido).
export interface ItemCatalogoBuscaResponse {
  id: string;
  /** RN-NOVA-23 (#313/#399) — id do Catálogo dono do item, usado pra montar a
   *  calculadora de preço via GET /catalogos/{catalogoId}/itens. */
  catalogoId: string;
  nome: string;
  marca?: string | null;
  precoVenda: number;
  catalogoNome: string;
  catalogoNumero: number;
  componentes: ItemCatalogoComponenteResponse[];
  /** true se qualquer componente Insumo não é fracionável (não recursa na ficha técnica de um
   *  componente Produto-base). */
  algumComponenteNaoFracionavel: boolean;
  /** OpenProject #527 — true se algum componente (Insumo ou Produto-base) está com estoque
   *  zerado/negativo e não permite estoque negativo (bloqueio duro agora, sem a quantidade que a
   *  usuária ainda vai digitar no carrinho). */
  algumComponenteSemEstoque: boolean;
  /** #641 (RN-NOVA-40) — false quando o catálogo está inativo ou algum componente está inativo/excluído
   *  (só vem false com `incluirInativos=true`). */
  ativo: boolean;
}

// #218 — POST /orcamentos/simular-alertas (RN-NOVA-8/9): simula situação de estoque por Produto
// sem persistir, mesmo XOR itemCatalogoId/produtoId do item de orçamento (ORC-020).
export interface SimularAlertasOrcamentoItemRequest {
  itemCatalogoId?: string;
  produtoId?: string;
  quantidade: number;
}

export type SituacaoAlertaInsumo = 'SUFICIENTE' | 'AVISO' | 'BLOQUEIO_FUTURO';

export interface SimulacaoEstoqueProdutoResponse {
  produtoId: string;
  nomeProduto: string;
  estoqueAtual: number;
  quantidadeNecessaria: number;
  permitirEstoqueNegativo: boolean;
  situacao: SituacaoAlertaInsumo;
}

/** V0.18.0 (#1038, RN-NOVA-22) — um comentário da conversa do orçamento (imutável, com data e hora). */
export interface ComentarioOrcamento {
  id: string;
  texto: string;
  criadoEm: string;
}

export interface OrcamentoRequest {
  clienteId: string;
  itens: OrcamentoItemRequest[];
  temPrazoProducao: boolean;
  prazoProducaoDias?: number;
  inicioAssimQueAprovado: boolean;
  dataInicioEstimada?: string;
  /** PP-725 — o formulário de criação/edição não envia sinal (só o passo Pagamento da aprovação); o backend assume false. */
  sinalAtivo?: boolean;
  percentualSinal?: number;
  valorSinal?: number;
  /** RN-NOVA-12 (V0.18.0) — "Sinal até": data limite combinada para o sinal; só com o sinal ativo. */
  sinalAte?: string;
  tipoDesconto?: string;
  descontoValor?: number;
  observacoes?: string;
  dataValidade?: string;
}

export interface OrcamentoItemCustomizacaoResponse {
  id: string;
  produtoId: string;
  nomeProduto: string;
  /** #720 — Produto da customização; nulo = excluído. */
  destinoId?: string | null;
  quantidade: number;
  precoUnitario: number;
  subtotal: number;
}

export interface OrcamentoItemResponse {
  id: string;
  itemCatalogoId?: string;
  catalogoIdentificador?: string;
  catalogoNome?: string;
  produtoId: string;
  nomeProduto: string;
  /** #720 (RN-NOVA-14) — PRODUTO ou CATALOGO; `destinoId` nulo = cadastro excluído (sem link). */
  destinoTipo?: 'PRODUTO' | 'CATALOGO';
  destinoId?: string | null;
  margemAplicada?: number;
  quantidade: number;
  precoUnitario: number;
  subtotal: number;
  // V0.13.0 — para item de origem Catálogo, customizacoes() só traz ad-hoc (RN-030); os
  // componentes do catálogo (não precificados, não editáveis por pedido) nunca aparecem aqui.
  customizacoes: OrcamentoItemCustomizacaoResponse[];
  algumInsumoNaoFracionavel: boolean;
  permitirEstoqueNegativo: boolean;
  // V0.13.0 — null para item de origem Catálogo (N componentes, sem estoque agregado único).
  estoqueAtual: number | null;
  // RN-NOVA-7 (V0.10.0, #461, reversão de RN-NOVA-6) — fracionável do Produto vendido, ao vivo
  // (não é snapshot). Null quando o item não referencia Produto diretamente.
  fracionavel?: boolean | null;
}

export interface OrcamentoResponse {
  id: string;
  numero: number;
  identificador: string;
  nomeCliente: string;
  status: StatusOrcamento;
  total: number;
  dataValidade?: string;
  /** RN-NOVA-11 — RASCUNHO ou ENVIADO com a validade já passada; calculado no servidor. */
  vencido: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface AvisoEstoque {
  produtoId: string;
  nomeProduto: string;
  estoqueAtual: number;
  quantidadeNecessaria: number;
  mensagem: string;
}

export interface ItemSemEstoque {
  produtoId: string;
  identificador: string;
  nomeProduto: string;
  quantidadeSolicitada: number;
  estoqueAtual: number;
  quantidadeFaltante: number;
  // RN-NOVA-26 (V0.8.3, #387, P-B009) — id/identificador (ex. "PRD-7") da produção em estado
  // não-terminal (AGUARDANDO_INICIO/EM_ANDAMENTO/TRAVADA) que já cobre este produto especificamente;
  // null quando não há vínculo ativo. Frontend troca o checkbox de seleção por VinculoAtivoBadge +
  // "Visualizar produção" quando preenchido (RN-NOVA-25).
  producaoVinculadaId: string | null;
  identificadorProducaoVinculada: string | null;
}

// #320 (RN-NOVA-6) — vínculo de orçamento com produção (orcamento_producoes). Mesmo shape devolvido
// por POST /orcamentos/{id}/vincular-producao, POST /orcamentos/{id}/criar-producao-vinculada e pelo
// campo producoesVinculadas de OrcamentoDetalheResponse (P-B013).
export interface OrcamentoProducaoResponse {
  id: string;
  producaoId: string;
  identificadorProducao: string;
  // RN-ORC-VINC-04 (P-F005) — cópia de Producao.dataTerminoPrevista (nulo se a produção ainda não
  // tiver essa data) e aviso de estouro comparado contra dataEntregaEstimada do orçamento. Por
  // vínculo, não agregado — um orçamento com várias produções pode ter estouro só numa delas.
  dataTerminoPrevista: string | null;
  estouroPrazo: boolean;
  createdAt: string;
  // RN-NOVA-41 (V0.18.0, #1168) — situação, início e produtos da produção, para a seção Produção.
  estado: string;
  dataInicio: string | null;
  produtos: { produtoId: string; nomeProduto: string; quantidade: number; quantidadePedido?: number | null }[];
  // RN-NOVA-42 (#1169) — identificadores dos outros pedidos quando a produção é um lote.
  outrosOrcamentos?: string[];
}

// P-B020 (#320) — body de POST /orcamentos/{id}/criar-producao-vinculada. Produtos vêm sempre do
// próprio orçamento, nunca deste request.
// RN-NOVA-13 (V0.8.3, #375+308) — produtoIds é a extensão de contrato usada pelo checkpoint de
// estoque insuficiente (CriarOrcamentoPage): null/ausente preserva o padrão (todos os itens,
// consumido por ModalVincularProducao/modoCriarNova); lista explícita restringe a produção criada
// a só os produtos marcados (chave produtoId, não orcamentoItemId). Lista vazia é 400 no backend.
export interface CriarProducaoVinculadaRequest {
  dataInicio?: string;
  dataTerminoPrevista: string;
  observacoes?: string;
  produtoIds?: string[];
  // RN-NOVA-39 (V0.18.0, #1166) — quantidade a produzir por produto com insumo não fracionável.
  quantidadesProducao?: QuantidadeProducao[];
}

export interface QuantidadeProducao {
  produtoId: string;
  quantidade: number;
}

export interface SugestaoQuantidadeProducao {
  produtoId: string;
  nomeProduto: string;
  quantidadePedida: number;
  rendimento: number;
  quantidadeSugerida: number;
  sobra: number;
}

export interface OrcamentoDetalheResponse {
  id: string;
  numero: number;
  clienteId: string;
  nomeCliente: string;
  status: StatusOrcamento;
  /** V0.19.0 (RN-NOVA-37) — forma escolhida no passo Pagamento da aprovação; nula até lá. */
  metodoPagamento?: MetodoPagamentoRef | null;
  prazoProducaoDias?: number;
  inicioAssimQueAprovado: boolean;
  dataInicioEstimada?: string;
  dataAprovacao?: string;
  /** RN-NOVA-12 (V0.18.0) — "Sinal até". */
  sinalAte?: string | null;
  /** RN-NOVA-14 (V0.18.0) — passos do histórico; nulos nos orçamentos anteriores à V0.18.0. */
  dataEnvio?: string | null;
  dataFinalizacao?: string | null;
  dataEntrega?: string | null;
  dataCancelamento?: string | null;
  // RN-ORC-VINC-04 (P-F005) — dataAprovacao + prazoProducaoDias, dias corridos. Nula quando falta um
  // dos dois. Exposta isolada mesmo sem produção vinculada; usada para comparar com
  // OrcamentoProducaoResponse.dataTerminoPrevista no aviso de estouro de prazo.
  dataEntregaEstimada?: string | null;
  sinalAtivo: boolean;
  percentualSinal?: number;
  valorSinal?: number;
  dataSinalPago?: string;
  metodoSinalRecebido?: MetodoPagamentoRef | null;
  // DT-NOVA-4 (V0.10.0, #466) — setado uma única vez na transição pra PAGO, nunca sobrescrito.
  // Substitui status === "PAGO" como indicador de "já foi pago" (RN-NOVA-10 tira PAGO de terminal).
  dataPagamento?: string;
  subtotal: number;
  tipoDesconto?: string;
  descontoValor?: number;
  total: number;
  observacoes?: string;
  dataValidade?: string;
  /** RN-NOVA-11 — RASCUNHO ou ENVIADO com a validade já passada; calculado no servidor. */
  vencido: boolean;
  percentualMulta?: number;
  valorMulta?: number;
  /** V0.19.0 (#692, RN-NOVA-58) — multa total em R$ (referência); `valorMulta` é só a parte a receber. */
  valorMultaBruta?: number | null;
  // RN-NOVA-1/ORC-036 (V0.8.2, P-B002) — populado só quando o sinal pago excedeu o valor bruto da
  // multa (mini-estorno); nesse caso valorMulta vem sempre 0. Null nos outros 3 casos.
  valorDevolvidoMulta?: number | null;
  estornoSinal?: boolean;
  dataEstornoSinal?: string;
  itens: OrcamentoItemResponse[];
  createdAt: string;
  updatedAt: string;
  avisosEstoque?: AvisoEstoque[];
  producoesVinculadas: OrcamentoProducaoResponse[];
  /** V0.19.0 (#1174) — parcelas do pagamento; vazio antes da aprovação. */
  parcelas?: ParcelaOrcamento[];
}

/** V0.19.0 (#1174, RN-NOVA-10) — parcela gerada pela aprovação. */
export interface ParcelaOrcamento {
  id: string;
  papel: "SINAL" | "SALDO" | "TOTAL" | "MULTA";
  valor: number;
  vencimento: string;
  situacao: "EM_ABERTO" | "BAIXADA" | "CANCELADA";
  dataBaixa?: string | null;
  metodoPagamentoNome?: string | null;
}

export interface AvancaStatusRequest {
  /** V0.19.0 (RN-NOVA-42) — id de um método ativo do cadastro de métodos de pagamento. */
  metodoSinalRecebidoId?: string;
  /** V0.19.0 (#1174, RN-NOVA-38) — passo Pagamento; obrigatório ao aprovar. */
  pagamento?: Record<string, unknown>;
  /** V0.19.0 (#1174, RN-NOVA-43) — forma realmente recebida no "Recebi" do saldo/total. */
  metodoRecebidoId?: string;
  dataRecebimento?: string;
  motivoCancelamento?: string;
  tipoCancelamento?: string;
  percentualMulta?: number;
  /** V0.19.0 (#692, RN-NOVA-58) — multa em R$; com multa vai exatamente um entre valor e percentual. */
  valorMulta?: number;
  comMulta?: boolean;
  estornarSinal?: boolean;
  dataEstornoSinal?: string;
  justificativa?: string;
  /** V0.19.0 (#692, RN-NOVA-51) — cancelamento de PAGO/ENTREGUE: estornar o valor recebido. */
  estornarValorRecebido?: boolean;
  /** V0.19.0 (#692, RN-NOVA-51) — cancelamento de PAGO/ENTREGUE: devolver os insumos ao estoque. */
  devolverEstoque?: boolean;
  confirmarEstoqueNegativoProdutoIds?: string[];
  // ORC-047 (#398) — true confirma finalizar mesmo com produção vinculada cancelada ou não realizada.
  confirmarVinculosOrfaos?: boolean;
  // RN-NOVA-2 (revisada, P-B012) — true força o case ENVIADO a ignorar o atalho de aprovação
  // direta mesmo elegível, seguindo o fluxo normal (status vai para APROVADO).
  ignorarAtalhoAprovacaoDireta?: boolean;
  // RN-NOVA-40 (#1167) — decisão por produção vinculada ao cancelar: cancelar=true cancela a produção.
  decisoesProducao?: { producaoId: string; cancelar: boolean }[];
}

// RN-NOVA-2 (revisada, P-B012) — resultado de simular POST /orcamentos/{id}/avancar-status sem
// persistir nada. statusResultante é o que a chamada real produziria: FINALIZADO (atalho aplicável)
// ou APROVADO (fluxo normal). avisosEstoque só vem preenchido quando o atalho aplicaria mas a baixa
// deixaria algum produto negativo ainda não confirmado (mesmo shape de AvisoEstoqueNegativo/
// ConfirmacaoEstoqueNegativoResponse já usado em EM_PRODUCAO→FINALIZADO).
export interface SimulacaoAvancoStatusResponse {
  statusAtual: StatusOrcamento;
  statusResultante: StatusOrcamento;
  atalhoAplicavel: boolean;
  avisosEstoque: AvisoEstoqueNegativo[];
}


/** V0.19.0 (PP-528) — resposta de POST /orcamentos/{id}/pagamento/validar. */
export interface PagamentoOrcamentoValidadoResponse {
  metodoPagamento: MetodoPagamentoRef;
  temSinal: boolean;
  total: number;
  percentualSinal: number | null;
  valorSinal: number | null;
  saldo: number;
  geraParcelaSaldo: boolean;
  sinalAte: string | null;
  vencimentoSaldo: string | null;
}
