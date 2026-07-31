import { CheckCircle2, Loader2, Map as MapIcon, X, AlertCircle } from 'lucide-react'
import { FileDropzone } from '@components/FileDropzone'

const DEFAULT_HINT =
  'Envie o shapefile em um único arquivo compactado no formato .zip, contendo obrigatoriamente os arquivos .shp, .shx, .dbf e .prj.'

interface ShapefileFieldProps {
  /** Label exibida acima do campo */
  label?: string
  /** Exibe asterisco de obrigatório */
  required?: boolean
  /** Texto de apoio exibido abaixo do label. Padrão: instrução RN17 */
  hint?: string
  /** Aviso âmbar exibido quando o campo está desabilitado */
  disabledWarning?: string
  /** Texto exibido em verde indicando o sistema de referência detectado */
  referenceSystemLabel?: string
  /** Nome do arquivo já selecionado/salvo. Se fornecido, exibe barra de arquivo em vez do dropzone */
  fileName?: string
  disabled?: boolean
  /** Indica que o processamento GeoAPI está em andamento */
  processing?: boolean
  /** Indica que o arquivo já foi processado pela GeoAPI */
  geoProcessed?: boolean
  /** URL do mapa gerado após processamento */
  mapaUrl?: string
  onFileSelect: (file: File) => void
  onClear?: () => void
  /** Callback para o botão Processar. Se não fornecido, o botão não é exibido */
  onProcess?: () => void
  /** Erro exibido em caixa vermelha (ex: erro de processamento) */
  error?: string
  /** Erro exibido em texto pequeno vermelho (ex: erro de validação do formulário) */
  fieldError?: string
}

export function ShapefileField({
  label,
  required,
  hint = DEFAULT_HINT,
  disabledWarning,
  referenceSystemLabel,
  fileName,
  disabled,
  processing,
  geoProcessed,
  mapaUrl,
  onFileSelect,
  onClear,
  onProcess,
  error,
  fieldError,
}: ShapefileFieldProps) {
  return (
    <div>
      {label && (
        <label className="block text-sm font-medium text-gray-700 mb-1">
          {label}
          {required && <span className="text-red-500 ml-1">*</span>}
        </label>
      )}

      <p className="text-xs text-gray-500 mb-3">{hint}</p>

      {disabledWarning && disabled && (
        <p className="text-xs text-amber-600 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2 mb-3">
          {disabledWarning}
        </p>
      )}

      {referenceSystemLabel && (
        <p className="text-xs text-green-600 mb-1">
          Sistema de referência detectado: {referenceSystemLabel}
        </p>
      )}

      {!fileName && (
        <FileDropzone
          accept=".zip"
          disabled={disabled}
          onFileSelect={onFileSelect}
        />
      )}

      {fileName && (
        <div className="flex items-center gap-2 px-4 py-3 border border-green-200 bg-green-50 rounded-xl">
          <CheckCircle2 className="w-5 h-5 text-green-600 shrink-0" />
          <span className="flex-1 text-sm text-gray-800 truncate min-w-0">{fileName}</span>

          {onProcess && !geoProcessed && (
            <button
              type="button"
              onClick={onProcess}
              disabled={processing || disabled}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-green-600 text-white rounded-lg hover:bg-green-700 text-xs font-medium transition-colors disabled:opacity-50 shrink-0 cursor-pointer"
            >
              {processing ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <CheckCircle2 className="w-3.5 h-3.5" />
              )}
              {processing ? 'Processando...' : 'Processar'}
            </button>
          )}

          {geoProcessed && mapaUrl && (
            <a
              href={mapaUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 px-3 py-1.5 bg-gray-800 text-white rounded-lg hover:bg-gray-900 text-xs font-medium transition-colors shrink-0"
            >
              <MapIcon className="w-3.5 h-3.5" />
              Ver no Mapa
            </a>
          )}

          {onClear && !disabled && (
            <button
              type="button"
              onClick={onClear}
              className="text-gray-400 hover:text-red-500 transition-colors shrink-0 ml-1"
              title="Remover arquivo"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      )}

      {error && (
        <div className="flex items-center gap-2 mt-3 p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
          <AlertCircle className="w-4 h-4 shrink-0" />
          {error}
        </div>
      )}

      {fieldError && (
        <p className="text-xs text-red-500 mt-2">{fieldError}</p>
      )}
    </div>
  )
}
