import { useRef, useState } from 'react'
import { Upload, CheckCircle2, X, Loader2 } from 'lucide-react'

interface FileDropzoneProps {
  /** Extensões aceitas, ex: ".zip" ou ".pdf,.zip" */
  accept?: string
  /** Texto de apoio exibido dentro da zona */
  hint?: string
  disabled?: boolean
  uploading?: boolean
  /** Nome do arquivo já selecionado/enviado */
  fileName?: string
  onFileSelect: (file: File) => void
  /** Callback para remover o arquivo atual */
  onClear?: () => void
  className?: string
}

/**
 * Componente genérico de upload de arquivo com suporte a clique e arrastar.
 * Mostra o nome do arquivo selecionado e permite limpá-lo.
 *
 * @example
 * <FileDropzone
 *   accept=".zip"
 *   hint="Apenas arquivos .zip"
 *   uploading={uploading}
 *   fileName={originalFileName}
 *   onFileSelect={handleFile}
 *   onClear={handleClear}
 * />
 */
export function FileDropzone({
  accept,
  hint,
  disabled,
  uploading,
  fileName,
  onFileSelect,
  onClear,
  className = '',
}: FileDropzoneProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [dragging, setDragging] = useState(false)

  const isDisabled = disabled || uploading

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (file) onFileSelect(file)
    e.target.value = ''
  }

  function handleDragOver(e: React.DragEvent) {
    e.preventDefault()
    if (!isDisabled) setDragging(true)
  }

  function handleDragEnter(e: React.DragEvent) {
    e.preventDefault()
    if (!isDisabled) setDragging(true)
  }

  function handleDragLeave(e: React.DragEvent) {
    // só remove o estado se saiu do próprio elemento (não de um filho)
    if (!e.currentTarget.contains(e.relatedTarget as Node)) {
      setDragging(false)
    }
  }

  function handleDrop(e: React.DragEvent) {
    e.preventDefault()
    setDragging(false)
    if (isDisabled) return
    const file = e.dataTransfer.files?.[0]
    if (file) onFileSelect(file)
  }

  // Arquivo já selecionado: mostra nome + botão limpar
  if (fileName && !uploading) {
    return (
      <div className={`flex items-center gap-3 px-4 py-3 border border-green-200 bg-green-50 rounded-xl text-sm ${className}`}>
        <CheckCircle2 className="w-5 h-5 text-green-600 shrink-0" />
        <span className="flex-1 text-gray-800 truncate">{fileName}</span>
        {onClear && !isDisabled && (
          <button
            type="button"
            onClick={onClear}
            className="text-gray-400 hover:text-red-500 transition-colors shrink-0"
            title="Remover arquivo"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>
    )
  }

  return (
    <div
      role="button"
      tabIndex={isDisabled ? -1 : 0}
      aria-disabled={isDisabled}
      onClick={() => !isDisabled && inputRef.current?.click()}
      onKeyDown={(e) => e.key === 'Enter' && !isDisabled && inputRef.current?.click()}
      onDragOver={handleDragOver}
      onDragEnter={handleDragEnter}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      className={`
        flex flex-col items-center justify-center gap-2
        px-6 py-8 rounded-xl border-2 border-dashed
        transition-colors select-none
        ${isDisabled
          ? 'border-gray-200 bg-gray-50 cursor-not-allowed text-gray-400'
          : dragging
            ? 'border-blue-400 bg-blue-50 cursor-copy text-blue-700'
            : 'border-gray-300 bg-white hover:border-blue-400 hover:bg-blue-50 cursor-pointer text-gray-500 hover:text-blue-700'
        }
        ${className}
      `}
    >
      {uploading ? (
        <Loader2 className="w-8 h-8 animate-spin text-blue-500" />
      ) : (
        <Upload className={`w-8 h-8 ${dragging ? 'text-blue-500' : 'text-gray-400'}`} />
      )}

      <div className="text-center">
        <p className="text-sm font-medium">
          {uploading
            ? 'Enviando arquivo...'
            : dragging
              ? 'Solte o arquivo aqui'
              : 'Clique ou arraste o arquivo aqui'}
        </p>
        {hint && !uploading && (
          <p className="text-xs text-gray-400 mt-1">{hint}</p>
        )}
      </div>

      <input
        ref={inputRef}
        type="file"
        accept={accept}
        disabled={isDisabled}
        onChange={handleFileChange}
        className="hidden"
      />
    </div>
  )
}
