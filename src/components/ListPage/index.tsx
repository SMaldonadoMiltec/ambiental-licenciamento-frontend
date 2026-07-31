import { useState } from 'react'
import { Plus, Eye, Pencil, Trash2, Lock, LockOpen } from 'lucide-react'
import { Table } from '@components/Table'
import { Search } from '@components/Search'
import { Pagination } from '@components/Pagination'
import { ConfirmModal } from '@components/ConfirmModal'
import { ActionTooltip } from '@components/ActionTooltip'
import type { ExtraAction, ListPageProps } from '@interfaces/components/listPage.interface'

const variantClasses: Record<NonNullable<ExtraAction['variant']>, string> = {
  primary: 'bg-blue-600 text-white hover:bg-blue-700',
  secondary: 'border border-gray-300 text-gray-700 hover:bg-gray-100',
  danger: 'bg-red-600 text-white hover:bg-red-700',
}

function ExtraActionButton({ action }: { action: ExtraAction }) {
  const variant = action.variant ?? 'secondary'
  return (
    <button
      onClick={action.onClick}
      className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors cursor-pointer ${variantClasses[variant]}`}
    >
      {action.icon}
      {action.label}
    </button>
  )
}

export function ListPage<T>({
  title,
  columns,
  data,
  keyExtractor,
  loading = false,
  totalItems,
  page,
  pageSize,
  onPageChange,
  onPageSizeChange,
  searchValue,
  onSearchChange,
  searchDebounce = 300,
  onNew,
  newLabel = 'Novo',
  extraActions,
  onView,
  onEdit,
  onDelete,
  deleteMessage,
  showInactiveFilter = false,
  showInactive = false,
  onToggleInactive,
  canToggleActive = false,
  onToggleActive,
  isRowBlocked,
}: ListPageProps<T>) {
  const [deleteTarget, setDeleteTarget] = useState<T | null>(null)
  const [isDeleting, setIsDeleting] = useState(false)

  async function handleConfirmDelete() {
    if (!deleteTarget || !onDelete) return
    setIsDeleting(true)
    try {
      await onDelete(deleteTarget)
    } finally {
      setIsDeleting(false)
      setDeleteTarget(null)
    }
  }

  const hasActions = onView ?? onEdit ?? onDelete ?? canToggleActive

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-900">{title}</h1>

        <div className="flex items-center gap-2">
          {extraActions?.map((action, i) => (
            <ExtraActionButton key={i} action={action} />
          ))}
          {onNew && (
            <button
              onClick={onNew}
              className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              {newLabel}
            </button>
          )}
        </div>
      </div>

      <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
        <div className="flex flex-col md:flex-row gap-4">
          <Search
            value={searchValue}
            onChange={onSearchChange}
            placeholder="Buscar (mín. 3 caracteres)..."
            debounce={searchDebounce}
          />

          {showInactiveFilter && (
            <label className="flex items-center gap-2 text-sm text-gray-700 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={showInactive}
                onChange={(e) => onToggleInactive?.(e.target.checked)}
                className="w-4 h-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
              />
              Mostrar inativos
            </label>
          )}
        </div>
      </div>

      <Table
        columns={columns}
        data={data}
        keyExtractor={(row, index) => keyExtractor(row) ?? index}
        loading={loading}
        searchValue={searchValue}
        actions={
          hasActions
            ? (row) => (
              <>
                {onView && (
                  <ActionTooltip text="Visualizar" position="top">
                    <button
                      onClick={(e) => { e.stopPropagation(); onView(row) }}
                      className="text-gray-600 p-1 rounded hover:text-gray-900 hover:bg-gray-100 transition-colors cursor-pointer"
                    >
                      <Eye className="w-4 h-4" />
                    </button>
                  </ActionTooltip>
                )}

                {onEdit && (
                  <ActionTooltip text="Editar" position="top">
                    <button
                      onClick={(e) => { e.stopPropagation(); onEdit(row) }}
                      className="text-blue-600 p-1 rounded hover:text-blue-900 hover:bg-blue-50 transition-colors cursor-pointer"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                  </ActionTooltip>
                )}

                {canToggleActive && onToggleActive && (
                  <ActionTooltip text={isRowBlocked?.(row) ? 'Desbloquear' : 'Bloquear'} position="top">
                    <button
                      onClick={(e) => { e.stopPropagation(); onToggleActive(row) }}
                      className="text-yellow-600 p-1 rounded hover:text-yellow-900 hover:bg-yellow-50 transition-colors cursor-pointer"
                    >
                      {isRowBlocked?.(row)
                        ? <Lock className="w-4 h-4" />
                        : <LockOpen className="w-4 h-4" />}
                    </button>
                  </ActionTooltip>
                )}

                {onDelete && (
                  <ActionTooltip text="Excluir" position="top">
                    <button
                      onClick={(e) => { e.stopPropagation(); setDeleteTarget(row) }}
                      className="text-red-600 p-1 rounded hover:text-red-900 hover:bg-red-50 transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </ActionTooltip>
                )}
              </>
            )
            : undefined
        }
      />

      <Pagination
        page={page}
        pageSize={pageSize}
        totalItems={totalItems}
        onPageChange={onPageChange}
        onPageSizeChange={onPageSizeChange}
      />

      <ConfirmModal
        open={deleteTarget !== null}
        title="Confirmar Exclusão"
        subtitle="Esta ação não pode ser desfeita."
        description={
          deleteTarget
            ? (deleteMessage ? deleteMessage(deleteTarget) : 'Tem certeza que deseja excluir?')
            : undefined
        }
        confirmLabel="Excluir"
        variant="danger"
        loading={isDeleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  )
}
