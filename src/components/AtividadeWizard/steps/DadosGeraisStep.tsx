import { useEffect, useRef, useState } from 'react'
import { toast } from 'react-toastify'
import { useAtividadeStore } from '@stores/atividade.store'
import { StepNav } from '@components/AtividadeWizard/StepNav'
import { atividadeService } from '@services/atividade.service'
import type { CnaeOption } from '@interfaces/pages/atividade.interface'
import type { ActivityGroupSimpleResponse } from '@interfaces/pages/activityGroup.interface'
import type { MeasurementUnitResponse } from '@interfaces/pages/unidadeMedida.interface'
import type { PollutionPotentialResponse } from '@interfaces/pages/potencialPoluidor.interface'
import type { GeometryTypeOption } from '@interfaces/pages/atividade.interface'

interface DadosGeraisStepProps {
  isFirst: boolean
  isLast: boolean
  onNext: () => void
  onBack: () => void
  onCancel: () => void
  activityGroups: ActivityGroupSimpleResponse[]
  measurementUnits: MeasurementUnitResponse[]
  pollutionPotentials: PollutionPotentialResponse[]
  geometryTypes: GeometryTypeOption[]
}

const inputClass =
  'w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-300'
const labelClass = 'block text-sm font-medium text-gray-700 mb-1'

export function DadosGeraisStep({
  isFirst,
  isLast,
  onNext,
  onBack,
  onCancel,
  activityGroups,
  measurementUnits,
  pollutionPotentials,
  geometryTypes,
}: DadosGeraisStepProps) {
  const {
    name, setName,
    activityGroupId, setActivityGroupId,
    measurementUnitId, setMeasurementUnitId,
    pollutionPotentialId, setPollutionPotentialId,
    shapeRequired, setShapeRequired,
    geometryTypeId, setGeometryTypeId,
    cnaeCode, cnaeDescription, setCnaeCode, setCnaeDescription,
    code, setCode,
  } = useAtividadeStore()

  const [cnaeSearch, setCnaeSearch] = useState(cnaeCode ? `${cnaeCode} – ${cnaeDescription}` : '')
  const [cnaeOptions, setCnaeOptions] = useState<CnaeOption[]>([])
  const [cnaeOpen, setCnaeOpen] = useState(false)
  const [cnaeLoading, setCnaeLoading] = useState(false)
  const cnaeDebounce = useRef<ReturnType<typeof setTimeout> | null>(null)
  const cnaeRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (cnaeRef.current && !cnaeRef.current.contains(e.target as Node)) {
        setCnaeOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  function handleCnaeInputChange(value: string) {
    setCnaeSearch(value)
    setCnaeCode('')
    setCnaeDescription('')

    if (cnaeDebounce.current) clearTimeout(cnaeDebounce.current)

    if (value.length < 2) {
      setCnaeOptions([])
      setCnaeOpen(false)
      return
    }

    cnaeDebounce.current = setTimeout(async () => {
      setCnaeLoading(true)
      try {
        const results = await atividadeService.getCnaeOptions(value)
        setCnaeOptions(results)
        setCnaeOpen(results.length > 0)
      } catch {
        setCnaeOptions([])
      } finally {
        setCnaeLoading(false)
      }
    }, 400)
  }

  function handleCnaeSelect(option: CnaeOption) {
    setCnaeCode(option.id)
    setCnaeDescription(option.descricao)
    setCnaeSearch(`${option.id} – ${option.descricao}`)
    setCnaeOpen(false)
    setCnaeOptions([])
  }

  function handleCnaeClear() {
    setCnaeCode('')
    setCnaeDescription('')
    setCnaeSearch('')
    setCnaeOptions([])
    setCnaeOpen(false)
  }

  function handleNext() {
    if (!name.trim()) { toast.error('Nome é obrigatório.'); return }
    if (!activityGroupId) { toast.error('Grupo de Atividade é obrigatório.'); return }
    if (!measurementUnitId) { toast.error('Unidade de Medida é obrigatória.'); return }
    if (!pollutionPotentialId) { toast.error('Potencial Poluidor é obrigatório.'); return }
    if (!geometryTypeId) { toast.error('Tipo de Geometria é obrigatório.'); return }
    onNext()
  }

  return (
    <div className="flex flex-col flex-1 min-h-0">
      <div className="flex-1 overflow-y-auto p-6 space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div className="sm:col-span-2">
            <label className={labelClass}>
              Nome <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Nome da atividade"
              className={inputClass}
            />
          </div>

          <div>
            <label className={labelClass}>
              Grupo de Atividade <span className="text-red-500">*</span>
            </label>
            <select
              value={activityGroupId}
              onChange={(e) => setActivityGroupId(Number(e.target.value))}
              className={inputClass}
            >
              <option value="">Selecione...</option>
              {activityGroups.map((g) => (
                <option key={g.id} value={g.id}>{g.name}</option>
              ))}
            </select>
          </div>

          <div>
            <label className={labelClass}>
              Unidade de Medida <span className="text-red-500">*</span>
            </label>
            <select
              value={measurementUnitId}
              onChange={(e) => setMeasurementUnitId(Number(e.target.value))}
              className={inputClass}
            >
              <option value="">Selecione...</option>
              {measurementUnits.map((u) => (
                <option key={u.id} value={u.id}>{u.name}</option>
              ))}
            </select>
          </div>

          <div>
            <label className={labelClass}>
              Potencial Poluidor <span className="text-red-500">*</span>
            </label>
            <select
              value={pollutionPotentialId}
              onChange={(e) => setPollutionPotentialId(Number(e.target.value))}
              className={inputClass}
            >
              <option value="">Selecione...</option>
              {pollutionPotentials.map((p) => (
                <option key={p.id} value={p.id}>{p.name}</option>
              ))}
            </select>
          </div>

          <div>
            <label className={labelClass}>
              Tipo de Geometria <span className="text-red-500">*</span>
            </label>
            <select
              value={geometryTypeId}
              onChange={(e) => setGeometryTypeId(Number(e.target.value))}
              className={inputClass}
            >
              <option value="">Selecione...</option>
              {geometryTypes.map((g) => (
                <option key={g.id} value={g.id}>{g.name}</option>
              ))}
            </select>
          </div>

          <div>
            <label className={labelClass}>Código</label>
            <input
              type="text"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="Código interno da atividade"
              className={inputClass}
            />
          </div>

          <div ref={cnaeRef}>
            <label className={labelClass}>CNAE</label>

            <div className="relative">
              <input
                type="text"
                value={cnaeSearch}
                onChange={(e) => handleCnaeInputChange(e.target.value)}
                onFocus={() => { if (cnaeOptions.length > 0) setCnaeOpen(true) }}
                placeholder="Digite pelo menos 2 caracteres para buscar..."
                className={inputClass}
                autoComplete="off"
              />
              {cnaeLoading && (
                <span className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 border-2 border-green-500 border-t-transparent rounded-full animate-spin" />
              )}
              {!cnaeLoading && cnaeCode && (
                <button
                  type="button"
                  onClick={handleCnaeClear}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 cursor-pointer"
                >
                  ×
                </button>
              )}
              {cnaeOpen && cnaeOptions.length > 0 && (
                <ul className="absolute z-20 w-full mt-1 bg-white border border-gray-200 rounded-lg shadow-lg max-h-56 overflow-y-auto">
                  {cnaeOptions.map((opt) => (
                    <li
                      key={opt.id}
                      onMouseDown={() => handleCnaeSelect(opt)}
                      className="px-3 py-2 text-sm text-gray-700 hover:bg-green-50 cursor-pointer"
                    >
                      <span className="font-medium text-gray-900">{opt.id}</span>
                      <span className="text-gray-500"> – {opt.descricao}</span>
                    </li>
                  ))}
                </ul>
              )}
              
            </div>
            {cnaeCode && (
              <p className="mt-1 text-xs text-gray-400">{cnaeCode} – {cnaeDescription}</p>
            )}
            <p>&nbsp; </p>
            <p className="mt-1 text-xs text-gray-400">Informe o código CNAE sem traços, barras ou caracteres especiais. </p>
            <p className="mt-1 text-xs text-gray-400">Exemplo: para o CNAE 01.11-3/01, pesquisar por 0111301.</p>
          </div>

          <div className="flex items-center gap-3 pt-1 sm:col-span-2">
            <input
              id="shapeRequired"
              type="checkbox"
              checked={shapeRequired}
              onChange={(e) => setShapeRequired(e.target.checked)}
              className="w-4 h-4 accent-green-600 cursor-pointer"
            />
            <label htmlFor="shapeRequired" className="text-sm font-medium text-gray-700 cursor-pointer">
              Arquivo Shape Obrigatório?
            </label>
          </div>
        </div>
      </div>

      <StepNav
        isFirst={isFirst}
        isLast={isLast}
        onCancel={onCancel}
        onBack={onBack}
        onNext={handleNext}
      />
    </div>
  )
}
