import { useState, useEffect, useRef, useMemo } from 'react'
import {
  Users,
  Building2,
  Search,
  Plus,
  Trash2,
  ArrowLeft,
  ArrowRight,
  AlertTriangle,
  X,
} from 'lucide-react'
import { toast } from 'react-toastify'
import { useInscricaoStore, type Participe } from '@stores/inscricao.store'
import { processRequestService, type ParticipantRole } from '@services/processRequest.service'
import { useDirtyTracking } from '@hooks/useDirtyTracking'
import { SaveProgressButton } from '@components/SaveProgressButton'
import { CancelButton } from '@components/CancelButton'
import {
  isDuplicateParticipe,
  isDocumentoCompleto,
} from '@business/solicitacaoProcesso/participes.business'
import { maskCpfCnpj } from '@utils/format'
import { getApiError } from '@utils/error'

interface ParticipantesStepProps {
  onNext: () => void
  onBack: () => void
  onCancel: () => void
}

const ROLE_BADGE: Record<number, string> = {
  1: 'bg-blue-100 text-blue-800',
  2: 'bg-green-100 text-green-800',
  3: 'bg-purple-100 text-purple-800',
}

const ROLE_BORDER: Record<number, string> = {
  1: 'border-l-blue-400',
  2: 'border-l-green-400',
  3: 'border-l-purple-400',
}

export function ParticipantesStep({ onNext, onBack, onCancel }: ParticipantesStepProps) {
  const { processoId, operationId, participes, setParticipes, addParticipe, removeParticipe } =
    useInscricaoStore()

  const [loadingEnterprise, setLoadingEnterprise] = useState(false)
  const [roles, setRoles] = useState<ParticipantRole[]>([])

  // Dirty tracking: acompanha apenas os partícipes da solicitação (editáveis)
  const requestSnapshot = useMemo(
    () =>
      participes
        .filter((p) => !p.fromEnterprise)
        .map((p) => ({ personId: p.personId, roleId: p.roleId }))
        .sort((a, b) => a.personId - b.personId || a.roleId - b.roleId),
    [participes],
  )
  const { isDirty, resetSnapshot } = useDirtyTracking(requestSnapshot)
  // Reset do snapshot após a carga inicial do servidor
  const justLoadedRef = useRef(false)
  useEffect(() => {
    if (!loadingEnterprise && justLoadedRef.current) {
      resetSnapshot()
      justLoadedRef.current = false
    }
  }, [loadingEnterprise, resetSnapshot])

  // Estado do painel "Adicionar"
  const [showPanel, setShowPanel] = useState(false)
  const [docQuery, setDocQuery] = useState('')
  const [searching, setSearching] = useState(false)
  const [foundPerson, setFoundPerson] = useState<{ personId: number; name: string; document: string } | null>(null)
  const [roleId, setRoleId] = useState<number | null>(null)
  const [saving, setSaving] = useState(false)
  const [validating, setValidating] = useState(false)

  const temRequerente = participes.some((p) => roles.find((r) => r.id === p.roleId)?.isRequerente === true)

  const enterpriseParticipes = participes
    .map((p, i) => ({ ...p, idx: i }))
    .filter((p) => p.fromEnterprise)

  const requestParticipes = participes
    .map((p, i) => ({ ...p, idx: i }))
    .filter((p) => !p.fromEnterprise)

  // Carregar papéis disponíveis para adicionar ao montar
  useEffect(() => {
    processRequestService
      .getParticipantRoles()
      .then((loaded) => {
        setRoles(loaded)
        const firstSelectable = loaded.find((r) => !r.isRequerente)
        if (firstSelectable) setRoleId(firstSelectable.id)
      })
      .catch(() => toast.error('Erro ao carregar papéis disponíveis.'))
  }, [])

  // Carregar partícipes vinculados ao empreendimento ao montar
  useEffect(() => {
    if (!processoId) return
    setLoadingEnterprise(true)
    justLoadedRef.current = true
    processRequestService
      .getEnterpriseParticipants(processoId)
      .then((res) => {
        const fromEnterprise: Participe[] = res.enterpriseParticipants.map((ep) => ({
          personId: ep.personId,
          roleId: ep.roleId,
          name: ep.name,
          document: ep.document,
          roleName: ep.roleName,
          fromEnterprise: true,
        }))
        const fromRequest: Participe[] = res.requestParticipants.map((rp) => ({
          personId: rp.personId,
          roleId: rp.roleId,
          name: rp.name,
          document: rp.document,
          roleName: rp.roleName,
          fromEnterprise: false,
        }))
        // Mesclar sem duplicar o que já existe na store
        const existing = participes.filter(
          (p) => !fromEnterprise.some((e) => e.personId === p.personId && e.roleId === p.roleId) &&
            !fromRequest.some((r) => r.personId === p.personId && r.roleId === p.roleId),
        )
        setParticipes([...fromEnterprise, ...fromRequest, ...existing])
      })
      .catch(() => toast.error('Erro ao carregar partícipes do empreendimento.'))
      .finally(() => setLoadingEnterprise(false))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [processoId])

  function resetPanel() {
    setDocQuery('')
    setFoundPerson(null)
    setRoleId(roles[0]?.id ?? null)
    setShowPanel(false)
  }

  async function handleSearch(docValue?: string) {
    const query = docValue !== undefined ? docValue : docQuery
    if (!isDocumentoCompleto(query)) {
      toast.warning('Informe o número completo do documento (CPF com 11 dígitos ou CNPJ com 14 dígitos).')
      return
    }
    const clean = query.replace(/\D/g, '')
    setSearching(true)
    setFoundPerson(null)
    try {
      const person = await processRequestService.searchParticipant(clean)
      if (person) {
        setFoundPerson(person)
      } else {
        toast.warning('Pessoa não encontrada. Verifique o documento informado.')
      }
    } catch (err) {
      toast.warning(getApiError(err, 'Pessoa não encontrada. Verifique o documento informado.'))
    } finally {
      setSearching(false)
    }
  }

  async function handleAdd() {
    if (!foundPerson || roleId === null) return
    const roleName = roles.find((r) => r.id === roleId)?.name ?? `Papel ${roleId}`
    const participe: Participe = {
      personId: foundPerson.personId,
      roleId,
      name: foundPerson.name,
      document: foundPerson.document,
      roleName,
      fromEnterprise: false,
    }
    if (isDuplicateParticipe(participes, participe)) {
      toast.warning('Este partícipe já foi adicionado com o mesmo papel nesta solicitação.')
      return
    }
    if (roles.find((r) => r.id === roleId)?.isProcurador && processoId) {
      setValidating(true)
      try {
        const result = await processRequestService.validateProcurador(processoId, foundPerson.personId)
        if (!result.isValid) {
          toast.error(result.message ?? 'O procurador não possui vínculo cadastrado com o requerente do empreendimento.')
          return
        }
      } catch {
        toast.error('Erro ao validar o vínculo do procurador. Tente novamente.')
        return
      } finally {
        setValidating(false)
      }
    }
    addParticipe(participe)
    resetPanel()
    toast.success(`${roleName} adicionado com sucesso.`)
  }

  async function saveParticipants() {
    if (!processoId) return
    setSaving(true)
    try {
      const payload = {
        step: 3,
        participantsStep: {
          participants: participes
            .filter((p) => !p.fromEnterprise)
            .map((p) => ({ personId: p.personId, roleId: p.roleId })),
        },
      }
      const res = await processRequestService.saveStep(
        processoId,
        payload,
        operationId,
      )
      resetSnapshot()
      toast.success(res.message)
    } catch (err) {
      toast.error(getApiError(err, 'Erro ao salvar os partícipes. Tente novamente.'))
      throw err
    } finally {
      setSaving(false)
    }
  }

  async function handleNext() {
    if (!isDirty) {
      onNext()
      return
    }
    try {
      await saveParticipants()
      onNext()
    } catch { /* erro tratado no salvamento */ }
  }

  async function handleSaveProgress() {
    if (!isDirty) {
      toast.info('Nenhuma alteração detectada.')
      return
    }
    await saveParticipants()
  }

  async function handleBack() {
    if (isDirty) {
      try {
        await saveParticipants()
      } catch {
        return
      }
    }
    onBack()
  }

  if (loadingEnterprise) {
    return (
      <div className="p-6 flex items-center justify-center min-h-100">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-green-600 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-gray-600">Carregando partícipes do empreendimento...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="p-6">
      {/* Cabeçalho */}
      <div className="mb-6">
        <div className="flex items-center gap-2 mb-2">
          <Users className="w-6 h-6 text-green-600" />
          <h2 className="text-2xl font-bold text-gray-900">Partícipes</h2>
        </div>
        <p className="text-gray-600">
          Adicione os partícipes desta solicitação de processo.
        </p>
      </div>

      {/* Alerta requerente obrigatório */}
      {!temRequerente && (
        <div className="mb-6 bg-yellow-50 border border-yellow-200 rounded-lg p-4">
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-yellow-600 mt-0.5 shrink-0" />
            <div>
              <h4 className="font-medium text-yellow-900">Requerente obrigatório</h4>
              <p className="text-sm text-yellow-800 mt-1">
                É necessário informar pelo menos um requerente para avançar.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Seção 1 — Partícipes do Empreendimento */}
      <div className="mb-6">
        <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3 flex items-center gap-1.5">
          <Building2 className="w-3.5 h-3.5" />
          Partícipes do Empreendimento
        </h3>
        {enterpriseParticipes.length === 0 ? (
          <div className="py-3 px-4 border border-dashed border-gray-200 rounded-lg text-sm text-gray-400">
            Nenhum partícipe vinculado ao empreendimento.
          </div>
        ) : (
          <div className="space-y-2">
            {enterpriseParticipes.map((p) => (
              <div
                key={`${p.personId}-${p.roleId}`}
                className={`border-l-4 rounded-r-lg bg-white border border-gray-100 p-4 ${ROLE_BORDER[p.roleId] ?? 'border-l-gray-300'}`}
              >
                <div className="flex items-center gap-2 flex-wrap mb-1">
                  <span className="font-semibold text-gray-900">{p.name}</span>
                  <span className={`px-2 py-0.5 text-xs font-medium rounded-full ${ROLE_BADGE[p.roleId] ?? 'bg-gray-100 text-gray-800'}`}>
                    {p.roleName}
                  </span>
                </div>
                <p className="text-xs text-gray-500">{p.document}</p>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Seção 2 — Partícipes da Solicitação */}
      <div className="mb-6">
        <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3 flex items-center gap-1.5">
          <Users className="w-3.5 h-3.5" />
          Partícipes da Solicitação de Processo
        </h3>

        {requestParticipes.length > 0 && (
          <div className="space-y-2 mb-3">
            {requestParticipes.map((p) => (
              <div
                key={`${p.personId}-${p.roleId}`}
                className={`border-l-4 rounded-r-lg bg-white border border-gray-100 p-4 ${ROLE_BORDER[p.roleId] ?? 'border-l-gray-300'}`}
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 flex-wrap mb-1">
                      <span className="font-semibold text-gray-900">{p.name}</span>
                      <span className={`px-2 py-0.5 text-xs font-medium rounded-full ${ROLE_BADGE[p.roleId] ?? 'bg-gray-100 text-gray-800'}`}>
                        {p.roleName}
                      </span>
                    </div>
                    <p className="text-xs text-gray-500">{p.document}</p>
                  </div>
                  <button
                    onClick={() => removeParticipe(p.idx)}
                    className="shrink-0 p-2 text-red-500 hover:text-red-700 hover:bg-red-50 rounded-lg transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Painel Adicionar */}
        {!showPanel ? (
          <button
            onClick={() => setShowPanel(true)}
            className="w-full flex items-center justify-center gap-2 py-3 border-2 border-dashed border-green-300 text-green-600 rounded-lg hover:bg-green-50 transition-colors"
          >
            <Plus className="w-4 h-4" />
            Adicionar Participante
          </button>
        ) : (
          <div className="border border-gray-200 rounded-lg p-5 bg-gray-50">
            <h4 className="text-sm font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <Plus className="w-4 h-4" />
              Adicionar Participante
            </h4>

            {!foundPerson ? (
              <div className="relative mb-4">
                <Search className="w-5 h-5 text-gray-400 absolute left-3 top-3.5" />
                <input
                  type="text"
                  value={docQuery}
                  onChange={(e) => {
                    const val = maskCpfCnpj(e.target.value)
                    setDocQuery(val)
                    if (!searching && isDocumentoCompleto(val)) {
                      handleSearch(val)
                    }
                  }}
                  onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                  placeholder="Digite CPF ou CNPJ..."
                  className="w-full p-3 pl-10 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 bg-white"
                />
                <p className="mt-1 text-xs text-gray-500">
                  A busca é realizada automaticamente ao informar o documento completo.
                </p>
                {searching && (
                  <div className="mt-3 flex justify-center">
                    <div className="w-6 h-6 border-4 border-green-200 border-t-green-600 rounded-full animate-spin" />
                  </div>
                )}
              </div>
            ) : (
              <>
                <div className="flex items-start gap-3 border border-gray-200 rounded-lg p-3 bg-white mb-4">
                  <div className="flex-1">
                    <p className="font-medium text-gray-900">{foundPerson.name}</p>
                    <p className="text-sm text-gray-500">{foundPerson.document}</p>
                  </div>
                  <button
                    onClick={() => setFoundPerson(null)}
                    className="text-gray-400 hover:text-gray-600"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Papel <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={roleId ?? ''}
                    onChange={(e) => setRoleId(Number(e.target.value))}
                    className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 bg-white"
                  >
                    {roles.filter((r) => !r.isRequerente).map((r) => (
                      <option key={r.id} value={r.id}>{r.name}</option>
                    ))}
                  </select>
                  {roles.find((r) => r.id === roleId)?.isProcurador && (
                    <p className="mt-2 text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded p-2">
                      O Procurador deve possuir vínculo cadastrado com o requerente do empreendimento. O vínculo será validado ao adicionar.
                    </p>
                  )}
                </div>
              </>
            )}

            <div className="flex justify-end gap-2 pt-2 border-t border-gray-200">
              <button
                onClick={resetPanel}
                className="px-4 py-2 text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50 text-sm transition-colors"
              >
                Cancelar
              </button>
              {foundPerson && (
                <button
                  onClick={handleAdd}
                  disabled={validating}
                  className="px-5 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 text-sm transition-colors"
                >
                  <Plus className="w-4 h-4" />
                  {validating ? 'Validando...' : 'Adicionar'}
                </button>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Rodapé */}
      <div className="flex justify-between pt-6 mt-6 border-t border-gray-200">
        <CancelButton onCancel={onCancel} disabled={saving} />

        <div className="flex items-center gap-3">
          <SaveProgressButton
            onSave={handleSaveProgress}
            onNavigate={onCancel}
            disabled={!temRequerente}
            loading={saving}
            tooltipText="A solicitação deve possuir um requerente para salvar o progresso."
          />
          <button
            type="button"
            onClick={handleBack}
            disabled={saving}
            className="px-6 py-2 text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50 flex items-center gap-2 transition-colors disabled:opacity-50 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            Anterior
          </button>
          <button
            onClick={handleNext}
            disabled={!temRequerente || saving}
            className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed flex items-center gap-2 transition-colors"
          >
            {saving ? 'Salvando...' : 'Próximo'}
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  )
}
