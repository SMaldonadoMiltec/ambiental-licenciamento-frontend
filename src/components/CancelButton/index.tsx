import { useState } from 'react'
import { ConfirmModal } from '@components/ConfirmModal'

interface CancelButtonProps {
  onCancel: () => void
  disabled?: boolean
}

export function CancelButton({ onCancel, disabled }: CancelButtonProps) {
  const [open, setOpen] = useState(false)

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        disabled={disabled}
        className="px-6 py-2 text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50"
      >
        Cancelar
      </button>

      <ConfirmModal
        open={open}
        title="Cancelar cadastro"
        description="As informações não salvas serão perdidas, deseja cancelar mesmo assim?"
        confirmLabel="Sim"
        cancelLabel="Não"
        variant="warning"
        onConfirm={onCancel}
        onCancel={() => setOpen(false)}
      />
    </>
  )
}
