import { Search } from 'lucide-react'
import type { TableProps } from '@interfaces/components/table.interface'

export function Table<T>({
  columns,
  data,
  keyExtractor,
  loading = false,
  emptyMessage = 'Nenhum item encontrado',
  emptySubtext,
  searchValue,
  onRowClick,
  actions,
  actionsLabel = 'Ações',
}: TableProps<T>) {
  const colSpan = columns.length + (actions ? 1 : 0)

  const alignClass = (align?: 'left' | 'center' | 'right') => {
    if (align === 'right') return 'text-right'
    if (align === 'center') return 'text-center'
    return 'text-left'
  }

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden relative">
      {loading && data.length > 0 && (
        <div className="absolute inset-0 bg-white bg-opacity-75 flex items-center justify-center z-10">
          <div className="w-5 h-5 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
          <span className="ml-3 text-sm text-gray-600">Carregando...</span>
        </div>
      )}

      {loading && data.length === 0 && (
        <div className="flex items-center justify-center h-64">
          <div className="w-8 h-8 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
          <span className="ml-3 text-gray-600">Carregando...</span>
        </div>
      )}

      {!loading || data.length > 0 ? (
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-gray-50">
                {columns.map((col) => (
                  <th
                    key={String(col.key)}
                    style={{ width: col.width }}
                    className={`px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider ${alignClass(col.align ?? 'center')}`}
                  >
                    {col.label}
                  </th>
                ))}
                {actions && (
                  <th className="px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider text-center">
                    {actionsLabel}
                  </th>
                )}
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-200">
              {data.length === 0 ? (
                <tr>
                  <td colSpan={colSpan}>
                    <div className="text-center py-12">
                      <Search className="w-12 h-12 mx-auto text-gray-400 mb-4" />
                      <p className="text-lg font-medium text-gray-900 mb-2">{emptyMessage}</p>
                      <p className="text-gray-500">
                        {emptySubtext ?? (searchValue ? 'Tente ajustar os filtros de busca' : 'Comece criando um novo item')}
                      </p>
                    </div>
                  </td>
                </tr>
              ) : (
                <>
                  {data.map((row, index) => (
                    <tr
                      key={keyExtractor(row, index)}
                      onClick={() => onRowClick?.(row)}
                      className={`odd:bg-white even:bg-gray-50 hover:bg-blue-50 ${onRowClick ? 'cursor-pointer' : ''}`}
                    >
                      {columns.map((col) => (
                        <td
                          key={String(col.key)}
                          className={`px-6 py-4 whitespace-nowrap text-sm text-gray-900 ${alignClass(col.align ?? 'center')}`}
                        >
                          {col.render
                            ? col.render(row, index)
                            : String((row as Record<string, unknown>)[String(col.key)] ?? '')}
                        </td>
                      ))}
                      {actions && (
                        <td className="px-6 py-4 whitespace-nowrap text-center">
                          <div className="flex items-center justify-center space-x-2">
                            {actions(row)}
                          </div>
                        </td>
                      )}
                    </tr>
                  ))}
                  {Array.from({ length: Math.max(0, 10 - data.length) }).map((_, i) => (
                    <tr key={`empty-${i}`} className="odd:bg-white even:bg-gray-50 pointer-events-none">
                      {columns.map((col) => (
                        <td key={String(col.key)} className={`px-6 py-4 whitespace-nowrap text-sm text-gray-900 ${alignClass(col.align ?? 'center')}`}>
                          {' '}
                        </td>
                      ))}
                      {actions && (
                        <td className="px-6 py-4 whitespace-nowrap text-center">{' '}</td>
                      )}
                    </tr>
                  ))}
                </>
              )}
            </tbody>
          </table>
        </div>
      ) : null}
    </div>
  )
}
