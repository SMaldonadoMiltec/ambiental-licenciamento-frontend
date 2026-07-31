import { useState, useEffect } from 'react'
import { FileText, ArrowRight, AlertTriangle } from 'lucide-react'
import { toast } from 'react-toastify'
import { useInscricaoStore } from '@stores/inscricao.store'
import { SaveProgressButton } from '@components/SaveProgressButton'
import { CancelButton } from '@components/CancelButton'
import { useProcessRequestInitialSteps } from '@hooks/useProcessRequestInitialSteps'
import { getApiError } from '@utils/error'
import {
  processRequestService,
  type LicenseTypeOption,
} from '@services/processRequest.service'
import {
  validateLicencaAnterior,
  isLicencaAnteriorValid,
  type LicencaAnteriorErrors,
} from '@business/solicitacaoProcesso/licencaAnterior.business'

interface TipoLicencaStepProps {
  onNext: () => void
  onCancel: () => void
}

export function TipoLicencaStep({ onNext, onCancel }: TipoLicencaStepProps) {
  const {
    tipoLicencaId,
    tipoLicencaNome,
    licencaAnterior,
    empreendimento,
    setTipoLicenca,
    setLicencaAnterior,
    resetDependentSteps,
  } = useInscricaoStore()

  const [tipos, setTipos] = useState<LicenseTypeOption[]>([])
  const [loading, setLoading] = useState(true)
  const [fieldErrors, setFieldErrors] = useState<LicencaAnteriorErrors>({})
  const { saveInitialSteps, savingInitialSteps, isDirty } = useProcessRequestInitialSteps()

  useEffect(() => {
    processRequestService
      .getLicenseTypes()
      .then(setTipos)
      .catch(() => toast.error('Erro ao carregar tipos de licença.'))
      .finally(() => setLoading(false))
  }, [])

  useEffect(() => {
    if (!tipoLicencaId || tipoLicencaNome || tipos.length === 0) return
    const tipo = tipos.find((t) => t.id === tipoLicencaId)
    if (tipo) {
      setTipoLicenca(tipo.id, `${tipo.acronym ? tipo.acronym + ' — ' : ''}${tipo.name}`)
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tipoLicencaId, tipoLicencaNome, tipos])

  function handleTipoChange(id: number) {
    const tipo = tipos.find((t) => t.id === id)
    if (!tipo) return

    const isChanging = tipoLicencaId !== null && tipoLicencaId !== id
    setTipoLicenca(tipo.id, `${tipo.acronym ? tipo.acronym + ' — ' : ''}${tipo.name}`)

    if (isChanging) {
      resetDependentSteps()
      toast.info('Tipo de licença alterado. Selecione novamente o empreendimento.')
    }
  }

  async function handleNext() {
    if (!tipoLicencaId) return

    const errors = validateLicencaAnterior(licencaAnterior)
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors)
      return
    }
    setFieldErrors({})

    if (empreendimento && isDirty) {
      try {
        await saveInitialSteps()
        toast.success('Progresso salvo com sucesso.')
      } catch (err) {
        toast.error(getApiError(err, 'Erro ao salvar a licença e o empreendimento.'))
        return
      }
    }

    onNext()
  }

  async function handleSaveProgress() {
    const errors = validateLicencaAnterior(licencaAnterior)
    if (!tipoLicencaId || Object.keys(errors).length > 0 || !empreendimento) {
      setFieldErrors(errors)
      throw new Error('validation')
    }

    if (!isDirty) {
      toast.info('Nenhuma alteração detectada.')
      return
    }

    try {
      await saveInitialSteps()
      toast.success('Progresso salvo com sucesso!')
    } catch (err) {
      if ((err as Error)?.message !== 'validation') {
        toast.error(getApiError(err, 'Erro ao salvar a solicitação.'))
      }
      throw err
    }
  }

  const canAdvance = !!tipoLicencaId && isLicencaAnteriorValid(licencaAnterior)

  if (loading) {
    return (
      <div className="p-6 flex items-center justify-center min-h-100">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-gray-600">Carregando tipos de licença...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="p-6">
      {/* Cabeçalho */}
      <div className="mb-6">
        <div className="flex items-center gap-2 mb-2">
          <FileText className="w-6 h-6 text-blue-600" />
          <h2 className="text-2xl font-bold text-gray-900">Licença Solicitada</h2>
        </div>
        <p className="text-gray-600">
          Selecione o tipo de licença ambiental que deseja solicitar e informe se
          possui licença anterior.
        </p>
      </div>

      {/* 1. Tipo de Licença */}
      <div className="mb-6">
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Tipo de Licença <span className="text-red-500">*</span>
        </label>
        <select
          value={tipoLicencaId ?? ''}
          onChange={(e) => {
            const id = Number(e.target.value)
            if (id) handleTipoChange(id)
          }}
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="">Selecione o tipo de licença...</option>
          {tipos.map((t) => (
            <option key={t.id} value={t.id}>
              {t.acronym ? `${t.acronym} — ${t.name}` : t.name}
            </option>
          ))}
        </select>

        {!tipoLicencaId && (
          <div className="mt-3 bg-yellow-50 border border-yellow-200 rounded-lg p-3 flex items-start gap-2">
            <AlertTriangle className="w-4 h-4 text-yellow-600 mt-0.5 shrink-0" />
            <p className="text-sm text-yellow-800">Selecione um tipo de licença para avançar.</p>
          </div>
        )}

        {tipoLicencaId && (
          <div className="mt-2 bg-blue-50 border border-blue-200 rounded-lg p-3">
            <p className="text-sm text-blue-800">
              Licença selecionada: <strong>{tipoLicencaNome}</strong>
            </p>
          </div>
        )}
      </div>

      {/* 2. Licença Anterior */}
      <div className="bg-gray-50 rounded-lg p-6 border border-gray-200 mb-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Licença Anterior</h3>
        <p className="text-sm text-gray-600 mb-4">
          Possui licença anterior para esta atividade?
        </p>

        <div className="flex gap-6 mb-4">
          <label className="flex items-center cursor-pointer">
            <input
              type="radio"
              name="licencaAnterior"
              className="mr-2 w-4 h-4 text-blue-600 focus:ring-blue-500"
              checked={!licencaAnterior.possui}
              onChange={() =>
                setLicencaAnterior({ possui: false, numeroLicenca: '', validade: '', orgaoEmissor: '' })
              }
            />
            <span className="text-sm text-gray-700">Não</span>
          </label>
          <label className="flex items-center cursor-pointer">
            <input
              type="radio"
              name="licencaAnterior"
              className="mr-2 w-4 h-4 text-blue-600 focus:ring-blue-500"
              checked={licencaAnterior.possui}
              onChange={() => setLicencaAnterior({ ...licencaAnterior, possui: true })}
            />
            <span className="text-sm text-gray-700">Sim</span>
          </label>
        </div>

        {licencaAnterior.possui && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Número da Licença — obrigatório */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Número da Licença <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={licencaAnterior.numeroLicenca}
                onChange={(e) =>
                  setLicencaAnterior({ ...licencaAnterior, numeroLicenca: e.target.value })
                }
                className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                  fieldErrors.numeroLicenca ? 'border-red-400' : 'border-gray-300'
                }`}
                placeholder="Ex.: LP/00039/2026"
              />
              {fieldErrors.numeroLicenca && (
                <p className="text-xs text-red-600 mt-1">{fieldErrors.numeroLicenca}</p>
              )}
            </div>

            {/* Validade */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Validade
              </label>
              <input
                type="date"
                value={licencaAnterior.validade}
                onChange={(e) =>
                  setLicencaAnterior({ ...licencaAnterior, validade: e.target.value })
                }
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {/* Órgão Emissor */}
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Órgão Emissor
              </label>
              <input
                type="text"
                value={licencaAnterior.orgaoEmissor}
                onChange={(e) =>
                  setLicencaAnterior({ ...licencaAnterior, orgaoEmissor: e.target.value })
                }
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Ex.: SEMA, IBAMA..."
              />
            </div>
          </div>
        )}
      </div>

      {/* Rodapé */}
      <div className="flex justify-between pt-6 mt-6 border-t border-gray-200">
        <CancelButton onCancel={onCancel} disabled={savingInitialSteps} />

        <div className="flex items-center gap-3">
          <SaveProgressButton
            onSave={handleSaveProgress}
            onNavigate={onCancel}
            disabled={!canAdvance || !empreendimento}
            loading={savingInitialSteps}
            tooltipText="O salvamento da licença depende da seleção do empreendimento no próximo passo."
          />

          <button
            onClick={handleNext}
            disabled={!canAdvance || savingInitialSteps}
            className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed flex items-center gap-2 transition-colors"
          >
            Próximo
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  )
}
