const sizeMap = {
  sm: 'w-4 h-4 border-2',
  md: 'w-6 h-6 border-2',
  lg: 'w-8 h-8 border-[3px]',
}

const colorMap = {
  green: 'border-green-500 border-t-transparent',
  blue:  'border-blue-500 border-t-transparent',
  white: 'border-white border-t-transparent',
  gray:  'border-gray-400 border-t-transparent',
}

interface SpinnerProps {
  size?: keyof typeof sizeMap
  color?: keyof typeof colorMap
  label?: string
  className?: string
}

export function Spinner({ size = 'md', color = 'green', label, className = '' }: SpinnerProps) {
  return (
    <div className={`flex items-center gap-2 ${className}`} role="status" aria-label={label ?? 'Carregando...'}>
      <span className={`${sizeMap[size]} ${colorMap[color]} rounded-full animate-spin shrink-0`} />
      {label && <span className="text-sm text-gray-400">{label}</span>}
    </div>
  )
}
