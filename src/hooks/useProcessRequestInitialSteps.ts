import { useState, useMemo, useEffect } from 'react'
import { useInscricaoStore } from '@stores/inscricao.store'
import {
  processRequestService,
  type CreateLicenseStepBody,
} from '@services/processRequest.service'
import { isLicencaAnteriorValid } from '@business/solicitacaoProcesso/licencaAnterior.business'
import { useDirtyTracking } from '@hooks/useDirtyTracking'

export function useProcessRequestInitialSteps() {
  const tipoLicencaId = useInscricaoStore((s) => s.tipoLicencaId)
  const licencaAnterior = useInscricaoStore((s) => s.licencaAnterior)
  const empreendimentoId = useInscricaoStore((s) => s.empreendimento?.id ?? null)
  const isHydrated = useInscricaoStore((s) => s.isHydrated)

  const snapshot = useMemo(
    () => ({ tipoLicencaId, licencaAnterior, empreendimentoId }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [tipoLicencaId, JSON.stringify(licencaAnterior), empreendimentoId],
  )

  const { isDirty, resetSnapshot } = useDirtyTracking(snapshot)

  // Em modo edição, o store é preenchido de forma assíncrona pelo wizard.
  // Quando a hidratação termina, o snapshot precisa ser resetado para o
  // estado do servidor para que isDirty reflita mudanças reais do usuário.
  useEffect(() => {
    if (isHydrated) resetSnapshot()
  }, [isHydrated, resetSnapshot])
  const [savingInitialSteps, setSavingInitialSteps] = useState(false)

  async function saveInitialSteps(): Promise<number> {
    const store = useInscricaoStore.getState()
    if (
      !store.tipoLicencaId ||
      !store.empreendimento ||
      !isLicencaAnteriorValid(store.licencaAnterior)
    ) {
      throw new Error('Licença e empreendimento devem estar preenchidos antes do salvamento.')
    }

    const hasPreviousLicense = store.licencaAnterior.possui
    const licenseStep: CreateLicenseStepBody = {
      licenseTypeId: store.tipoLicencaId,
      previousLicense:
        hasPreviousLicense && store.licencaAnterior.numeroLicenca.trim()
          ? {
              numeroLicenca: store.licencaAnterior.numeroLicenca.trim(),
              validade: store.licencaAnterior.validade || null,
              orgaoEmissor: store.licencaAnterior.orgaoEmissor.trim() || null,
            }
          : null,
    }

    setSavingInitialSteps(true)
    try {
      let processRequestId = store.processoId
      let operationId = store.operationId

      if (!processRequestId) {
        const created = await processRequestService.createLicenseStep(
          licenseStep,
          hasPreviousLicense,
        )
        processRequestId = created.data.processRequestId
        operationId = created.operationId ?? null
        store.setProcessoId(processRequestId)
        if (operationId) store.setOperationId(operationId)
      } else {
        await processRequestService.saveStep(
          processRequestId,
          { step: 1, licenseStep },
          operationId,
          hasPreviousLicense,
        )
      }

      await processRequestService.saveStep(
        processRequestId,
        { step: 2, enterpriseStep: { enterpriseId: store.empreendimento.id } },
        operationId,
      )

      resetSnapshot()
      return processRequestId
    } finally {
      setSavingInitialSteps(false)
    }
  }

  return { saveInitialSteps, savingInitialSteps, isDirty }
}
