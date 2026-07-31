import { AlertTriangle, Info, AlertCircle } from 'lucide-react'
import { createPortal } from 'react-dom'
import type { ConfirmModalProps, ConfirmModalVariant } from '@interfaces/components/confirmModal.interface'

const variantConfig: Record<
  ConfirmModalVariant,
  { iconBg: string; iconColor: string; Icon: typeof AlertTriangle; confirmBtn: string }
> = {
  danger: {
    iconBg: 'bg-red-100',
    iconColor: 'text-red-600',
    Icon: AlertTriangle,
    confirmBtn: 'bg-red-600 hover:bg-red-700',
  },
  warning: {
    iconBg: 'bg-yellow-100',
    iconColor: 'text-yellow-600',
    Icon: AlertCircle,
    confirmBtn: 'bg-yellow-600 hover:bg-yellow-700',
  },
  info: {
    iconBg: 'bg-blue-100',
    iconColor: 'text-blue-600',
    Icon: Info,
    confirmBtn: 'bg-blue-600 hover:bg-blue-700',
  },
}

export function ConfirmModal({
  open,
  title = 'Confirmar',
  subtitle,
  description,
  confirmLabel = 'Confirmar',
  cancelLabel = 'Cancelar',
  variant = 'danger',
  loading = false,
  onConfirm,
  onCancel,
}: ConfirmModalProps) {
  if (!open) return null

  const { iconBg, iconColor, Icon, confirmBtn } = variantConfig[variant]

  return createPortal(
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-9999 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-md w-full p-6">
        <div className="flex items-start mb-4">
          <div className={`w-10 h-10 ${iconBg} rounded-full flex items-center justify-center mr-4 shrink-0`}>
            <Icon className={`w-6 h-6 ${iconColor}`} />
          </div>
          <div>
            <h2 className="text-lg font-medium text-gray-900">{title}</h2>
            {subtitle && <p className="text-sm text-gray-500">{subtitle}</p>}
          </div>
        </div>

        {description && (
          <p className="text-gray-700 mb-6">{description}</p>
        )}

        <div className="flex justify-end gap-3">
          <button
            onClick={onCancel}
            disabled={loading}
            className="px-4 py-2 text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50"
          >
            {cancelLabel}
          </button>
          <button
            onClick={onConfirm}
            disabled={loading}
            className={`px-4 py-2 text-white rounded-lg transition-colors disabled:opacity-50 flex items-center gap-2 ${confirmBtn}`}
          >
            {loading && (
              <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
            )}
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>,
    document.body
  )
}
