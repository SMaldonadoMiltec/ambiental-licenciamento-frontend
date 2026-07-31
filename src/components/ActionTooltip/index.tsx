import type { ReactNode } from 'react'

const positionClasses = {
  top:    'bottom-full left-1/2 -translate-x-1/2 mb-1.5',
  bottom: 'top-full left-1/2 -translate-x-1/2 mt-1.5',
  left:   'right-full top-1/2 -translate-y-1/2 mr-1.5',
  right:  'left-full top-1/2 -translate-y-1/2 ml-1.5',
}

export function ActionTooltip({
  text,
  children,
  position = 'top',
}: {
  text: string
  children: ReactNode
  position?: keyof typeof positionClasses
}) {
  return (
    <span className="relative group inline-flex">
      {children}
      <span
        className={`
          hidden group-hover:block
          absolute z-50
          ${positionClasses[position]}
          px-2 py-1
          bg-gray-800 text-white text-xs
          rounded shadow-md
          whitespace-nowrap
          pointer-events-none
        `}
      >
        {text}
      </span>
    </span>
  )
}
