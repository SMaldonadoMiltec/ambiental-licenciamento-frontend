import { useTipoProcessoStore } from '@stores/tipoProcesso.store'
import { StepNav } from '@components/AtividadeWizard/StepNav'
import type { TipoProcessoCategory, WorkflowOption } from '@services/tipoProcesso.service'

const inputClass =
  'w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-300'
const labelClass = 'block text-sm font-medium text-gray-700 mb-1'

interface DadosGeraisStepProps {
  isFirst: boolean
  isLast: boolean
  onNext: () => void
  onBack: () => void
  onCancel: () => void
  categories: TipoProcessoCategory[]
  workflows: WorkflowOption[]
  loadingItem: boolean
}

export function DadosGeraisStep({
  isFirst,
  isLast,
  onNext,
  onBack,
  onCancel,
  categories,
  workflows,
  loadingItem,
}: DadosGeraisStepProps) {
  const {
    acronym, setAcronym,
    name, setName,
    categoryId, setCategoryId,
    description, setDescription,
    workflowId, setWorkflowId,
    emailConfirmationDeadlineDays, setEmailConfirmationDeadlineDays,
    validityPeriod, setValidityPeriod,
    timeUnit, setTimeUnit,
    pendingOfficesLimit, setPendingOfficesLimit,
  } = useTipoProcessoStore()

  if (loadingItem) {
    return (
      <div className="flex flex-col flex-1 min-h-0">
        <div className="flex items-center justify-center flex-1 min-h-40">
          <span className="w-6 h-6 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
        </div>
        <StepNav isFirst={isFirst} isLast={isLast} onCancel={onCancel} onBack={onBack} onNext={onNext} />
      </div>
    )
  }

  return (
    <div className="flex flex-col flex-1 min-h-0">
      <div className="flex-1 overflow-y-auto p-6">
        <div className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label className={labelClass}>
                Sigla <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={acronym}
                onChange={(e) => setAcronym(e.target.value)}
                placeholder="Ex: LP"
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>
                Nome <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Nome do tipo de processo"
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>
                Categoria <span className="text-red-500">*</span>
              </label>
              <select
                value={categoryId}
                onChange={(e) => setCategoryId(Number(e.target.value))}
                className={inputClass}
              >
                <option value="">Selecione...</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>{c.value}</option>
                ))}
              </select>
            </div>
            <div>
              <label className={labelClass}>
                Fluxo <span className="text-red-500">*</span>
              </label>
              <select
                value={workflowId}
                onChange={(e) => setWorkflowId(e.target.value ? Number(e.target.value) : '')}
                className={inputClass}
              >
                <option value="">Nenhum</option>
                {workflows.map((w) => (
                  <option key={w.id} value={w.id}>{w.name}</option>
                ))}
              </select>
            </div>
          </div>
          <div>
            <label className={labelClass}>Descrição</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
              placeholder="Descrição do tipo de processo..."
              className={inputClass}
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label className={labelClass}>
                Prazo de Validade <span className="text-red-500">*</span>
              </label>
              <input
                type="number"
                min={0}
                value={validityPeriod}
                onChange={(e) => setValidityPeriod(e.target.value ? Number(e.target.value) : '')}
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>
                Unidade de Tempo <span className="text-red-500">*</span>
              </label>
              <select
                value={timeUnit}
                onChange={(e) => setTimeUnit(e.target.value)}
                className={inputClass}
              >
                <option value="Dias">Dias</option>
                <option value="Meses">Meses</option>
                <option value="Anos">Anos</option>
              </select>
            </div>
            <div>
              <label className={labelClass}>Prazo para confirmação do recebimento de e-mail (dias)</label>
              <input
                type="number"
                min={0}
                value={emailConfirmationDeadlineDays}
                onChange={(e) => setEmailConfirmationDeadlineDays(e.target.value ? Number(e.target.value) : '')}
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>
                Limite de Ofícios Pendentes <span className="text-red-500">*</span>
              </label>
              <input
                type="number"
                min={0}
                value={pendingOfficesLimit}
                onChange={(e) => setPendingOfficesLimit(e.target.value ? Number(e.target.value) : '')}
                className={inputClass}
              />
            </div>
          </div>
        </div>
      </div>
      <StepNav isFirst={isFirst} isLast={isLast} onCancel={onCancel} onBack={onBack} onNext={onNext} />
    </div>
  )
}
