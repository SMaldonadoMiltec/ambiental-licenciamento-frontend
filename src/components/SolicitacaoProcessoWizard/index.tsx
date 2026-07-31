import { useEffect } from 'react'
import { FileText, FileCheck, Building, Users, Upload, Pencil } from 'lucide-react'
import { toast } from 'react-toastify'
import { useInscricaoStore, type StepKey } from '@stores/inscricao.store'
import { Wizard } from '@components/Wizard'
import type { WizardStepConfig } from '@components/Wizard'
import { processRequestService, type GetCurrentStateResponse } from '@services/processRequest.service'
import { TipoLicencaStep } from './steps/TipoLicencaStep'
import { EmpreendimentoStep } from './steps/EmpreendimentoStep'
import { ParticipantesStep } from './steps/ParticipantesStep'
import { DocumentosStep } from './steps/DocumentosStep'
import { RevisaoStep } from './steps/RevisaoStep'

interface SolicitacaoProcessoWizardProps {
  processoId?: number | null
  onSuccess: () => void
  onCancel: () => void
}

export function SolicitacaoProcessoWizard({ processoId, onSuccess, onCancel }: SolicitacaoProcessoWizardProps) {
  const {
    currentStep,
    setStep,
    processoId: storeProcessoId,
    setProcessoId,
    setTipoLicenca,
    setLicencaAnterior,
    setEmpreendimento,
    setHydrated,
    reset,
  } = useInscricaoStore()

  const isEdit = !!processoId
  const activeProcessoId = processoId ?? storeProcessoId

  useEffect(() => {
    if (!processoId) {
      reset()
      return
    }

    setProcessoId(processoId)
    processRequestService
      .getCurrentState(processoId)
      .then((state: GetCurrentStateResponse) => {
        if (!state.isEditable) {
          toast.warning('Esta solicitação não pode ser editada. Apenas solicitações com situação Incompleto podem ser alteradas.')
          onCancel()
          return
        }
        const { licenseStep, enterpriseStep } = state
        setTipoLicenca(licenseStep.licenseTypeId, '')
        setLicencaAnterior({
          possui: licenseStep.hasPreviousLicense,
          numeroLicenca: licenseStep.numeroLicencaAnterior ?? '',
          validade: licenseStep.dataValidadeAnterior
            ? licenseStep.dataValidadeAnterior.substring(0, 10)
            : '',
          orgaoEmissor: licenseStep.orgaoEmissorAnterior ?? '',
        })
        if (enterpriseStep?.enterpriseId) {
          setEmpreendimento({
            id: enterpriseStep.enterpriseId,
            name: enterpriseStep.enterpriseName ?? '',
            isEligible: true,
            blockReason: null,
          })
        }
        setHydrated(true)
      })
      .catch(() => toast.error('Erro ao carregar estado da solicitação.'))
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [processoId])

  const steps: WizardStepConfig<StepKey>[] = [
    {
      key: 'TIPO_LICENCA',
      label: 'Licença Solicitada',
      icon: FileText,
      render: ({ onNext }) => <TipoLicencaStep onNext={onNext} onCancel={onCancel} />,
    },
    {
      key: 'EMPREENDIMENTO',
      label: 'Empreendimento',
      icon: Building,
      render: ({ onNext, onBack }) => <EmpreendimentoStep onNext={onNext} onBack={onBack} onCancel={onCancel} />,
    },
    {
      key: 'PARTICIPANTES',
      label: 'Partícipes',
      icon: Users,
      render: ({ onNext, onBack }) => <ParticipantesStep onNext={onNext} onBack={onBack} onCancel={onCancel} />,
    },
    {
      key: 'DOCUMENTACAO',
      label: 'Documentos',
      icon: Upload,
      render: ({ onNext, onBack }) => <DocumentosStep onNext={onNext} onBack={onBack} onCancel={onCancel} />,
    },
    {
      key: 'REVISAO',
      label: 'Revisão',
      icon: FileCheck,
      render: ({ onBack }) => <RevisaoStep onBack={onBack} onSuccess={onSuccess} onCancel={onCancel} />,
    },
  ]

  const header = (
    <div className="flex items-center space-x-3">
      <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${isEdit ? 'bg-amber-600' : 'bg-green-600'}`}>
        {isEdit ? <Pencil className="w-5 h-5 text-white" /> : <FileText className="w-5 h-5 text-white" />}
      </div>
      <div>
        <h1 className="text-lg font-semibold text-gray-900">
          {isEdit ? 'Editar Solicitação' : 'Nova Solicitação'}
        </h1>
        {activeProcessoId && (
          <p className="text-sm text-gray-500">Processo #{activeProcessoId}</p>
        )}
      </div>
    </div>
  )

  const footer = activeProcessoId ? (
    <div className="bg-white border border-gray-200 rounded-lg shadow-lg p-3">
      <div className="flex items-center space-x-2 text-sm">
        <div className="w-2 h-2 bg-green-500 rounded-full" />
        <span className="text-gray-600">Processo ativo:</span>
        <span className="font-medium text-gray-900">#{activeProcessoId}</span>
      </div>
    </div>
  ) : undefined

  return (
    <Wizard
      steps={steps}
      currentStep={currentStep}
      onStepChange={setStep}
      header={header}
      footer={footer}
    />
  )
}
