import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { formatDate, formatDateTime } from '@utils/format'
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Circle,
  ChevronDown,
  FileText,
  Loader2,
  RotateCcw,
  X,
  Settings,
} from 'lucide-react'
import { toast } from 'react-toastify'
import { ROUTES } from '@constants/routes'
import { minhaPautaService, type AnaliseTecnicaResponse, type EtapaAnaliseTecnica } from '@services/minhaPauta.service'
import { type ReviewResponse } from '@services/processRequest.service'
import { SituacaoBadge } from '@components/SituacaoBadge'
import { getApiError } from '@utils/error'
import { Field, EmptyState, type EtapaContentProps } from './EtapasAnaliseTecnica/types'
import { EtapaId } from './EtapasAnaliseTecnica/etapaIds'
import ImovelContent from './EtapasAnaliseTecnica/ImovelContent'
import EmpreendimentoContent from './EtapasAnaliseTecnica/EmpreendimentoContent'
import CaracterizacaoContent from './EtapasAnaliseTecnica/CaracterizacaoContent'
import DocumentacaoContent from './EtapasAnaliseTecnica/DocumentacaoContent'
import AnaliseGeoContent from './EtapasAnaliseTecnica/AnaliseGeoContent'
import ConclusaoContent from './EtapasAnaliseTecnica/ConclusaoContent'

// ─── Mapa de conteúdo por etapaId ────────────────────────────────────────────

const ETAPA_CONTENT: Record<number, React.ComponentType<EtapaContentProps>> = {
  [EtapaId.IMOVEL]: ImovelContent,
  [EtapaId.EMPREENDIMENTO]: EmpreendimentoContent,
  [EtapaId.CARACTERIZACAO]: CaracterizacaoContent,
  [EtapaId.DOCUMENTACAO]: DocumentacaoContent,
  [EtapaId.ANALISE_GEO]: AnaliseGeoContent,
  [EtapaId.CONCLUSAO]: ConclusaoContent,
}

// ─── Componente genérico de etapa ─────────────────────────────────────────────

function Etapa({ etapa, review, processoId }: { etapa: EtapaAnaliseTecnica; review: ReviewResponse; processoId: number }) {
  const Content = ETAPA_CONTENT[etapa.etapaId]
  if (!Content)
    return (
      <div className="bg-white border border-gray-200 rounded-xl shadow-sm p-6">
        <EmptyState message={`Conteúdo da etapa "${etapa.nome}" não implementado.`} />
      </div>
    )
  return <Content review={review} processoId={processoId} />
}

// ─── Indicador de etapas ──────────────────────────────────────────────────────

function StepIndicator({
  etapas,
  currentIndex,
  onSelect,
}: {
  etapas: EtapaAnaliseTecnica[]
  currentIndex: number
  onSelect: (i: number) => void
}) {
  return (
    <div className="bg-white border border-gray-200 rounded-xl shadow-sm px-3 py-3 sm:px-4 sm:py-4">
      <div className="flex items-center">
        {etapas.map((etapa, i) => (
          <div key={etapa.etapaId} className="flex items-center flex-1 min-w-0">
            <button
              type="button"
              onClick={() => onSelect(i)}
              className="flex flex-col items-center gap-1 flex-1 min-w-0 px-0.5 sm:px-1 group"
            >
              <div
                className={`w-7 h-7 sm:w-8 sm:h-8 rounded-full flex items-center justify-center text-xs font-bold shrink-0 transition-colors ${
                  etapa.concluida && etapa.situacaoId === SituacaoAnaliseTecnicaId.INDEFERIDA
                    ? `bg-orange-500 text-white${i === currentIndex ? ' ring-4 ring-orange-200' : ''}`
                    : etapa.concluida
                      ? `bg-green-600 text-white${i === currentIndex ? ' ring-4 ring-green-200' : ''}`
                      : i === currentIndex
                        ? 'bg-blue-600 text-white ring-4 ring-blue-100'
                        : 'bg-gray-200 text-gray-500 group-hover:bg-gray-300'
                }`}
              >
                {etapa.concluida ? (
                  etapa.situacaoId === SituacaoAnaliseTecnicaId.INDEFERIDA
                    ? <X className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                    : <CheckCircle2 className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                ) : i === currentIndex ? (
                  <Circle className="w-3.5 h-3.5 sm:w-4 sm:h-4 fill-white" />
                ) : (
                  i + 1
                )}
              </div>
              <span
                className={`hidden sm:block text-xs font-medium truncate max-w-full text-center leading-tight ${
                  etapa.concluida && etapa.situacaoId === SituacaoAnaliseTecnicaId.INDEFERIDA
                    ? 'text-orange-600'
                    : etapa.concluida
                      ? 'text-green-700'
                      : i === currentIndex
                        ? 'text-blue-700'
                        : 'text-gray-400'
                }`}
              >
                {etapa.nome}
              </span>
            </button>
            {i < etapas.length - 1 && (
              <div
                className={`h-0.5 w-4 sm:w-8 flex-shrink-0 mx-0.5 sm:mx-1 rounded ${
                  etapas[i].concluida && etapas[i].situacaoId === SituacaoAnaliseTecnicaId.INDEFERIDA
                    ? 'bg-orange-300'
                    : etapas[i].concluida
                      ? 'bg-green-400'
                      : 'bg-gray-200'
                }`}
              />
            )}
          </div>
        ))}
      </div>
    </div>
  )
}

// ─── Página ───────────────────────────────────────────────────────────────────

const OPCOES_MENU = ['Tramitações', 'Notificação de Pendência', 'Pareceres', 'Condicionantes', 'Visualizar Rascunho']

const SituacaoAnaliseTecnicaId = {
  DEFERIDA: 1,
  INDEFERIDA: 2,
} as const

export default function AnalisarProcessoPage() {
  const { id } = useParams<{ id: string }>()
  const processoId = Number(id)
  const navigate = useNavigate()

  const [analise, setAnalise] = useState<AnaliseTecnicaResponse | null>(null)
  const [loading, setLoading] = useState(true)
  const [currentStepIndex, setCurrentStepIndex] = useState(0)
  const [showConcluirModal, setShowConcluirModal] = useState(false)
  const [showDesfazerModal, setShowDesfazerModal] = useState(false)
  const [justificativa, setJustificativa] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)

  useEffect(() => {
    if (!processoId) return
    minhaPautaService
      .getAnaliseTecnica(processoId)
      .then(setAnalise)
      .catch((err) => toast.error(getApiError(err, 'Erro ao carregar o processo.')))
      .finally(() => setLoading(false))
  }, [processoId])

  async function handleConcluir(situacaoId: number) {
    if (!analise) return
    const etapaId = analise.etapas[currentStepIndex]?.etapaId
    if (!etapaId) return
    setSubmitting(true)
    try {
      await minhaPautaService.concluirEtapa(processoId, etapaId, situacaoId, justificativa || undefined)
      setAnalise((prev) => {
        if (!prev) return prev
        return {
          ...prev,
          etapas: prev.etapas.map((e, i) =>
            i === currentStepIndex ? { ...e, concluida: true, situacaoId, justificativa: justificativa || null, dataConclusao: new Date().toISOString() } : e,
          ),
        }
      })
      const label = situacaoId === SituacaoAnaliseTecnicaId.DEFERIDA ? 'deferida' : 'indeferida'
      toast.success(`Etapa concluída como ${label}.`)
      setJustificativa('')
      setShowConcluirModal(false)
    } catch (err) {
      toast.error(getApiError(err, 'Erro ao concluir a etapa.'))
    } finally {
      setSubmitting(false)
    }
  }

  async function handleDesfazer() {
    if (!analise) return
    const etapaId = analise.etapas[currentStepIndex]?.etapaId
    if (!etapaId) return
    setSubmitting(true)
    try {
      await minhaPautaService.desfazerConclusao(processoId, etapaId)
      setAnalise((prev) => {
        if (!prev) return prev
        return {
          ...prev,
          etapas: prev.etapas.map((e, i) =>
            i === currentStepIndex ? { ...e, concluida: false, situacaoId: null, justificativa: null, dataConclusao: null } : e,
          ),
        }
      })
      toast.success('Conclusão da etapa desfeita.')
      setShowDesfazerModal(false)
    } catch (err) {
      toast.error(getApiError(err, 'Erro ao desfazer a conclusão.'))
    } finally {
      setSubmitting(false)
    }
  }

  if (loading)
    return (
      <div className="content-area flex items-center justify-center p-12">
        <Loader2 className="w-8 h-8 animate-spin text-blue-500" />
      </div>
    )

  if (!analise)
    return (
      <div className="content-area p-6">
        <p className="text-gray-500">Processo não encontrado.</p>
      </div>
    )

  const { review, etapas, etapaNome } = analise
  const currentStep = etapas[currentStepIndex]
  const totalSteps = etapas.length
  const isConClusaoStep = currentStep?.etapaId === EtapaId.CONCLUSAO
  const allMandatoryDone = etapas.filter(e => e.etapaId !== EtapaId.CONCLUSAO).every(e => e.concluida)

  const allParticipants = [
    ...(review.participants?.enterpriseParticipants ?? []),
    ...(review.participants?.requestParticipants ?? []),
  ]
  const requerente =
    allParticipants.find((p) => p.roleName?.toLowerCase().includes('requerente'))?.name ??
    review.enterpriseSection?.requerenteNome ??
    null

  return (
    <div className="content-area p-3 sm:p-4 lg:p-6 space-y-4">

      {/* Header */}
      <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden">
        <div className="px-6 py-2.5 bg-gray-50 border-b border-gray-200">
          <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Análise de Processo</p>
        </div>
        <div className="px-6 py-4 border-l-[3px] border-l-blue-600">
          <div className="flex items-start justify-between gap-4 mb-4">
            <div className="flex items-start gap-3">
              <div className="w-9 h-9 bg-white border border-gray-200 rounded-lg flex items-center justify-center shrink-0 mt-0.5">
                <FileText className="w-5 h-5 text-blue-600" />
              </div>
              <div>
                <p className="text-base font-bold text-gray-800">
                  {review.licenseSection?.licenseTypeName ?? 'Processo Administrativo'}
                </p>
                <p className="text-xs text-gray-400">{review.numero ?? 'Sem número'}</p>
              </div>
            </div>
            <SituacaoBadge situacaoNome={review.situacaoNome} />
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-x-6 gap-y-3">
            <Field label="Requerente" value={requerente} />
            <Field label="Data da Solicitação" value={formatDate(review.dataSolicitacao)} />
            <Field label="Empreendimento" value={review.enterpriseSection?.name} />
            <Field label="Nº Empreendimento" value={review.enterpriseSection?.nrEmpreendimento} />
            {etapaNome && <Field label="Etapa Atual" value={etapaNome} />}
          </div>
        </div>
      </div>

      {/* Indicador de etapas */}
      {etapas.length > 0 && (
        <StepIndicator etapas={etapas} currentIndex={currentStepIndex} onSelect={setCurrentStepIndex} />
      )}

      {/* Barra de status da etapa atual */}
      {currentStep && (
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 sm:gap-2 px-1">
          <div className="flex items-center gap-2 min-w-0">
            <span className="text-sm font-semibold text-gray-700 shrink-0">{currentStep.nome}</span>
            {currentStep.concluida && currentStep.situacaoId === SituacaoAnaliseTecnicaId.INDEFERIDA ? (
              <div className="border-l-2 border-orange-400 pl-2 flex flex-col gap-0.5 w-fit overflow-hidden">
                <span className="inline-flex items-center gap-1 text-xs font-medium text-orange-700">
                  <X className="w-3 h-3 shrink-0" /> Indeferida
                  {currentStep.dataConclusao && ` · ${formatDateTime(currentStep.dataConclusao)}`}
                </span>
                {currentStep.justificativa && (
                  <>
                    <div className="border-t border-orange-200 my-0.5" />
                    <span className="text-xs text-orange-600 font-normal italic break-all">"{currentStep.justificativa}"</span>
                  </>
                )}
              </div>
            ) : currentStep.concluida ? (
              <div className="border-l-2 border-green-500 pl-2 flex flex-col gap-0.5 w-fit overflow-hidden">
                <span className="inline-flex items-center gap-1 text-xs font-medium text-green-700">
                  <CheckCircle2 className="w-3 h-3 shrink-0" /> Deferida
                  {currentStep.dataConclusao && ` · ${formatDateTime(currentStep.dataConclusao)}`}
                </span>
                {currentStep.justificativa && (
                  <>
                    <div className="border-t border-green-200 my-0.5" />
                    <span className="text-xs text-green-600 font-normal italic break-all">"{currentStep.justificativa}"</span>
                  </>
                )}
              </div>
            ) : (
              <span className="text-xs px-2 py-0.5 bg-gray-100 text-gray-500 rounded-full font-medium">
                Não concluída
              </span>
            )}
          </div>
          <span className="text-xs text-gray-400 shrink-0 self-end sm:self-auto">
            Etapa {currentStepIndex + 1} de {totalSteps}
          </span>
        </div>
      )}

      {/* Conteúdo da etapa */}
      <div className="min-h-[300px]">
        {currentStep && <Etapa etapa={currentStep} review={review} processoId={processoId} />}
      </div>

      {/* Barra de ações */}
      <div className="bg-white border border-gray-200 rounded-xl shadow-sm px-4 py-3 flex items-center gap-2 flex-wrap justify-between">
        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={currentStepIndex === 0}
            onClick={() => setCurrentStepIndex((i) => i - 1)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <ArrowLeft className="w-4 h-4" /> Anterior
          </button>
          <button
            type="button"
            disabled={currentStepIndex === totalSteps - 1}
            onClick={() => setCurrentStepIndex((i) => i + 1)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
          >
            Próxima <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {currentStep?.concluida ? (
            <button
              type="button"
              onClick={() => setShowDesfazerModal(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium text-orange-600 border border-orange-300 rounded-lg hover:bg-orange-50 transition-colors"
            >
              <RotateCcw className="w-4 h-4" /> Desfazer Conclusão
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setShowConcluirModal(true)}
              disabled={isConClusaoStep && !allMandatoryDone}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
              title={isConClusaoStep && !allMandatoryDone ? 'Conclua todas as etapas anteriores para concluir a análise' : undefined}
            >
              <CheckCircle2 className="w-4 h-4" /> {isConClusaoStep ? 'Concluir Análise' : 'Concluir Etapa'}
            </button>
          )}

          <button
            type="button"
            title="Funcionalidade em desenvolvimento"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium text-gray-500 border border-gray-200 rounded-lg cursor-not-allowed opacity-60"
          >
            Registro de Pendência
          </button>

          <div className="relative">
            <button
              type="button"
              onClick={() => setMenuOpen((o) => !o)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
            >
              <Settings className="w-4 h-4" /> Opções <ChevronDown className="w-3.5 h-3.5" />
            </button>
            {menuOpen && (
              <>
                <div className="fixed inset-0 z-10" onClick={() => setMenuOpen(false)} />
                <div className="absolute bottom-full mb-1 right-0 z-20 bg-white border border-gray-200 rounded-xl shadow-lg py-1 min-w-[200px]">
                  {OPCOES_MENU.map((item) => (
                    <button
                      key={item}
                      type="button"
                      onClick={() => {
                        setMenuOpen(false)
                        if (item === 'Tramitações') navigate(ROUTES.ANALISE.MINHA_PAUTA.TRAMITAR(processoId))
                        if (item === 'Condicionantes') navigate(ROUTES.ANALISE.MINHA_PAUTA.CONDICIONANTES(processoId))
                        if (item === 'Pareceres') navigate(ROUTES.ANALISE.MINHA_PAUTA.PARECERES(processoId))
                      }}
                      className="w-full text-left px-4 py-2 text-sm text-gray-500 hover:bg-gray-50 transition-colors"
                    >
                      {item}
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>

          <button
            type="button"
            onClick={() => navigate(ROUTES.ANALISE.MINHA_PAUTA.LIST)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
          >
            <X className="w-4 h-4" /> Fechar
          </button>
        </div>
      </div>

      {/* Modal: Concluir Etapa */}
      {showConcluirModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg mx-4">
            <div className="flex items-start justify-between px-6 py-4 border-b border-gray-100">
              <div>
                <h3 className="text-base font-semibold text-gray-800">{isConClusaoStep ? 'Concluir Análise' : 'Concluir Etapa'}</h3>
                <p className="text-sm text-gray-500 mt-0.5">{currentStep?.nome}</p>
              </div>
              <button
                type="button"
                onClick={() => { setShowConcluirModal(false); setJustificativa('') }}
                className="p-1.5 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="px-6 py-5">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Justificativa <span className="text-gray-400 font-normal">(opcional)</span>
              </label>
              <textarea
                rows={4}
                maxLength={500}
                value={justificativa}
                onChange={(e) => setJustificativa(e.target.value)}
                placeholder="Descreva a justificativa para a conclusão desta etapa..."
                className="w-full px-3 py-2.5 text-sm border border-gray-200 rounded-xl resize-none focus:outline-none focus:ring-2 focus:ring-blue-300 placeholder:text-gray-400"
              />
              <p className="text-xs text-gray-400 text-right mt-1">{justificativa.length}/500</p>
            </div>
            <div className="flex flex-col-reverse sm:flex-row sm:items-center gap-2 sm:gap-3 px-6 pb-6">
              <button
                type="button"
                disabled={submitting}
                onClick={() => { setShowConcluirModal(false); setJustificativa('') }}
                className="w-full sm:w-auto px-4 py-2.5 text-sm font-medium text-gray-600 border border-gray-200 rounded-xl hover:bg-gray-50 transition-colors disabled:opacity-50"
              >
                Cancelar
              </button>
              <div className="hidden sm:block flex-1" />
              <button
                type="button"
                disabled={submitting}
                onClick={() => handleConcluir(SituacaoAnaliseTecnicaId.INDEFERIDA)}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold text-gray-700 bg-gray-100 border border-gray-200 rounded-xl hover:bg-gray-200 transition-colors disabled:opacity-50"
              >
                {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <X className="w-4 h-4" />}
                Indeferida
              </button>
              <button
                type="button"
                disabled={submitting}
                onClick={() => handleConcluir(SituacaoAnaliseTecnicaId.DEFERIDA)}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-blue-600 rounded-xl hover:bg-blue-700 transition-colors disabled:opacity-50"
              >
                {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle2 className="w-4 h-4" />}
                Deferida
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal: Desfazer Conclusão */}
      {showDesfazerModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-sm mx-4 p-6">
            <h3 className="text-base font-semibold text-gray-800 mb-2">Desfazer Conclusão</h3>
            <p className="text-sm text-gray-500 mb-6">
              Tem certeza que deseja reabrir a etapa <strong>{currentStep?.nome}</strong>? A etapa voltará a
              permitir o registro de pendências e uma nova conclusão.
            </p>
            <div className="flex gap-3">
              <button
                type="button"
                disabled={submitting}
                onClick={handleDesfazer}
                className="flex-1 px-4 py-2 text-sm font-semibold text-white bg-orange-600 rounded-xl hover:bg-orange-700 transition-colors disabled:opacity-50 flex items-center justify-center"
              >
                {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Confirmar'}
              </button>
              <button
                type="button"
                disabled={submitting}
                onClick={() => setShowDesfazerModal(false)}
                className="flex-1 px-4 py-2 text-sm text-gray-600 border border-gray-200 rounded-xl hover:bg-gray-50 transition-colors disabled:opacity-50"
              >
                Cancelar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
