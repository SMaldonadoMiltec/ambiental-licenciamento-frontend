import { Loader2, Save } from 'lucide-react'
import { Tooltip } from '@components/Tooltip'

interface SaveProgressButtonProps {
  /** Função de salvamento — deve lançar exceção em caso de erro (para não navegar) */
  onSave: () => Promise<void>
  /** Navega para a tela de consulta após salvar com sucesso */
  onNavigate: () => void
  /** Desabilita o botão (exibe tooltip se tooltipText informado) */
  disabled?: boolean
  /** Exibe spinner enquanto verdadeiro */
  loading?: boolean
  /** Texto do tooltip exibido quando o botão está desabilitado */
  tooltipText?: string
}

export function SaveProgressButton({
  onSave,
  onNavigate,
  disabled = false,
  loading = false,
  tooltipText,
}: SaveProgressButtonProps) {
  const handleClick = async () => {
    try {
      await onSave()
      onNavigate()
    } catch { /* erro já tratado em onSave */ }
  }

  const showTooltip = !!tooltipText && disabled

  return (
    <Tooltip
      text={tooltipText ?? ''}
      position="top"
      width="w-64"
      disabled={!showTooltip}
    >
      <button
        type="button"
        onClick={handleClick}
        disabled={disabled || loading}
        className={`px-6 py-2 rounded-lg flex items-center gap-2 transition-colors disabled:opacity-50 ${
          showTooltip
            ? 'bg-gray-100 text-gray-400 border border-gray-200 cursor-not-allowed'
            : 'bg-gray-600 text-white hover:bg-gray-700 cursor-pointer'
        }`}
      >
        {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
        Salvar Progresso
      </button>
    </Tooltip>
  )
}
