import { useEffect, useState } from 'react'
import { Loader2, MapPin, FileText, Zap, Map as MapIcon, ClipboardList, Pencil, Building } from 'lucide-react'
import { toast } from 'react-toastify'
import { useEmpreendimentoStore, type EnterpriseStepKey } from '@stores/empreendimento.store'
import { Wizard } from '@components/Wizard'
import type { WizardStepConfig } from '@components/Wizard'
import { enterpriseService } from '@services/enterprise.service'
import { ImovelStep } from './steps/ImovelStep'
import { DadosGeraisStep } from './steps/DadosGeraisStep'
import { AtividadesStep } from './steps/AtividadesStep'
import { ConsultasGeoStep } from './steps/ConsultasGeoStep'
import { CharacterizationStep } from './steps/CharacterizationStep'

interface EnterpriseWizardProps {
  enterpriseId?: number | null
  onSuccess: () => void
  onCancel?: () => void
}

export function EnterpriseWizard({ enterpriseId, onSuccess, onCancel }: EnterpriseWizardProps) {
  const {
    currentStep,
    setStep,
    enterpriseId: storeId,
    setEnterpriseId,
    setStep1,
    setStep2,
    setStep3,
    setStep4,
    setStep5,
    setMapaUrlCruzamento,
    reset,
  } = useEmpreendimentoStore()

  const isEdit = !!enterpriseId
  const activeId = enterpriseId ?? storeId
  const [dataLoaded, setDataLoaded] = useState(false)

  useEffect(() => {
    if (!enterpriseId) {
      reset()
      setDataLoaded(true)
      return
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    if (!enterpriseId) return
    setStep('IMOVEL')
    setEnterpriseId(enterpriseId)
    enterpriseService
      .getById(enterpriseId)
      .then((detail) => {
        setStep1({ properties: detail.properties.map((p) => ({ propertyId: p.propertyId, propertyName: p.propertyName })) })
        setStep2({
          name: detail.name,
          situacaoEmpreendimentoId: detail.situacaoEmpreendimentoId,
          nrEmpregados: detail.nrEmpregados,
          horarioInicio: detail.horarioInicio,
          horarioFim: detail.horarioFim,
          prazoImplantacaoMeses: detail.prazoImplantacaoMeses,
          areaConstruidaM2: detail.areaConstruidaM2,
          projecaoId: detail.projecaoId,
          shapefilePath: detail.shapefilePath,
          nmShapefile: detail.nmShapefile,
          areaTotalHa: detail.areaTotalHa,
          mapaUrl: detail.mapaUrl,
          participants: detail.participants.map((p) => ({
            personId: p.personId,
            personName: p.personName,
            roleId: p.roleId,
            isRequester: p.isRequester,
          })),
        })
        setStep3({ activities: detail.activities.map((a) => ({
          activityId: a.activityId,
          activityName: a.activityName,
          code: a.code,
          pollutionPotential: a.pollutionPotential,
          pollutionPotentialWeight: a.pollutionPotentialWeight,
          measurementUnit: a.measurementUnit,
          measurementUnitTypeSymbol: a.measurementUnitTypeSymbol,
          shapeRequired: a.shapeRequired,
          quantity: a.quantity,
          occupiedArea: a.occupiedArea,
          shapefilePath: a.shapefilePath,
          shapefileName: a.shapefileName,
          mapaUrl: a.mapaUrl,
          referenceSystemId: a.referenceSystemId,
          isPrimary: a.isPrimary,
          order: a.order,
        })) })
        setStep4({ regularizationDocuments: detail.regularizationDocuments.map((d) => ({ layerName: d.layerName, filePath: d.filePath })) })
        setStep5({ caracterizacao: { ...detail.caracterizacao } })
        setMapaUrlCruzamento(detail.mapaUrlCruzamento ?? null)
        setDataLoaded(true)
      })
      .catch(() => {
        toast.error('Erro ao carregar dados do empreendimento.')
        setDataLoaded(true)
      })
  }, [enterpriseId, setEnterpriseId, setStep, setStep1, setStep2, setStep3, setStep4, setStep5, setMapaUrlCruzamento])

  const steps: WizardStepConfig<EnterpriseStepKey>[] = [
    {
      key: 'IMOVEL',
      label: 'Imóvel',
      icon: MapPin,
      render: ({ onNext }) => <ImovelStep onNext={onNext} onCancel={onCancel ?? (() => {})} />,
    },
    {
      key: 'DADOS_GERAIS',
      label: 'Dados Gerais',
      icon: FileText,
      render: ({ onNext, onBack }) => <DadosGeraisStep onNext={onNext} onBack={onBack} onCancel={onCancel ?? (() => {})} />,
    },
    {
      key: 'ATIVIDADES',
      label: 'Atividades',
      icon: Zap,
      render: ({ onNext, onBack }) => <AtividadesStep onNext={onNext} onBack={onBack} onCancel={onCancel ?? (() => {})} />,
    },
    {
      key: 'CONSULTAS_GEO',
      label: 'Consultas Geo',
      icon: MapIcon,
      render: ({ onNext, onBack }) => <ConsultasGeoStep onNext={onNext} onBack={onBack} />,
    },
    {
      key: 'CARACTERIZACAO',
      label: 'Caracterização',
      icon: ClipboardList,
      render: ({ onBack }) => <CharacterizationStep onBack={onBack} onSuccess={onSuccess} />,
    },
  ]

  const header = (
    <div className="flex items-center space-x-3">
      <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${isEdit ? 'bg-amber-600' : 'bg-green-600'}`}>
        {isEdit ? <Pencil className="w-5 h-5 text-white" /> : <Building className="w-5 h-5 text-white" />}
      </div>
      <div>
        <h1 className="text-lg font-semibold text-gray-900">
          {isEdit ? 'Editar Empreendimento' : 'Novo Empreendimento'}
        </h1>
        {activeId && <p className="text-sm text-gray-500">Empreendimento #{activeId}</p>}
      </div>
    </div>
  )

  return (
    <>
      {!dataLoaded ? (
        <div className="flex items-center justify-center py-24 text-gray-500">
          <Loader2 className="w-6 h-6 animate-spin mr-2" />
          Carregando empreendimento...
        </div>
      ) : (
        <Wizard
          steps={steps}
          currentStep={currentStep}
          onStepChange={setStep}
          header={header}
        />
      )}
    </>
  )
}
