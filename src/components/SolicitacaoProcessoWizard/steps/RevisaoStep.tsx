import { useState, useEffect } from 'react'
import { formatDate } from '@utils/format'
import {
  FileCheck,
  FileText,
  Building,
  Users,
  CheckCircle,
  ArrowLeft,
  AlertTriangle,
  MapPin,
  Leaf,
  Upload,
  Download,
  Loader2,
} from 'lucide-react'
import axios from 'axios'
import { toast } from 'react-toastify'
import { useInscricaoStore } from '@stores/inscricao.store'
import { CancelButton } from '@components/CancelButton'
import {
  processRequestService,
  type ReviewResponse,
} from '@services/processRequest.service'

interface RevisaoStepProps {
  onBack: () => void
  onSuccess: () => void
  onCancel: () => void
}

const SUBMIT_STEPS = [
  { label: 'Validando dados', desc: 'Verificando informações...' },
  { label: 'Criando processo', desc: 'Registrando no sistema...' },
  { label: 'Finalizando', desc: 'Quase pronto...' },
]

function SectionTitle({ icon, label }: { icon: React.ReactNode; label: string }) {
  return (
    <h3 className="text-lg font-medium text-gray-900 flex items-center gap-2 mb-3">
      {icon}
      {label}
    </h3>
  )
}

function EmptyInfo() {
  return <span className="text-sm text-gray-400 italic">Não informado</span>
}

function InfoRow({ label, value }: { label: string; value?: string | number | null }) {
  return (
    <div className="flex flex-col sm:flex-row sm:gap-2">
      <span className="text-sm text-gray-500 sm:w-40 shrink-0">{label}:</span>
      <span className="text-sm font-medium text-gray-900">{value ?? <EmptyInfo />}</span>
    </div>
  )
}

export function RevisaoStep({ onBack, onSuccess, onCancel }: RevisaoStepProps) {
  const { processoId, operationId, reset } = useInscricaoStore()

  const [review, setReview] = useState<ReviewResponse | null>(null)
  const [loadingReview, setLoadingReview] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [submitStep, setSubmitStep] = useState(0)
  const [downloading, setDownloading] = useState<string | null>(null)

  useEffect(() => {
    if (!processoId) {
      setLoadingReview(false)
      return
    }
    setLoadingReview(true)
    processRequestService
      .getReview(processoId)
      .then(setReview)
      .catch(() => toast.error('Erro ao carregar dados de revisão.'))
      .finally(() => setLoadingReview(false))
  }, [processoId])

  async function handleDownloadDoc(documentId: number, personId: number | null) {
    if (!processoId) return
    const key = `${documentId}-${personId ?? 'null'}`
    setDownloading(key)
    try {
      const url = await processRequestService.getDocumentDownloadUrl(processoId, documentId, personId)
      window.open(url, '_blank')
    } catch {
      toast.error('Erro ao obter URL de download.')
    } finally {
      setDownloading(null)
    }
  }

  async function handleSubmit() {
    if (!processoId) return
    setSubmitting(true)
    setSubmitStep(0)
    try {
      await delay(600)
      setSubmitStep(1)
      await delay(600)
      setSubmitStep(2)

      const result = await processRequestService.submit(processoId, operationId)
      await delay(400)
      toast.success(result.message)
      reset()
      onSuccess()
    } catch (err) {
      const message = axios.isAxiosError(err)
        ? (err.response?.data?.message ?? 'Erro ao submeter a solicitação. Tente novamente.')
        : 'Erro ao submeter a solicitação. Tente novamente.'
      toast.error(message)
    } finally {
      setSubmitting(false)
    }
  }

  if (loadingReview) {
    return (
      <div className="flex items-center justify-center min-h-150">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-green-600 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-gray-600">Carregando revisão...</p>
        </div>
      </div>
    )
  }

  if (submitting) {
    const step = SUBMIT_STEPS[submitStep]
    return (
      <div className="flex items-center justify-center min-h-150">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-green-600 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-gray-800 font-semibold text-base">{step.label}</p>
          <p className="text-gray-500 text-sm mt-1">{step.desc}</p>
        </div>
      </div>
    )
  }

  const isReady = review?.readyToSubmit ?? true
  const pendingItems = review?.pendingItems ?? []

  const licenseSection = review?.licenseSection
  const enterpriseSection = review?.enterpriseSection
  const properties = review?.properties ?? []
  const activities = review?.activities ?? []
  const participants = review?.participants
  const rawDocs = review?.documents?.documents ?? []
  const documents = (() => {
    const map = new Map<string, (typeof rawDocs)[0]>()
    for (const d of rawDocs) {
      const key = `${d.documentId}-${d.personId ?? 'null'}`
      const existing = map.get(key)
      if (!existing || (!existing.uploadedArquivo && !existing.preloadedArquivo && (d.uploadedArquivo || d.preloadedArquivo))) {
        map.set(key, d)
      }
    }
    return Array.from(map.values())
  })()

  const primaryActivity = activities.find((a) => a.isPrimary)
  const secondaryActivities = activities.filter((a) => !a.isPrimary)

  const uploadedDocs = documents.filter((d) => d.uploadedArquivo || d.preloadedArquivo)
  const pendingDocs = documents.filter((d) => d.isRequired && !d.uploadedArquivo && !d.preloadedArquivo)

  return (
    <div className="p-6">
      <div className="mb-6">
        <div className="flex items-center gap-2 mb-2">
          <FileCheck className="w-6 h-6 text-green-600" />
          <h2 className="text-2xl font-bold text-gray-900">Revisão</h2>
        </div>
        <p className="text-gray-600">
          Revise todas as informações antes de submeter a solicitação.
        </p>
      </div>

      {pendingItems.length > 0 && (
        <div className="mb-6 bg-red-50 border border-red-200 rounded-lg p-4">
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-red-600 mt-0.5 shrink-0" />
            <div>
              <h4 className="font-medium text-red-900">Pendências encontradas</h4>
              <ul className="text-sm text-red-800 mt-2 list-disc list-inside space-y-1">
                {pendingItems.map((item, i) => (
                  <li key={i}>{item}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}

      {isReady && (
        <div className="mb-6 bg-green-50 border border-green-200 rounded-lg p-3 flex items-center gap-2">
          <CheckCircle className="w-5 h-5 text-green-600 shrink-0" />
          <p className="text-sm text-green-800">Solicitação pronta para submissão.</p>
        </div>
      )}

      <div className="space-y-6">

        <div className="border border-gray-200 rounded-lg p-5">
          <SectionTitle icon={<FileText className="w-5 h-5 text-blue-600" />} label="Licença Solicitada" />
          <div className="space-y-2">
            <InfoRow label="Tipo de Licença" value={licenseSection?.licenseTypeName} />
            <InfoRow
              label="Licença Anterior"
              value={licenseSection?.hasPreviousLicense ? 'Sim' : 'Não'}
            />
            {licenseSection?.hasPreviousLicense && (
              <>
                <InfoRow label="Número da Licença" value={licenseSection.numeroLicencaAnterior} />
                <InfoRow label="Órgão Emissor" value={licenseSection.orgaoEmissorAnterior} />
                {licenseSection.dataValidadeAnterior && (
                  <InfoRow
                    label="Validade"
                    value={formatDate(licenseSection.dataValidadeAnterior)}
                  />
                )}
              </>
            )}
          </div>
        </div>

        <div className="border border-gray-200 rounded-lg p-5">
          <SectionTitle icon={<Building className="w-5 h-5 text-green-600" />} label="Empreendimento" />
          {enterpriseSection ? (
            <div className="space-y-2">
              <InfoRow label="Identificação" value={enterpriseSection.name} />
              <InfoRow label="Número" value={enterpriseSection.nrEmpreendimento} />
              <InfoRow label="Município" value={enterpriseSection.municipality} />
              {enterpriseSection.areaInformada !== null && (
                <InfoRow label="Área Informada (ha)" value={enterpriseSection.areaInformada} />
              )}
            </div>
          ) : (
            <p className="text-sm text-gray-400 italic">Nenhum empreendimento selecionado</p>
          )}
        </div>

        <div className="border border-gray-200 rounded-lg p-5">
          <SectionTitle icon={<MapPin className="w-5 h-5 text-indigo-600" />} label="Imóvel do Empreendimento" />
          {properties.length === 0 ? (
            <p className="text-sm text-gray-400 italic">Nenhum imóvel vinculado</p>
          ) : (
            <div className="space-y-4">
              {properties.map((prop) => (
                <div key={prop.propertyId} className="bg-gray-50 rounded-lg p-3 space-y-2">
                  <InfoRow label="Nome" value={prop.name} />
                  <InfoRow label="Endereço" value={prop.address} />
                  <InfoRow label="Município" value={prop.municipality} />
                  {prop.totalArea !== null && (
                    <InfoRow label="Área Total (ha)" value={prop.totalArea} />
                  )}
                  <InfoRow label="CAR" value={prop.carCode} />
                  <InfoRow label="NIRF" value={prop.nirf} />
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="border border-gray-200 rounded-lg p-5">
          <SectionTitle icon={<Leaf className="w-5 h-5 text-emerald-600" />} label="Atividades" />
          {activities.length === 0 ? (
            <p className="text-sm text-gray-400 italic">Nenhuma atividade vinculada</p>
          ) : (
            <div className="space-y-2">
              {primaryActivity && (
                <div className="flex items-center gap-2">
                  <span className="text-sm font-medium text-gray-900">{primaryActivity.name}</span>
                  <span className="px-2 py-0.5 text-xs bg-blue-100 text-blue-800 rounded-full">Primária</span>
                </div>
              )}
              {secondaryActivities.map((act) => (
                <div key={act.activityTypeId} className="flex items-center gap-2">
                  <span className="text-sm text-gray-700">{act.name}</span>
                  <span className="px-2 py-0.5 text-xs bg-gray-100 text-gray-600 rounded-full">Secundária</span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="border border-gray-200 rounded-lg p-5">
          <SectionTitle icon={<Users className="w-5 h-5 text-blue-600" />} label="Partícipes" />
          {(!participants?.enterpriseParticipants?.length && !participants?.requestParticipants?.length) ? (
            <div className="flex items-center gap-2 text-red-600">
              <AlertTriangle className="w-4 h-4" />
              <p className="text-sm">Nenhum partícipe informado</p>
            </div>
          ) : (
            <div className="space-y-3">
              {[
                ...(participants?.enterpriseParticipants ?? []).map((p) => ({ ...p, fromEnterprise: true })),
                ...(participants?.requestParticipants ?? []).map((p) => ({ ...p, fromEnterprise: false })),
              ].map((p) => (
                <div key={`${p.personId}-${p.roleId}`} className="flex items-center justify-between border border-gray-100 rounded-lg p-3">
                  <div>
                    <div className="flex items-center gap-2 mb-0.5">
                      <span className="text-sm font-medium text-gray-900">{p.name ?? '—'}</span>
                      <span className="px-2 py-0.5 text-xs bg-gray-100 text-gray-700 rounded-full">
                        {p.roleName}
                      </span>
                      {p.fromEnterprise && (
                        <span className="px-2 py-0.5 text-xs bg-amber-100 text-amber-800 rounded-full">
                          Do empreendimento
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-gray-500">{p.document ?? '—'}</p>
                  </div>
                  <CheckCircle className="w-4 h-4 text-green-500 shrink-0" />
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="border border-gray-200 rounded-lg p-5">
          <div className="flex items-start justify-between mb-3">
            <h3 className="text-lg font-medium text-gray-900 flex items-center gap-2">
              <Upload className="w-5 h-5 text-orange-600" />
              Documentos
            </h3>
            {documents.length > 0 && (
              <span className="text-xs text-gray-500 mt-1">
                {uploadedDocs.length}/{documents.length} enviado(s)
              </span>
            )}
          </div>
          {documents.length === 0 ? (
            <p className="text-sm text-gray-400 italic">Nenhum documento configurado</p>
          ) : (
            <>
              {pendingDocs.length > 0 && (
                <div className="mb-3 bg-yellow-50 border border-yellow-200 rounded-lg p-3 flex items-start gap-2">
                  <AlertTriangle className="w-4 h-4 text-yellow-600 mt-0.5 shrink-0" />
                  <p className="text-sm text-yellow-800">
                    {pendingDocs.length} documento(s) obrigatório(s) pendente(s).
                  </p>
                </div>
              )}
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-gray-200 text-center text-xs font-semibold text-gray-500 uppercase tracking-wide">
                      <th className="pb-2 pr-4 text-left">Documento</th>
                      <th className="pb-2 pr-4">Tipo</th>
                      <th className="pb-2 pr-4">Pessoa</th>
                      <th className="pb-2 pr-4">Status</th>
                      <th className="pb-2 w-8" />
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {documents.map((doc) => {
                      const hasFile = !!(doc.uploadedArquivo || doc.preloadedArquivo)
                      const docKey = `${doc.documentId}-${doc.personId ?? 'null'}`
                      const isDownloading = downloading === docKey
                      return (
                        <tr key={docKey} className="hover:bg-gray-50">
                          <td className="py-2 pr-4 max-w-[200px]">
                            <span className="block truncate font-medium text-gray-900" title={doc.documentName ?? undefined}>
                              {doc.documentName ?? '—'}
                            </span>
                            {doc.uploadedArquivo && (
                              <span className="block truncate text-xs text-gray-400 font-mono" title={doc.uploadedArquivo}>
                                {doc.uploadedArquivo}
                              </span>
                            )}
                          </td>
                          <td className="py-2 pr-4 text-center">
                            <span className={`px-1.5 py-0.5 text-xs font-semibold rounded ${
                              doc.isRequired ? 'bg-red-100 text-red-700' : 'bg-gray-100 text-gray-500'
                            }`}>
                              {doc.isRequired ? 'Obrigatório' : 'Opcional'}
                            </span>
                          </td>
                          <td className="py-2 pr-4 text-center text-gray-500">
                            {doc.personName ?? <span className="text-gray-300">—</span>}
                          </td>
                          <td className="py-2 pr-4 text-center">
                            {hasFile ? (
                              <span className="inline-flex items-center gap-1 text-green-600 text-xs font-medium">
                                <CheckCircle className="w-3.5 h-3.5" />
                                Enviado
                              </span>
                            ) : (
                              <span className="text-xs text-gray-400">Pendente</span>
                            )}
                          </td>
                          <td className="py-2 text-center">
                            {hasFile && (
                              <button
                                type="button"
                                onClick={() => handleDownloadDoc(doc.documentId, doc.personId)}
                                disabled={isDownloading}
                                title="Baixar documento"
                                className="p-1 rounded hover:bg-gray-200 text-gray-400 hover:text-gray-700 transition-colors disabled:opacity-50"
                              >
                                {isDownloading
                                  ? <Loader2 className="w-4 h-4 animate-spin" />
                                  : <Download className="w-4 h-4" />}
                              </button>
                            )}
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </div>

      </div>

      <div className="flex justify-between pt-6 mt-6 border-t border-gray-200">
        <CancelButton onCancel={onCancel} disabled={submitting} />
        <div className="flex items-center gap-3">
          <button
            onClick={onBack}
            disabled={submitting}
            className="px-6 py-2 text-gray-600 hover:text-gray-800 flex items-center gap-2 transition-colors disabled:opacity-50"
          >
            <ArrowLeft className="w-4 h-4" />
            Voltar
          </button>
          <button
            onClick={handleSubmit}
            disabled={!isReady || submitting}
            className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 transition-colors"
          >
            <FileCheck className="w-4 h-4" />
            Submeter Solicitação
          </button>
        </div>
      </div>
    </div>
  )
}

function delay(ms: number) {
  return new Promise((res) => setTimeout(res, ms))
}
