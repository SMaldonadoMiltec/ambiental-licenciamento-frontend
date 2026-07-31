import type { ReactNode } from 'react'

interface TooltipProps {
  text: string
  children: ReactNode
  /** Posição do balão em relação ao elemento filho. Padrão: 'top' */
  position?: 'top' | 'bottom' | 'left' | 'right'
  /** Largura máxima do balão. Padrão: 'w-56' */
  width?: string
  /** Quando true, o balão não é exibido. */
  disabled?: boolean
}

const positionClasses: Record<NonNullable<TooltipProps['position']>, string> = {
  top:    'bottom-full left-1/2 -translate-x-1/2 mb-2',
  bottom: 'top-full left-1/2 -translate-x-1/2 mt-2',
  left:   'right-full top-1/2 -translate-y-1/2 mr-2',
  right:  'left-full top-1/2 -translate-y-1/2 ml-2',
}

/**
 * Componente de tooltip genérico.
 * Envolve `children` e exibe `text` ao passar o mouse.
 *
 * Funciona com botões desabilitados: o wrapper `<span>` absorve os eventos
 * de mouse mesmo quando o botão filho está com `disabled`.
 *
 * @example
 * <Tooltip text="Mensagem de ajuda">
 *   <button disabled>Salvar</button>
 * </Tooltip>
 */
export function Tooltip({ text, children, position = 'top', width = 'w-56', disabled = false }: TooltipProps) {
  return (
    <span className="relative group inline-flex">
      {/* pointer-events-none só quando o tooltip está visível, para capturar hover mesmo em botões disabled */}
      <span className={disabled ? undefined : 'pointer-events-none'}>{children}</span>

      {!disabled && (
        <span
          className={`
            hidden group-hover:block
            absolute z-50
            ${positionClasses[position]}
            ${width}
            px-3 py-2
            bg-gray-800 text-white text-xs leading-snug
            rounded-lg shadow-lg
            whitespace-normal text-center
          `}
        >
          {text}
        </span>
      )}
    </span>
  )
}
