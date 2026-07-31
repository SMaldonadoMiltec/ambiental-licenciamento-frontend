import { useState, useEffect, useCallback } from 'react'
import {
  Building2,
  Search,
  CheckCircle,
  ArrowLeft,
  ArrowRight,
  XCircle,
  Users,
  Hash,
  Trash2,
} from 'lucide-react'
import { toast } from 'react-toastify'
import { useInscricaoStore } from '@stores/inscricao.store'
import { SaveProgressButton } from '@components/SaveProgressButton'
import { CancelButton } from '@components/CancelButton'
import { useProcessRequestInitialSteps } from '@hooks/useProcessRequestInitialSteps'
import { getApiError } from '@utils/error'
import {
  processRequestService,
  type EligibleEnterprise,
} from '@services/processRequest.service'

interface EmpreendimentoStepProps {
  onNext: () => void
  onBack: () => void
  onCancel: () => void
}

export function EmpreendimentoStep({ onNext, onBack, onCancel }: EmpreendimentoStepProps) {
  const { tipoLicencaId, empreendimento, setEmpreendimento } = useInscricaoStore()

  const [query, setQuery] = useState('')
  const [results, setResults] = useState<EligibleEnterprise[]>([])
  const [searching, setSearching] = useState(false)
  const [searched, setSearched] = useState(false)
  const [lastSearchUsed, setLastSearchUsed] = useState<string | undefined>(undefined)
  const { saveInitialSteps, savingInitialSteps, isDirty } = useProcessRequestInitialSteps()

  const loadEnterprises = useCallback(async (search?: string) => {
    if (!tipoLicencaId) return
    setSearching(true)
    setSearched(false)
    try {
      const data = await processRequestService.getEligibleEnterprisesByLicenseType(
        tipoLicencaId,
        search,
      )
      setResults(data)
      setLastSearchUsed(search)
      setSearched(true)
    } catch (err) {
      toast.error(getApiError(err, 'Erro ao buscar empreendimentos.'))
      setResults([])
    } finally {
      setSearching(false)
    }
  }, [tipoLicencaId])

  useEffect(() => {
    if (!tipoLicencaId) return
    const trimmed = query.trim()
    if (trimmed.length > 0 && trimmed.length < 3) return
    const delay = trimmed.length >= 3 ? 400 : 0
    const timer = setTimeout(() => {
      loadEnterprises(trimmed.length >= 3 ? trimmed : undefined)
    }, delay)
    return () => clearTimeout(timer)
  }, [query, tipoLicencaId, loadEnterprises])

  function handleSelect(emp: EligibleEnterprise) {
    if (!emp.isEligible) {
      toast.warning(emp.blockReasons.join(' | ') || 'Este empreendimento não está elegível.')
      return
    }
    setEmpreendimento({
      id: emp.id,
      name: emp.name,
      isEligible: emp.isEligible,
      blockReason: emp.blockReasons[0] ?? null,
    })
  }

  async function handleNext() {
    if (!empreendimento) return
    if (isDirty) {
      try {
        await saveInitialSteps()
        toast.success('Progresso salvo com sucesso!')
      } catch (err) {
        toast.error(getApiError(err, 'Erro ao salvar a licença e o empreendimento.'))
        return
      }
    }
    onNext()
  }

  async function handleSaveProgress() {
    if (!empreendimento) throw new Error('validation')
    if (!isDirty) {
      toast.info('Nenhuma alteração detectada.')
      return
    }
    try {
      await saveInitialSteps()
      toast.success('Progresso salvo com sucesso!')
    } catch (err) {
      toast.error(getApiError(err, 'Erro ao salvar progresso.'))
      throw err
    }
  }

  async function handleBack() {
    if (empreendimento && isDirty) {
      try {
        await saveInitialSteps()
        toast.success('Progresso salvo com sucesso.')
      } catch (err) {
        toast.error(getApiError(err, 'Erro ao salvar os dados antes de voltar.'))
        return
      }
    }
    onBack()
  }

  const selectedFull = results.find((e) => e.id === empreendimento?.id)

  return (
    <div className="p-6">
      {/* Cabeçalho */}
      <div className="mb-6">
        <div className="flex items-center gap-2 mb-2">
          <Building2 className="w-6 h-6 text-green-600" />
          <h2 className="text-2xl font-bold text-gray-900">Empreendimento</h2>
        </div>
        <p className="text-gray-600">Selecione o empreendimento vinculado à solicitação.</p>
      </div>

      {/* Campo de busca */}
      <div className="mb-6">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Digite o nome ou número do empreendimento..."
            className="w-full pl-10 pr-10 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
          />
          {searching && (
            <span className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 border-2 border-green-500 border-t-transparent rounded-full animate-spin" />
          )}
        </div>
        {query.trim().length > 0 && query.trim().length < 3 && (
          <p className="mt-1.5 text-xs text-gray-400">
            Digite mais {3 - query.trim().length} {3 - query.trim().length === 1 ? 'caractere' : 'caracteres'} para iniciar a busca...
          </p>
        )}
      </div>

      {/* Card empreendimento selecionado */}
      {empreendimento && (
        <div className="bg-white border border-gray-200 rounded-lg shadow-sm p-4 mb-6 flex items-start justify-between gap-4">
          <div className="flex items-start gap-3 min-w-0">
            <CheckCircle className="w-5 h-5 text-green-600 mt-0.5 shrink-0" />
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h4 className="font-semibold text-gray-900">{empreendimento.name}</h4>
                {selectedFull?.nrEmpreendimento && (
                  <span className="flex items-center gap-0.5 text-xs text-gray-500">
                    <Hash className="w-3 h-3" />{selectedFull.nrEmpreendimento}
                  </span>
                )}
                <span className="px-2 py-0.5 bg-green-200 text-green-800 text-xs rounded-full font-medium">
                  Selecionado
                </span>
              </div>
              {selectedFull && selectedFull.participants.length > 0 && (
                <div className="mt-1.5 flex items-start gap-1.5">
                  <Users className="w-3.5 h-3.5 text-gray-400 mt-0.5 shrink-0" />
                  <div className="flex flex-col gap-0.5">
                    {selectedFull.participants.map((p, i) => (
                      <span
                        key={i}
                        className={`text-xs flex items-center gap-1.5 ${p.isCurrentUser ? 'text-green-800 font-medium' : 'text-gray-600'}`}
                      >
                        {p.name}
                        <span className={p.isCurrentUser ? 'text-green-700' : 'text-gray-400'}>
                          — {p.role}
                        </span>
                        {p.isCurrentUser && (
                          <span className="px-1.5 py-0.5 bg-green-100 text-green-800 text-[10px] font-semibold rounded-full border border-green-300 leading-none">
                            Você
                          </span>
                        )}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
          <button
            onClick={() => setEmpreendimento(null)}
            className="shrink-0 p-2 text-red-500 hover:text-red-700 hover:bg-red-50 rounded-lg transition-colors"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Resultados */}
      {results.filter((e) => e.id !== empreendimento?.id).length > 0 && (
        <div className="space-y-2 mb-6 max-h-[480px] overflow-y-auto pr-1">
          {results.filter((e) => e.id !== empreendimento?.id).map((emp) => (
            <div
              key={emp.id}
              onClick={() => handleSelect(emp)}
              className={[
                'border-l-4 rounded-r-lg bg-white border border-gray-100 p-4 transition-all',
                emp.isEligible
                  ? 'border-l-green-400 hover:border-l-green-500 hover:shadow-sm cursor-pointer'
                  : 'border-l-red-300 opacity-70 cursor-not-allowed',
              ].join(' ')}
            >
              <div className="flex items-start justify-between gap-4">
                {/* Info principal */}
                <div className="min-w-0 flex-1">
                  {/* Nome + número */}
                  <div className="flex items-center gap-2 flex-wrap mb-1.5">
                    <h4 className="font-semibold text-gray-900">{emp.name}</h4>
                    {emp.nrEmpreendimento && (
                      <span className="flex items-center gap-0.5 text-xs text-gray-500 shrink-0">
                        <Hash className="w-3 h-3" />{emp.nrEmpreendimento}
                      </span>
                    )}
                  </div>

                  {/* Partícipes */}
                  {emp.participants.length > 0 && (
                    <div className="flex items-start gap-1.5 mb-1.5">
                      <Users className="w-3.5 h-3.5 text-gray-400 mt-0.5 shrink-0" />
                      <div className="flex flex-col gap-0.5">
                        {emp.participants.map((p, i) => (
                          <span
                            key={i}
                            className={`text-xs flex items-center gap-1.5 ${p.isCurrentUser ? 'text-green-800 font-medium' : 'text-gray-600'}`}
                          >
                            {p.name}
                            <span className={p.isCurrentUser ? 'text-green-700' : 'text-gray-400'}>
                              — {p.role}
                            </span>
                            {p.isCurrentUser && (
                              <span className="px-1.5 py-0.5 bg-green-100 text-green-800 text-[10px] font-semibold rounded-full border border-green-300 leading-none">
                                Você
                              </span>
                            )}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Motivos de bloqueio */}
                  {!emp.isEligible && emp.blockReasons.length > 0 && (
                    <>
                      {emp.participants.length > 0 && (
                        <hr className="my-2 border-gray-200" />
                      )}
                      <ul className="space-y-0.5">
                        {emp.blockReasons.map((reason, i) => (
                          <li key={i} className="flex items-center gap-1.5 text-xs text-red-900">
                            <XCircle className="w-3.5 h-3.5 shrink-0" />
                            {reason}
                          </li>
                        ))}
                      </ul>
                    </>
                  )}
                </div>

                {/* Badge de status */}
                <div className="shrink-0 pt-0.5">
                  {emp.isEligible ? (
                    <span className="px-2 py-1 bg-green-100 text-green-700 text-xs font-medium rounded-full">
                      Elegível
                    </span>
                  ) : (
                    <span className="px-2 py-1 bg-red-100 text-red-700 text-xs font-medium rounded-full">
                      Não elegível
                    </span>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Estado vazio */}
      {searched && results.length === 0 && (
        <div className="text-center py-8 bg-gray-50 rounded-lg border border-gray-200 mb-6">
          <Building2 className="w-12 h-12 text-gray-400 mx-auto mb-3" />
          {lastSearchUsed ? (
            <>
              <p className="text-gray-600">Nenhum empreendimento encontrado para "{lastSearchUsed}"</p>
              <p className="text-sm text-gray-500 mt-1">Tente buscar por outro nome ou número.</p>
            </>
          ) : (
            <>
              <p className="text-gray-600 font-medium">Nenhum empreendimento disponível</p>
              <p className="text-sm text-gray-500 mt-2 max-w-sm mx-auto">
                Não há empreendimento apto para este tipo de licença. Verifique se o empreendimento
                está completo e se possui atividade elegível para o tipo de licença selecionado.
              </p>
            </>
          )}
        </div>
      )}

      {/* Rodapé */}
      <div className="flex justify-between pt-6 mt-6 border-t border-gray-200">
        <CancelButton onCancel={onCancel} disabled={savingInitialSteps} />

        <div className="flex items-center gap-3">
          <SaveProgressButton
            onSave={handleSaveProgress}
            onNavigate={onCancel}
            disabled={!empreendimento}
            loading={savingInitialSteps}
            tooltipText="Selecione um empreendimento para salvar o progresso."
          />

          <button
            type="button"
            onClick={handleBack}
            disabled={savingInitialSteps}
            className="px-6 py-2 text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50 flex items-center gap-2 transition-colors disabled:opacity-50 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            Anterior
          </button>
          <button
            onClick={handleNext}
            disabled={!empreendimento || savingInitialSteps}
            className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed flex items-center gap-2 transition-colors"
          >
            {savingInitialSteps ? 'Salvando...' : 'Próximo'}
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  )
}
