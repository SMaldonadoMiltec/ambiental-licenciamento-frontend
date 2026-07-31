import { useState, useEffect } from 'react'
import { createPortal } from 'react-dom'
import { useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, Loader2 } from 'lucide-react'
import { toast } from 'react-toastify'
import {
  tramitarService,
  type TramitarProcessoInfo,
  type EtapaOption,
  type CentroOption,
  type ResponsavelOption,
  type TramitacaoHistorico,
} from '@services/tramitar.service'
import { getApiError } from '@utils/error'
import { TramitacaoHistoricoList } from '@components/TramitacaoHistoricoList'
import { ConfirmModal } from '@components/ConfirmModal'
import { Tabs } from '@components/Tabs'

function Field({ label, value }: { label: string; value?: string | null }) {
  return (
    <div>
      <p className="text-xs font-medium text-gray-400 uppercase tracking-wide mb-0.5">{label}</p>
      <p className="text-sm text-gray-900 font-medium">{value || '—'}</p>
    </div>
  )
}

function TramitarConfirmModal({
  info,
  etapaNome,
  centroNome,
  responsavelNome,
  onConfirm,
  onClose,
  loading,
}: {
  info: TramitarProcessoInfo
  etapaNome: string
  centroNome: string
  responsavelNome: string | null
  onConfirm: () => void
  onClose: () => void
  loading: boolean
}) {
  return createPortal(
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-md mx-4">
        <div className="p-6 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900">Confirmar Tramitação</h2>
          <p className="text-sm text-gray-500 mt-1">Revise os dados antes de confirmar.</p>
        </div>
        <div className="p-6 space-y-3 text-sm">
          <div className="grid grid-cols-1 gap-3">
            <div>
              <span className="text-gray-500">Processo</span>
              <p className="font-medium text-gray-900">{info.numeroProcesso ?? '—'}</p>
            </div>
            <div>
              <span className="text-gray-500">Próxima Etapa</span>
              <p className="font-medium text-gray-900">{etapaNome}</p>
            </div>
            <div>
              <span className="text-gray-500">Próximo Setor</span>
              <p className="font-medium text-gray-900">{centroNome}</p>
            </div>
            {responsavelNome && (
              <div>
                <span className="text-gray-500">Próximo Responsável</span>
                <p className="font-medium text-gray-900">{responsavelNome}</p>
              </div>
            )}
            {!responsavelNome && (
              <div>
                <span className="text-gray-500">Encaminhamento</span>
                <p className="font-medium text-gray-600">Pauta Geral do setor</p>
              </div>
            )}
          </div>
        </div>
        <div className="p-6 border-t border-gray-200 flex justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50"
          >
            Cancelar
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={loading}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-purple-600 rounded-lg hover:bg-purple-700 disabled:opacity-50"
          >
            {loading && <Loader2 className="w-4 h-4 animate-spin" />}
            Confirmar
          </button>
        </div>
      </div>
    </div>,
    document.body
  )
}

export default function TramitarProcessoPage() {
  const { id } = useParams<{ id: string }>()
  const processoId = Number(id)
  const navigate = useNavigate()

  const [info, setInfo] = useState<TramitarProcessoInfo | null>(null)
  const [loadingInfo, setLoadingInfo] = useState(true)

  const [etapas, setEtapas] = useState<EtapaOption[]>([])
  const [loadingEtapas, setLoadingEtapas] = useState(true)

  const [setores, setSetores] = useState<CentroOption[]>([])
  const [loadingSetores, setLoadingSetores] = useState(false)

  const [responsaveis, setResponsaveis] = useState<ResponsavelOption[]>([])
  const [loadingResponsaveis, setLoadingResponsaveis] = useState(false)

  const [proximaEtapaId, setProximaEtapaId] = useState<number | ''>('')
  const [proximoCentroId, setProximoCentroId] = useState<number | ''>('')
  const [proximoResponsavelId, setProximoResponsavelId] = useState<number | ''>('')
  const [comentario, setComentario] = useState('')
  const [publico, setPublico] = useState<boolean | null>(null)

  const [tramitacoes, setTramitacoes] = useState<TramitacaoHistorico[]>([])
  const [loadingTramitacoes, setLoadingTramitacoes] = useState(true)

  const [showConfirm, setShowConfirm] = useState(false)
  const [showCancelConfirm, setShowCancelConfirm] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  const isDirty =
    proximaEtapaId !== '' ||
    proximoCentroId !== '' ||
    proximoResponsavelId !== '' ||
    comentario.trim() !== '' ||
    publico !== null

  const handleBack = () => {
    if (isDirty) {
      setShowCancelConfirm(true)
    } else {
      navigate(-1)
    }
  }

  useEffect(() => {
    Promise.all([
      tramitarService.getInfo(processoId),
      tramitarService.getProximasEtapas(processoId),
    ])
      .then(([infoData, etapasData]) => {
        setInfo(infoData)
        setEtapas(etapasData)
      })
      .catch((err) => toast.error(getApiError(err, 'Erro ao carregar dados do processo.')))
      .finally(() => {
        setLoadingInfo(false)
        setLoadingEtapas(false)
      })
  }, [processoId])

  useEffect(() => {
    tramitarService.getTramitacoes(processoId)
      .then(setTramitacoes)
      .catch((err) => toast.error(getApiError(err, 'Erro ao carregar histórico de tramitações.')))
      .finally(() => setLoadingTramitacoes(false))
  }, [processoId])

  const handleEtapaChange = async (etapaId: number | '') => {
    setProximaEtapaId(etapaId)
    setProximoCentroId('')
    setProximoResponsavelId('')
    setSetores([])
    setResponsaveis([])

    if (!etapaId) return

    setLoadingSetores(true)
    try {
      const data = await tramitarService.getProximosSetores(processoId, etapaId)
      setSetores(data)
      if (data.length === 0) toast.warning('Não há setor configurado para a etapa selecionada.')
    } catch (err) {
      toast.error(getApiError(err, 'Erro ao carregar setores.'))
    } finally {
      setLoadingSetores(false)
    }
  }

  const handleCentroChange = async (centroId: number | '') => {
    setProximoCentroId(centroId)
    setProximoResponsavelId('')
    setResponsaveis([])

    if (!centroId) return

    setLoadingResponsaveis(true)
    try {
      const data = await tramitarService.getProximosResponsaveis(processoId, centroId)
      setResponsaveis(data)
    } catch (err) {
      toast.error(getApiError(err, 'Erro ao carregar responsáveis.'))
    } finally {
      setLoadingResponsaveis(false)
    }
  }

  const handleTramitar = () => {
    if (!proximaEtapaId) {
      toast.error('Selecione a próxima etapa.')
      return
    }
    if (!proximoCentroId) {
      toast.error('Selecione o próximo setor.')
      return
    }
    if (
      info &&
      proximaEtapaId === info.etapaAtualId &&
      proximoCentroId === info.centroAtualId
    ) {
      toast.error('O processo já se encontra nessa etapa e setor. Escolha um destino diferente.')
      return
    }
    if (!comentario.trim()) {
      toast.error('O texto do parecer é obrigatório.')
      return
    }
    if (publico === null) {
      toast.error('Defina a visibilidade do parecer para os partícipes.')
      return
    }
    setShowConfirm(true)
  }

  const handleConfirm = async () => {
    if (!proximaEtapaId || !proximoCentroId || publico === null) return

    setSubmitting(true)
    try {
      await tramitarService.tramitar(processoId, {
        proximaEtapaId: proximaEtapaId as number,
        proximoCentroId: proximoCentroId as number,
        proximoResponsavelId: proximoResponsavelId ? (proximoResponsavelId as number) : null,
        comentario,
        publico,
      })
      toast.success('Processo tramitado com sucesso.')
      navigate(-1)
    } catch (err) {
      toast.error(getApiError(err, 'Não foi possível realizar a tramitação. Tente novamente.'))
    } finally {
      setSubmitting(false)
      setShowConfirm(false)
    }
  }

  if (loadingInfo) {
    return (
      <div className="content-area flex items-center justify-center p-12">
        <Loader2 className="w-8 h-8 animate-spin text-blue-500" />
      </div>
    )
  }

  if (!info) {
    return (
      <div className="content-area p-6">
        <p className="text-gray-500">Processo não encontrado.</p>
      </div>
    )
  }

  const etapaSelecionada = etapas.find((e) => e.id === proximaEtapaId)
  const centroSelecionado = setores.find((c) => c.id === proximoCentroId)
  const responsavelSelecionado = responsaveis.find((r) => r.id === proximoResponsavelId)

  return (
    <div className="content-area p-3 sm:p-4 lg:p-6 space-y-6">

      {/* Header */}
      <div className="flex items-center gap-4">
        <button
          onClick={handleBack}
          className="p-2 rounded-lg text-gray-500 hover:text-gray-700 hover:bg-gray-100 transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div>
          <h1 className="text-xl font-bold text-gray-900">
            Tramitar Processo
            {info.numeroProcesso && (
              <span className="ml-3 text-base font-mono font-semibold text-gray-500 bg-gray-100 px-2 py-0.5 rounded">
                {info.numeroProcesso}
              </span>
            )}
          </h1>
        </div>
      </div>

      {/* Situação Atual */}
      <div className="bg-white border border-gray-200 rounded-xl shadow-sm p-6">
        <h2 className="text-sm font-semibold text-gray-700 mb-4">Situação Atual</h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <Field label="Número do processo" value={info.numeroProcesso} />
          <Field label="Etapa atual" value={info.etapaAtualNome ?? 'Não definida'} />
          <Field label="Setor atual" value={info.centroAtualNome ?? 'Não definido'} />
          <Field
            label="Responsável atual"
            value={info.responsavelAtualNome ?? 'Disponível na pauta do setor'}
          />
        </div>
      </div>

      {/* Abas */}
      <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden">
        <Tabs
          tabs={[
            { key: 'tramitacao', label: 'Tramitação' },
            { key: 'historico', label: 'Histórico', badge: tramitacoes.length },
          ]}
          defaultTab="tramitacao"
        >
          {(active) => (
            <div className="px-6 pb-6">

              {active === 'tramitacao' && (
                <div className="space-y-5">
                  <h2 className="text-sm font-semibold text-gray-700">Dados da Tramitação</h2>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                    {/* Próxima Etapa */}
                    <div>
                      <label className="block text-xs font-medium text-gray-500 mb-1.5">
                        Próxima Etapa <span className="text-red-500">*</span>
                      </label>
                      {loadingEtapas ? (
                        <div className="flex items-center gap-2 text-sm text-gray-400">
                          <Loader2 className="w-4 h-4 animate-spin" /> Carregando...
                        </div>
                      ) : (
                        <select
                          value={proximaEtapaId}
                          onChange={(e) => handleEtapaChange(e.target.value ? Number(e.target.value) : '')}
                          className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                        >
                          <option value="">Selecione...</option>
                          {etapas.map((e) => (
                            <option key={e.id} value={e.id}>{e.nome ?? `Etapa ${e.id}`}</option>
                          ))}
                        </select>
                      )}
                    </div>

                    {/* Próximo Setor */}
                    <div>
                      <label className="block text-xs font-medium text-gray-500 mb-1.5">
                        Próximo Setor <span className="text-red-500">*</span>
                      </label>
                      {loadingSetores ? (
                        <div className="flex items-center gap-2 text-sm text-gray-400">
                          <Loader2 className="w-4 h-4 animate-spin" /> Carregando...
                        </div>
                      ) : (
                        <select
                          value={proximoCentroId}
                          onChange={(e) => handleCentroChange(e.target.value ? Number(e.target.value) : '')}
                          disabled={!proximaEtapaId || setores.length === 0}
                          className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white disabled:bg-gray-50 disabled:text-gray-400"
                        >
                          <option value="">Selecione...</option>
                          {setores.map((c) => (
                            <option key={c.id} value={c.id}>
                              {c.sigla ? `${c.sigla} — ` : ''}{c.nome}
                            </option>
                          ))}
                        </select>
                      )}
                    </div>

                    {/* Próximo Responsável */}
                    <div>
                      <label className="block text-xs font-medium text-gray-500 mb-1.5">
                        Próximo Responsável
                        <span className="ml-1 text-xs font-normal text-gray-400">(opcional)</span>
                      </label>
                      {loadingResponsaveis ? (
                        <div className="flex items-center gap-2 text-sm text-gray-400">
                          <Loader2 className="w-4 h-4 animate-spin" /> Carregando...
                        </div>
                      ) : (
                        <select
                          value={proximoResponsavelId}
                          onChange={(e) => setProximoResponsavelId(e.target.value ? Number(e.target.value) : '')}
                          disabled={!proximoCentroId}
                          className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white disabled:bg-gray-50 disabled:text-gray-400"
                        >
                          <option value="">Pauta Geral do setor</option>
                          {responsaveis.map((r) => (
                            <option key={r.id} value={r.id}>{r.nome ?? `Pessoa ${r.id}`}</option>
                          ))}
                        </select>
                      )}
                      {proximoCentroId && responsaveis.length === 0 && !loadingResponsaveis && (
                        <p className="text-xs text-gray-400 mt-1">Nenhum responsável disponível. O processo será encaminhado para a pauta do setor.</p>
                      )}
                    </div>
                  </div>

                  <div className="border-t border-gray-100 pt-5 space-y-4">
                    <h2 className="text-sm font-semibold text-gray-700">Parecer da Tramitação</h2>

                    <div>
                      <label className="block text-xs font-medium text-gray-500 mb-1.5">
                        Texto do Parecer <span className="text-red-500">*</span>
                      </label>
                      <textarea
                        value={comentario}
                        onChange={(e) => setComentario(e.target.value)}
                        rows={5}
                        placeholder="Descreva o parecer da tramitação..."
                        className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-y"
                      />
                    </div>

                    <div>
                      <p className="text-sm text-gray-700 mb-3">
                        Deseja exibir seu parecer para os partícipes do processo?{' '}
                        <span className="text-red-500">*</span>
                      </p>
                      <div className="flex gap-4">
                        <label className="flex items-center gap-2 cursor-pointer">
                          <input
                            type="radio"
                            name="publico"
                            checked={publico === true}
                            onChange={() => setPublico(true)}
                            className="w-4 h-4 text-blue-600"
                          />
                          <span className="text-sm text-gray-700">Sim</span>
                        </label>
                        <label className="flex items-center gap-2 cursor-pointer">
                          <input
                            type="radio"
                            name="publico"
                            checked={publico === false}
                            onChange={() => setPublico(false)}
                            className="w-4 h-4 text-blue-600"
                          />
                          <span className="text-sm text-gray-700">Não</span>
                        </label>
                      </div>
                      {publico === false && (
                        <p className="text-xs text-gray-400 mt-2">
                          O parecer será de visualização exclusivamente interna.
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex justify-end pt-2">
                    <button
                      type="button"
                      onClick={handleTramitar}
                      className="inline-flex items-center gap-2 px-6 py-2.5 text-sm font-medium text-white bg-purple-600 rounded-lg hover:bg-purple-700 transition-colors"
                    >
                      Tramitar
                    </button>
                  </div>
                </div>
              )}

              {active === 'historico' && (
                <TramitacaoHistoricoList tramitacoes={tramitacoes} loading={loadingTramitacoes} />
              )}

            </div>
          )}
        </Tabs>
      </div>

      <ConfirmModal
        open={showCancelConfirm}
        variant="warning"
        title="Cancelar tramitação?"
        subtitle="As informações preenchidas serão perdidas."
        confirmLabel="Cancelar"
        cancelLabel="Continuar"
        onConfirm={() => navigate(-1)}
        onCancel={() => setShowCancelConfirm(false)}
      />

      {showConfirm && info && etapaSelecionada && centroSelecionado && (
        <TramitarConfirmModal
          info={info}
          etapaNome={etapaSelecionada.nome ?? `Etapa ${etapaSelecionada.id}`}
          centroNome={centroSelecionado.nome}
          responsavelNome={responsavelSelecionado?.nome ?? null}
          onConfirm={handleConfirm}
          onClose={() => setShowConfirm(false)}
          loading={submitting}
        />
      )}
    </div>
  )
}
