import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { FileText, Layers, Settings, Pencil } from 'lucide-react'
import { toast } from 'react-toastify'
import axios from 'axios'
import { Wizard } from '@components/Wizard'
import type { WizardStepConfig } from '@components/Wizard'
import { atividadeService } from '@services/atividade.service'
import { activityGroupService } from '@services/activityGroup.service'
import { unidadeMedidaService } from '@services/unidadeMedida.service'
import { potencialPoluidorService } from '@services/potencialPoluidor.service'
import { porteEmpreendimentoService } from '@services/porteEmpreendimento.service'
import { tipoProcessoService } from '@services/tipoProcesso.service'
import { ROUTES } from '@constants/routes'
import { useAtividadeStore } from '@stores/atividade.store'
import type { AtividadeStep } from '@stores/atividade.store'
import type { ActivityGroupSimpleResponse } from '@interfaces/pages/activityGroup.interface'
import type { MeasurementUnitResponse } from '@interfaces/pages/unidadeMedida.interface'
import type { PollutionPotentialResponse } from '@interfaces/pages/potencialPoluidor.interface'
import type { EnterpriseSizeResponse } from '@interfaces/pages/porteEmpreendimento.interface'
import type { GeometryTypeOption, ActivityCreateRequest } from '@interfaces/pages/atividade.interface'
import type { TipoProcessoListItem, DocumentOption, DeterminantOption } from '@services/tipoProcesso.service'
import { DadosGeraisStep } from './steps/DadosGeraisStep'
import { PortesStep } from './steps/PortesStep'
import { TipoProcessoStep } from './steps/TipoProcessoStep'


interface AtividadeWizardProps {
  activityId?: number
  onSuccess: () => void
}


export function AtividadeWizard({ activityId, onSuccess }: AtividadeWizardProps) {
  const navigate = useNavigate()
  const { currentStep, setStep, loadFromItem, reset, genKey, setSizes, setProcessTypeRows } =
    useAtividadeStore()

  const isEditing = !!activityId

  const [loadingItem, setLoadingItem] = useState(isEditing)
  const [saving, setSaving] = useState(false)

  const [activityGroups, setActivityGroups] = useState<ActivityGroupSimpleResponse[]>([])
  const [measurementUnits, setMeasurementUnits] = useState<MeasurementUnitResponse[]>([])
  const [pollutionPotentials, setPollutionPotentials] = useState<PollutionPotentialResponse[]>([])
  const [geometryTypes, setGeometryTypes] = useState<GeometryTypeOption[]>([])
  const [enterpriseSizes, setEnterpriseSizes] = useState<EnterpriseSizeResponse[]>([])
  const [processTypeOptions, setProcessTypeOptions] = useState<TipoProcessoListItem[]>([])
  const [allDocumentOptions, setAllDocumentOptions] = useState<DocumentOption[]>([])
  const [allDeterminantOptions, setAllDeterminantOptions] = useState<DeterminantOption[]>([])


  useEffect(() => {
    reset()
    if (!activityId) return

    setLoadingItem(true)
    atividadeService
      .getById(activityId)
      .then(async (item) => {
        loadFromItem(item)
        setProcessTypeRows((prev) =>
          prev.map((row) => {
            if (row.processTypeId === 0) return row
            const opt = processTypeOptions.find((p) => p.id === row.processTypeId)
            return opt ? { ...row, processTypeName: opt.name } : row
          })
        )
        const preloads = await Promise.all(
          item.processTypes.map((pt) =>
            atividadeService
              .getProcessTypePreload(pt.processTypeId)
              .then((p) => ({
                processTypeId: pt.processTypeId,
                docs: new Set(p.documents.map((d) => d.id)),
                dets: new Set(p.determinants.map((d) => d.id)),
              }))
              .catch(() => ({
                processTypeId: pt.processTypeId,
                docs: new Set<number>(),
                dets: new Set<number>(),
              }))
          )
        )
        
        setProcessTypeRows((prev) => {
          const correctedRows = prev.map((row) => {
            const preload = preloads.find((p) => p.processTypeId === row.processTypeId)
            if (!preload) return row
            return {
              ...row,
              documents: row.documents.map((d) => ({ ...d, isPreloaded: preload.docs.has(d.id) })),
              studyTypes: row.studyTypes.map((s) => ({ ...s, isPreloaded: preload.docs.has(s.id) })),
              determinants: row.determinants.map((d) => ({ ...d, isPreloaded: preload.dets.has(d.id) })),
            }
          })
          
          const store = useAtividadeStore.getState()
          correctedRows.forEach((row) => {
            if (row.processTypeId > 0) {
              store.originalItemsByPtId[row.processTypeId] = {
                documents: row.documents,
                studyTypes: row.studyTypes,
                determinants: row.determinants,
              }
            }
          })
          
          return correctedRows
        })
      })
      .catch(() => {
        toast.error('Não foi possível carregar o registro.')
        navigate(ROUTES.ADMINISTRACAO.ATIVIDADES.LIST)
      })
      .finally(() => setLoadingItem(false))
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activityId])


  useEffect(() => {
    activityGroupService.search({}).then((r) => setActivityGroups(r.data)).catch(() => {})
    unidadeMedidaService.search({}).then((r) => setMeasurementUnits(r.data)).catch(() => {})
    potencialPoluidorService.search({}).then((r) => setPollutionPotentials(r.data)).catch(() => {})
    atividadeService.getGeometryTypes().then(setGeometryTypes).catch(() => {})

    porteEmpreendimentoService.search({}).then((r) => {
      setEnterpriseSizes(r.data)
      if (!isEditing && r.data.length > 0) {
        setSizes([{ _key: genKey(), enterpriseSizeId: 0, rangeStart: null, rangeEnd: null }])
      }
    }).catch(() => {})

    tipoProcessoService.search({}).then((r) => {
      setProcessTypeOptions(r.data)
      if (!isEditing) {
        setProcessTypeRows([
          { _key: genKey(), processTypeId: 0, processTypeName: '', documents: [], studyTypes: [], determinants: [] },
        ])
      } else {
        setProcessTypeRows((prev) =>
          prev.map((row) => {
            if (row.processTypeId === 0) return row
            const opt = r.data.find((p) => p.id === row.processTypeId)
            return opt ? { ...row, processTypeName: opt.name } : row
          })
        )
      }
    }).catch(() => {})

    Promise.all([
      tipoProcessoService.searchDocuments(),
      tipoProcessoService.searchDeterminants(),
    ]).then(([docsRes, detsRes]) => {
      setAllDocumentOptions(docsRes.data)
      setAllDeterminantOptions(detsRes.data)
    }).catch(() => {})
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  async function handleSave() {
    const {
      name, activityGroupId, measurementUnitId, pollutionPotentialId,
      shapeRequired, geometryTypeId, code, cnaeCode, cnaeDescription, sizes, processTypeRows,
    } = useAtividadeStore.getState()

    if (!name.trim()) {
      setStep('DADOS_GERAIS')
      toast.error('Nome é obrigatório.')
      return
    }
    for (const s of sizes) {
      if (s.rangeStart !== null && s.rangeEnd !== null && s.rangeEnd <= s.rangeStart) {
        setStep('PORTES')
        toast.error('A faixa final deve ser maior que a faixa inicial.')
        return
      }
    }
    const completeSizes = sizes.filter((s) => s.rangeStart !== null && s.rangeEnd !== null)
    for (let i = 0; i < completeSizes.length; i++) {
      for (let j = i + 1; j < completeSizes.length; j++) {
        const a = completeSizes[i]
        const b = completeSizes[j]
        if (a.rangeStart! <= b.rangeEnd! && b.rangeStart! <= a.rangeEnd!) {
          setStep('PORTES')
          toast.error('A faixa informada já está contemplada em outro porte desta atividade. Ajuste os valores de Faixa Inicial e Faixa Final para continuar.')
          return
        }
      }
    }
    if (processTypeRows.some((r) => r.processTypeId === 0)) {
      setStep('TIPO_PROCESSO')
      toast.error('Selecione o tipo de processo em todas as linhas ou remova as linhas sem seleção.')
      return
    }

    const body: ActivityCreateRequest = {
      name: name.trim(),
      activityGroupId: activityGroupId as number,
      measurementUnitId: measurementUnitId as number,
      pollutionPotentialId: pollutionPotentialId as number,
      shapeRequired,
      geometryTypeId: geometryTypeId as number,
      code: code || null,
      cnaeCode: cnaeCode || null,
      cnaeDescription: cnaeDescription || null,
      sizes: sizes.map((s) => ({
        enterpriseSizeId: s.enterpriseSizeId,
        rangeStart: s.rangeStart,
        rangeEnd: s.rangeEnd,
      })),
      processTypes: processTypeRows.map((r) => ({ processTypeId: r.processTypeId })),
      documents: processTypeRows.flatMap((r) => [
        ...r.documents.map((d) => ({
          documentId: d.id,
          isRequired: d.required,
          processTypeId: r.processTypeId,
        })),
        ...r.studyTypes.map((s) => ({
          documentId: s.id,
          isRequired: s.required,
          processTypeId: r.processTypeId,
        })),
      ]),
      determinants: processTypeRows.flatMap((r) =>
        r.determinants.map((d) => ({
          determinantId: d.id,
          processTypeId: r.processTypeId,
        }))
      ),
    }

    setSaving(true)
    try {
      if (isEditing) {
        const res = await atividadeService.update(activityId!, body)
        toast.success(res.message)
      } else {
        const res = await atividadeService.create(body)
        toast.success(res.message)
      }
      onSuccess()
    } catch (err) {
      const message = axios.isAxiosError(err)
        ? (err.response?.data?.message ?? 'Erro ao salvar. Tente novamente.')
        : 'Erro ao salvar. Tente novamente.'
      toast.error(message)
    } finally {
      setSaving(false)
    }
  }


  function handleCancel() {
    navigate(ROUTES.ADMINISTRACAO.ATIVIDADES.LIST)
  }


  const header = (
    <div className="flex items-center gap-3">
      <div
        className={`w-8 h-8 rounded-lg flex items-center justify-center ${
          isEditing ? 'bg-amber-600' : 'bg-green-600'
        }`}
      >
        {isEditing ? (
          <Pencil className="w-5 h-5 text-white" />
        ) : (
          <FileText className="w-5 h-5 text-white" />
        )}
      </div>
      <h1 className="text-lg font-semibold text-gray-900">
        {isEditing ? 'Editar Atividade' : 'Nova Atividade'}
      </h1>
    </div>
  )


  const steps: WizardStepConfig<AtividadeStep>[] = [
    {
      key: 'DADOS_GERAIS',
      label: 'Dados Gerais',
      icon: FileText,
      render: ({ onNext, onBack, isFirst, isLast }) => (
        <DadosGeraisStep
          isFirst={isFirst}
          isLast={isLast}
          onNext={onNext}
          onBack={onBack}
          onCancel={handleCancel}
          activityGroups={activityGroups}
          measurementUnits={measurementUnits}
          pollutionPotentials={pollutionPotentials}
          geometryTypes={geometryTypes}
        />
      ),
    },
    {
      key: 'PORTES',
      label: 'Portes',
      icon: Layers,
      render: ({ onNext, onBack, isFirst, isLast }) => (
        <PortesStep
          isFirst={isFirst}
          isLast={isLast}
          onNext={onNext}
          onBack={onBack}
          onCancel={handleCancel}
          enterpriseSizes={enterpriseSizes}
        />
      ),
    },
    {
      key: 'TIPO_PROCESSO',
      label: 'Tipo de Processo',
      icon: Settings,
      render: ({ onBack, isFirst, isLast }) => (
        <TipoProcessoStep
          isFirst={isFirst}
          isLast={isLast}
          onSave={handleSave}
          onBack={onBack}
          onCancel={handleCancel}
          saving={saving}
          processTypeOptions={processTypeOptions}
          allDocumentOptions={allDocumentOptions}
          allDeterminantOptions={allDeterminantOptions}
        />
      ),
    },
  ]


  if (loadingItem) {
    return (
      <div className="flex items-center justify-center min-h-64">
        <span className="w-8 h-8 border-2 border-green-500 border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  return (
    <Wizard
      steps={steps}
      currentStep={currentStep}
      onStepChange={setStep}
      header={header}
    />
  )
}
