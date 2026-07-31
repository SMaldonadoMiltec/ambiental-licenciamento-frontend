import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Settings, Layers, CheckSquare, Pencil } from 'lucide-react'
import axios from 'axios'
import { toast } from 'react-toastify'
import { Wizard } from '@components/Wizard'
import type { WizardStepConfig } from '@components/Wizard'
import { useFormItem } from '@hooks/useFormItem'
import { tipoProcessoService } from '@services/tipoProcesso.service'
import type {
  TipoProcessoCategory,
  WorkflowOption,
  TipoProcessoDependency,
  TipoProcessoFormData,
} from '@services/tipoProcesso.service'
import { useTipoProcessoStore } from '@stores/tipoProcesso.store'
import type { TipoProcessoStep } from '@stores/tipoProcesso.store'
import { ROUTES } from '@constants/routes'
import { DadosGeraisStep } from './steps/DadosGeraisStep'
import { DependenciasStep } from './steps/DependenciasStep'
import { DeterminantesStep } from './steps/DeterminantesStep'

interface TipoProcessoWizardProps {
  processTypeId?: number
}

export function TipoProcessoWizard({ processTypeId }: TipoProcessoWizardProps) {
  const navigate = useNavigate()
  const [saving, setSaving] = useState(false)
  const [categories, setCategories] = useState<TipoProcessoCategory[]>([])
  const [workflows, setWorkflows] = useState<WorkflowOption[]>([])
  const [allDeps, setAllDeps] = useState<TipoProcessoDependency[]>([])

  const {
    currentStep,
    setStep,
    acronym,
    name,
    categoryId,
    description,
    workflowId,
    defaultDeadlineDays,
    complianceDeadlineDays,
    emailConfirmationDeadlineDays,
    validityPeriod,
    timeUnit,
    pendingOfficesLimit,
    selectedDeps,
    selectedDocs,
    selectedDets,
    loadFromItem,
    reset,
  } = useTipoProcessoStore()

  const { id, isEditing, loadingItem } = useFormItem({
    fetcher: tipoProcessoService.getById,
    onLoad: loadFromItem,
    fallbackRoute: ROUTES.ADMINISTRACAO.TIPO_PROCESSO.LIST,
  })

  useEffect(() => {
    tipoProcessoService.getCategories().then(setCategories).catch(() => {})
    tipoProcessoService.getWorkflows().then(setWorkflows).catch(() => {})
    tipoProcessoService.getDependencies(id).then(setAllDeps).catch(() => {})
  }, [id])

  useEffect(() => {
    return () => { reset() }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  function handleCancel() {
    navigate(ROUTES.ADMINISTRACAO.TIPO_PROCESSO.LIST)
  }

  function validateStep1() {
    if (!acronym.trim()) { toast.error('Sigla é obrigatória.'); return false }
    if (!name.trim()) { toast.error('Nome é obrigatório.'); return false }
    if (categoryId === '' || categoryId === null || categoryId === undefined) { toast.error('Categoria é obrigatória.'); return false }
    if (workflowId === '' || workflowId === null || workflowId === undefined) { toast.error('Fluxo é obrigatório.'); return false }
    if (validityPeriod === '' || validityPeriod === null || validityPeriod === undefined) { toast.error('Prazo de Validade é obrigatório.'); return false }
    if (!timeUnit) { toast.error('Unidade de Tempo é obrigatória.'); return false }
    if (pendingOfficesLimit === '' || pendingOfficesLimit === null || pendingOfficesLimit === undefined) { toast.error('Limite de Ofícios Pendentes é obrigatório.'); return false }
    return true
  }

  async function handleSave() {
    if (!validateStep1()) { setStep('DADOS_GERAIS'); return }

    const body: TipoProcessoFormData = {
      acronym: acronym.trim(),
      name: name.trim(),
      categoryId: categoryId as number,
      description: description.trim() || undefined,
      workflowId: workflowId !== '' ? (workflowId as number) : null,
      defaultDeadlineDays: defaultDeadlineDays !== '' ? (defaultDeadlineDays as number) : null,
      complianceDeadlineDays: complianceDeadlineDays !== '' ? (complianceDeadlineDays as number) : null,
      emailConfirmationDeadlineDays: emailConfirmationDeadlineDays !== '' ? (emailConfirmationDeadlineDays as number) : null,
      validityPeriod: validityPeriod !== '' ? (validityPeriod as number) : null,
      timeUnit: timeUnit || null,
      pendingOfficesLimit: pendingOfficesLimit !== '' ? (pendingOfficesLimit as number) : null,
      dependencies: selectedDeps.map((d) => d.id),
      documents: selectedDocs.map((d) => ({ id: d.id, required: d.required })),
      determinants: selectedDets.map((d) => d.id),
    }

    setSaving(true)
    try {
      if (isEditing) {
        const res = await tipoProcessoService.update(id!, body)
        toast.success(res.message)
      } else {
        const res = await tipoProcessoService.create(body)
        toast.success(res.message)
      }
      navigate(ROUTES.ADMINISTRACAO.TIPO_PROCESSO.LIST)
    } catch (err) {
      const message = axios.isAxiosError(err)
        ? (err.response?.data?.message ?? 'Erro ao salvar. Tente novamente.')
        : 'Erro ao salvar. Tente novamente.'
      toast.error(message)
    } finally {
      setSaving(false)
    }
  }

  const header = (
    <div className="flex items-center gap-3">
      <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${isEditing ? 'bg-amber-600' : 'bg-blue-600'}`}>
        {isEditing
          ? <Pencil className="w-5 h-5 text-white" />
          : <Settings className="w-5 h-5 text-white" />}
      </div>
      <h1 className="text-lg font-semibold text-gray-900">
        {isEditing ? 'Editar Tipo de Processo' : 'Novo Tipo de Processo'}
      </h1>
    </div>
  )

  const steps: WizardStepConfig<TipoProcessoStep>[] = [
    {
      key: 'DADOS_GERAIS',
      label: 'Dados Gerais',
      icon: Settings,
      render: ({ onNext, onBack, isFirst, isLast }) => (
        <DadosGeraisStep
          isFirst={isFirst}
          isLast={isLast}
          onNext={() => { if (validateStep1()) onNext() }}
          onBack={onBack}
          onCancel={handleCancel}
          categories={categories}
          workflows={workflows}
          loadingItem={loadingItem}
        />
      ),
    },
    {
      key: 'DEPENDENCIAS',
      label: 'Dependências',
      icon: Layers,
      render: ({ onNext, onBack, isFirst, isLast }) => (
        <DependenciasStep
          isFirst={isFirst}
          isLast={isLast}
          onNext={onNext}
          onBack={onBack}
          onCancel={handleCancel}
          allDeps={allDeps}
        />
      ),
    },
    {
      key: 'DETERMINANTES',
      label: 'Determinantes/Documentos',
      icon: CheckSquare,
      render: ({ onBack, isFirst, isLast }) => (
        <DeterminantesStep
          isFirst={isFirst}
          isLast={isLast}
          onNext={handleSave}
          onBack={onBack}
          onCancel={handleCancel}
          saving={saving}
        />
      ),
    },
  ]

  // suppress unused warning — processTypeId is resolved via useFormItem internally
  void processTypeId

  return (
    <Wizard
      steps={steps}
      currentStep={currentStep}
      onStepChange={setStep}
      header={header}
      contentClassName="min-h-120"
    />
  )
}
