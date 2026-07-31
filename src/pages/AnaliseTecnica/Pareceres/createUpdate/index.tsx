import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { X, Save, Eye, Loader2, CheckCircle2 } from 'lucide-react'
import { toast } from 'react-toastify'
import { parecerService, type TipoParecer } from '@services/parecer.service'
import { getApiError } from '@utils/error'
import { FileDropzone } from '@components/FileDropzone'
import { ROUTES } from '@constants/routes'

export default function ParecerForm() {
  const { id, parecerId } = useParams<{ id: string; parecerId?: string }>()
  const processoId = Number(id)
  const isEditing = Boolean(parecerId)
  const navigate = useNavigate()

  const [tipos, setTipos] = useState<TipoParecer[]>([])
  const [loading, setLoading] = useState(isEditing)
  const [tipoId, setTipoId] = useState<number | null>(null)
  const [arquivo, setArquivo] = useState<File | null>(null)
  const [nomeArquivoAtual, setNomeArquivoAtual] = useState<string | undefined>()
  const [publico, setPublico] = useState(false)
  const [parecer, setParecer] = useState('')
  const [saving, setSaving] = useState(false)
  const [downloading, setDownloading] = useState(false)

  useEffect(() => {
    if (!isEditing) {
      parecerService
        .getTipos(processoId)
        .then(setTipos)
        .catch((err) => toast.error(getApiError(err, 'Erro ao carregar tipos.')))
      return
    }

    Promise.all([
      parecerService.getTipos(processoId),
      parecerService.getById(processoId, Number(parecerId)),
    ])
      .then(([tiposData, parecerData]) => {
        setTipos(tiposData)
        setTipoId(parecerData.tipoId)
        setPublico(parecerData.publico)
        setParecer(parecerData.parecer ?? '')
        setNomeArquivoAtual(parecerData.nomeArquivo || undefined)
      })
      .catch((err) => toast.error(getApiError(err, 'Erro ao carregar parecer.')))
      .finally(() => setLoading(false))
  }, [processoId, parecerId, isEditing])

  function handleCancel() {
    navigate(ROUTES.ANALISE.MINHA_PAUTA.PARECERES(processoId))
  }

  async function handleDownloadAtual() {
    setDownloading(true)
    try {
      const url = await parecerService.getDownloadUrl(processoId, Number(parecerId))
      window.open(url, '_blank', 'noopener,noreferrer')
    } catch (err) {
      toast.error(getApiError(err, 'Erro ao gerar link de download.'))
    } finally {
      setDownloading(false)
    }
  }

  async function handleSubmit() {
    setSaving(true)
    try {
      const dto = { tipoId: tipoId ?? undefined, publico, parecer: parecer.trim() || undefined }
      if (isEditing) {
        await parecerService.update(processoId, Number(parecerId), dto, arquivo)
        toast.success('Parecer atualizado com sucesso.')
      } else {
        await parecerService.create(processoId, dto, arquivo)
        toast.success('Parecer criado com sucesso.')
      }
      navigate(ROUTES.ANALISE.MINHA_PAUTA.PARECERES(processoId))
    } catch (err) {
      toast.error(getApiError(err, 'Erro ao salvar parecer.'))
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="content-area h-full p-3 sm:p-4 lg:p-6 flex flex-col">
      <div className="bg-white border border-gray-200 rounded-lg shadow-lg flex-1 flex flex-col min-h-0">

        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200 bg-linear-to-r from-blue-50 to-indigo-50 shrink-0 rounded-t-lg">
          <h2 className="text-xl font-bold text-gray-900">
            {isEditing ? 'Editar Parecer' : 'Novo Parecer'}
          </h2>
          <button
            onClick={handleCancel}
            className="p-1.5 text-gray-400 hover:text-gray-600 transition-colors cursor-pointer"
            aria-label="Fechar"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          {loading ? (
            <div className="flex items-center justify-center h-full">
              <span className="w-6 h-6 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-5">

              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  Tipo <span className="text-red-500">*</span>
                </label>
                <select
                  value={tipoId ?? ''}
                  onChange={(e) => setTipoId(e.target.value === '' ? null : Number(e.target.value))}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition bg-white"
                >
                  <option value="">Selecione o tipo</option>
                  {tipos.map((t) => (
                    <option key={t.id} value={t.id}>{t.valor}</option>
                  ))}
                </select>
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  Arquivo PDF
                </label>
                {isEditing && nomeArquivoAtual && !arquivo ? (
                  <div className="flex items-center gap-3 px-4 py-3 border border-green-200 bg-green-50 rounded-xl text-sm">
                    <CheckCircle2 className="w-5 h-5 text-green-600 shrink-0" />
                    <span className="flex-1 text-gray-800 truncate">{nomeArquivoAtual}</span>
                    <button
                      type="button"
                      onClick={handleDownloadAtual}
                      disabled={downloading}
                      title="Visualizar arquivo"
                      className="p-1 rounded text-blue-500 hover:text-blue-700 hover:bg-blue-50 transition-colors disabled:opacity-50 shrink-0"
                    >
                      {downloading
                        ? <Loader2 className="w-4 h-4 animate-spin" />
                        : <Eye className="w-4 h-4" />}
                    </button>
                    <button
                      type="button"
                      onClick={() => setNomeArquivoAtual(undefined)}
                      title="Substituir arquivo"
                      className="text-gray-400 hover:text-red-500 transition-colors shrink-0"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                ) : (
                  <FileDropzone
                    accept=".pdf,application/pdf"
                    hint="Apenas arquivos PDF"
                    fileName={arquivo?.name}
                    onFileSelect={setArquivo}
                    onClear={() => setArquivo(null)}
                  />
                )}
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  Parecer
                </label>
                <textarea
                  value={parecer}
                  onChange={(e) => setParecer(e.target.value)}
                  rows={4}
                  placeholder="Texto do parecer..."
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition resize-none"
                />
              </div>

              <div className="md:col-span-2">
                <p className="block text-sm font-medium text-gray-700 mb-2">
                  Deseja exibir seu parecer para os partícipes do processo? <span className="text-red-500">*</span>
                </p>
                <div className="flex gap-6">
                  <label className="flex items-center gap-2 cursor-pointer select-none">
                    <input
                      type="radio"
                      name="publico"
                      checked={publico}
                      onChange={() => setPublico(true)}
                      className="w-4 h-4 text-blue-600 border-gray-300 focus:ring-blue-500"
                    />
                    <span className="text-sm text-gray-700">Sim</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer select-none">
                    <input
                      type="radio"
                      name="publico"
                      checked={!publico}
                      onChange={() => setPublico(false)}
                      className="w-4 h-4 text-blue-600 border-gray-300 focus:ring-blue-500"
                    />
                    <span className="text-sm text-gray-700">Não</span>
                  </label>
                </div>
              </div>

            </div>
          )}
        </div>

        <div className="shrink-0 flex justify-end space-x-3 px-6 py-4 border-t border-gray-200 bg-gray-50 rounded-b-lg">
          <button
            onClick={handleCancel}
            disabled={saving}
            className="px-4 py-2 text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-100 transition-colors cursor-pointer disabled:opacity-50"
          >
            Cancelar
          </button>
          <button
            onClick={handleSubmit}
            disabled={saving || loading}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors disabled:opacity-50 cursor-pointer"
          >
            {saving ? (
              <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
            ) : (
              <Save className="w-4 h-4" />
            )}
            {saving ? 'Salvando...' : 'Salvar'}
          </button>
        </div>

      </div>
    </div>
  )
}
