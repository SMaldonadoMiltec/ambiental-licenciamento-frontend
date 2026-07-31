import { useEffect, useState } from 'react'
import { Search } from 'lucide-react'

interface SearchableSelectorProps<T extends { id: number }> {
  placeholder: string
  fetchPage: (search: string, page: number) => Promise<{ items: T[]; totalItems: number }>
  renderItem: (item: T) => React.ReactNode
  isSelected: (item: T) => boolean
  onToggle: (item: T) => void
}

export function SearchableSelector<T extends { id: number }>({
  placeholder,
  fetchPage,
  renderItem,
  isSelected,
  onToggle,
}: SearchableSelectorProps<T>) {
  const [search, setSearch] = useState('')
  const [items, setItems] = useState<T[]>([])
  const [page, setPage] = useState(1)
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(false)

  const load = async (s: string, p: number, reset: boolean) => {
    setLoading(true)
    try {
      const res = await fetchPage(s, p)
      setItems((prev) => (reset ? res.items : [...prev, ...res.items]))
      setTotal(res.totalItems)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    setPage(1)
    load(search, 1, true)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search])

  const hasMore = items.length < total

  const loadMore = () => {
    const next = page + 1
    setPage(next)
    load(search, next, false)
  }

  return (
    <div className="space-y-3">
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder={placeholder}
          className="w-full pl-9 pr-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-300"
        />
      </div>
      <div className="border border-gray-200 rounded-lg max-h-72 overflow-y-auto divide-y divide-gray-100">
        {items.filter((item) => !isSelected(item)).map((item) => (
          <div
            key={item.id}
            className="flex items-center gap-3 px-4 py-3 cursor-pointer transition-colors hover:bg-gray-50"
            onClick={() => onToggle(item)}
          >
            <div className="flex-1 min-w-0">{renderItem(item)}</div>
          </div>
        ))}
        {items.filter((item) => !isSelected(item)).length === 0 && !loading && (
          <p className="text-sm text-gray-400 text-center py-6">Nenhum resultado encontrado.</p>
        )}
        {loading && (
          <div className="flex justify-center py-4">
            <span className="w-5 h-5 border-2 border-green-500 border-t-transparent rounded-full animate-spin" />
          </div>
        )}
        {hasMore && !loading && (
          <button
            onClick={loadMore}
            className="w-full py-2 text-sm text-green-700 hover:bg-green-50 transition-colors cursor-pointer"
          >
            Carregar mais
          </button>
        )}
      </div>
    </div>
  )
}
