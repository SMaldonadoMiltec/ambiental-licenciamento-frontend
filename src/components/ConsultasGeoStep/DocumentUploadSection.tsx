import { useState, useEffect } from 'react'
import { Upload, X, FileText, Loader2 } from 'lucide-react'
import { toast } from 'react-toastify'
import { enterpriseService } from '@services/enterprise.service'

export interface RegularizationDocument {
  id?: number
  layerType: number
  layerName: string
  filePath: string
  originalFileName: string
  fileSize: number
  uploadDate?: string
}

interface DocumentUploadSectionProps {
  documents: RegularizationDocument[]
  onAdd: (layerType: number, file: File) => Promise<void>
  onRemove: (documentId: number) => Promise<void>
  loading?: boolean
}

interface LayerType {
  id: number
  nome: string
}

export function DocumentUploadSection({ documents, onAdd, onRemove, loading }: DocumentUploadSectionProps) {
  const [selectedLayer, setSelectedLayer] = useState<number>(1)
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [uploading, setUploading] = useState(false)
  const [layerTypes, setLayerTypes] = useState<LayerType[]>([])
  const [loadingTypes, setLoadingTypes] = useState(true)

  useEffect(() => {
    const loadLayerTypes = async () => {
      try {
        const types = await enterpriseService.listRegularizationDocumentTypes()
        setLayerTypes(types)
        if (types.length > 0) setSelectedLayer(types[0].id)
      } catch {
        toast.error('Erro ao carregar tipos de camada')
      } finally {
        setLoadingTypes(false)
      }
    }
    loadLayerTypes()
  }, [])

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      // Validar tamanho (máx 10MB)
      if (file.size > 10 * 1024 * 1024) {
        toast.error('Arquivo muito grande. Tamanho máximo: 10MB')
        return
      }
      setSelectedFile(file)
    }
  }

  const handleAdd = async () => {
    if (!selectedFile) {
      toast.warning('Selecione um arquivo')
      return
    }

    setUploading(true)
    try {
      await onAdd(selectedLayer, selectedFile)
      setSelectedFile(null)
      // Reset file input
      const fileInput = document.getElementById('doc-file-input') as HTMLInputElement
      if (fileInput) fileInput.value = ''
      toast.success('Documento adicionado com sucesso')
    } catch {
      toast.error('Erro ao adicionar documento')
    } finally {
      setUploading(false)
    }
  }

  const handleRemove = async (docId: number) => {
    if (!confirm('Deseja realmente remover este documento?')) return

    try {
      await onRemove(docId)
      toast.success('Documento removido')
    } catch {
      toast.error('Erro ao remover documento')
    }
  }

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes'
    const k = 1024
    const sizes = ['Bytes', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i]
  }

  return (
    <div className="space-y-4">
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <h3 className="text-sm font-semibold text-blue-900 mb-3">Documentos de Regularização</h3>
        <p className="text-xs text-blue-700 mb-4">
          Adicione documentos de regularização vinculados às camadas com sobreposição identificadas.
        </p>

        {/* Formulário de adição */}
        <div className="bg-white rounded-lg border border-gray-300 p-4 space-y-3">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">
                Camada Relacionada
              </label>
              <select
                value={selectedLayer}
                onChange={(e) => setSelectedLayer(Number(e.target.value))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                disabled={uploading || loading || loadingTypes}
              >
                {loadingTypes ? (
                  <option>Carregando...</option>
                ) : (
                  layerTypes.map((type) => (
                    <option key={type.id} value={type.id}>
                      {type.nome}
                    </option>
                  ))
                )}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">
                Arquivo
              </label>
              <input
                id="doc-file-input"
                type="file"
                onChange={handleFileSelect}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                disabled={uploading || loading}
                accept=".pdf,.doc,.docx,.jpg,.jpeg,.png,.zip"
              />
            </div>
          </div>

          {selectedFile && (
            <div className="flex items-center gap-2 p-2 bg-gray-50 rounded text-sm text-gray-600">
              <FileText className="w-4 h-4" />
              <span className="flex-1">{selectedFile.name}</span>
              <span className="text-xs text-gray-500">{formatFileSize(selectedFile.size)}</span>
            </div>
          )}

          <button
            type="button"
            onClick={handleAdd}
            disabled={!selectedFile || uploading || loading}
            className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors text-sm font-medium"
          >
            {uploading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Enviando...
              </>
            ) : (
              <>
                <Upload className="w-4 h-4" />
                Adicionar Documento
              </>
            )}
          </button>
        </div>
      </div>

      {/* Lista de documentos adicionados */}
      {documents.length > 0 && (
        <div className="bg-white border border-gray-300 rounded-lg overflow-hidden">
          <div className="bg-gray-50 px-4 py-2 border-b border-gray-300">
            <h4 className="text-sm font-semibold text-gray-900">Documentos Adicionados ({documents.length})</h4>
          </div>
          <div className="divide-y divide-gray-200">
            {documents.map((doc) => (
              <div key={doc.id} className="px-4 py-3 flex items-center gap-3 hover:bg-gray-50">
                <FileText className="w-5 h-5 text-blue-600 flex-shrink-0" />
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-medium text-gray-900 truncate">
                    {doc.originalFileName || 'Documento'}
                  </div>
                  <div className="text-xs text-gray-600 mt-0.5">
                    {doc.layerName}
                    {doc.fileSize > 0 && (
                      <span className="ml-2 text-gray-500">• {formatFileSize(doc.fileSize)}</span>
                    )}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => doc.id && handleRemove(doc.id)}
                  disabled={loading}
                  className="flex-shrink-0 p-1.5 text-red-600 hover:bg-red-50 rounded transition-colors disabled:opacity-50"
                  title="Remover documento"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
