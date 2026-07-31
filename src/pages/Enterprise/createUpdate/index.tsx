import { useNavigate, useParams } from 'react-router-dom'
import { EnterpriseWizard } from '@components/EnterpriseWizard'
import { useEmpreendimentoStore } from '@stores/empreendimento.store'
import { ROUTES } from '@constants/routes'

export default function EnterpriseForm() {
  const navigate = useNavigate()
  const { id } = useParams<{ id: string }>()
  const enterpriseId = id ? Number(id) : undefined
  const { reset } = useEmpreendimentoStore()

  function handleSuccess() {
    reset()
    navigate(ROUTES.LICENCIAMENTO.EMPREENDIMENTOS.LIST)
  }

  function handleCancel() {
    reset()
    navigate(ROUTES.LICENCIAMENTO.EMPREENDIMENTOS.LIST)
  }

  return (
    <div className="content-area p-3 sm:p-4 lg:p-6 space-y-6">
      <EnterpriseWizard
        enterpriseId={enterpriseId}
        onSuccess={handleSuccess}
        onCancel={handleCancel}
      />
    </div>
  )
}