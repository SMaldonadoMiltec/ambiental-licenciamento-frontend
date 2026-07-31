import { useEffect, useRef, useState } from 'react'
import { Search as SearchIcon, X } from 'lucide-react'
import type { SearchProps } from '@interfaces/components/search.interface'

export function Search({
  value,
  onChange,
  placeholder = 'Buscar...',
  debounce = 0,
  disabled = false,
  className = '',
}: SearchProps) {
  const [internal, setInternal] = useState(value)
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    setInternal(value)
  }, [value])

  function handleChange(raw: string) {
    setInternal(raw)

    if (debounce > 0) {
      if (timer.current) clearTimeout(timer.current)
      timer.current = setTimeout(() => onChange(raw), debounce)
    } else {
      onChange(raw)
    }
  }

  function handleClear() {
    setInternal('')
    onChange('')
  }

  return (
    <div className={`relative flex-1 ${className}`}>
      <SearchIcon className="absolute left-3 top-3 h-4 w-4 text-gray-400 pointer-events-none" />

      <input
        type="text"
        value={internal}
        onChange={(e) => handleChange(e.target.value)}
        placeholder={placeholder}
        disabled={disabled}
        className="pl-10 w-full p-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
      />

      {internal && !disabled && (
        <button
          type="button"
          onClick={handleClear}
          className="absolute right-3 top-2.5 text-gray-400 hover:text-gray-600 transition-colors"
          aria-label="Limpar pesquisa"
        >
          <X className="w-4 h-4" />
        </button>
      )}
    </div>
  )
}
