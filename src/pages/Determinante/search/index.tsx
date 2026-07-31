import { useNavigate } from 'react-router-dom'
import { toast } from 'react-toastify'
import { ListPage } from '@components/ListPage'
import { determinanteService } from '@services/determinante.service'
import { usePaginatedSearch } from '@hooks/usePaginatedSearch'
import { useDeleteAction } from '@hooks/useDeleteAction'
import { usePermission } from '@hooks/usePermission'
import { ROUTES } from '@constants/routes'
import { PERM } from '@constants/permissions'
import { stripHtml, truncate } from '@utils/format'
import type { TableColumn } from '@interfaces/components/table.interface'
import type { DeterminanteResponse } from '@interfaces/pages/determinante.interface'

const columns: TableColumn<DeterminanteResponse>[] = [
  {
    key: 'description',
    label: 'Descrição',
    render: (row) => (
      <span className="text-gray-700">
        {truncate(stripHtml(row.description), 30)}
      </span>
    ),
  },
  {
    key: 'isBlocked',
    label: 'Situação',
    align: 'center',
    render: (row) => (
      <span
        className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${!row.isBlocked ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
          }`}
      >
        {!row.isBlocked ? 'Ativo' : 'Bloqueado'}
      </span>
    ),
  },
]

export default function DeterminantePage() {
  const navigate = useNavigate()
  const { canView, canInsert, canUpdate, canDelete } = usePermission(PERM.DETERMINANTES)
  const list = usePaginatedSearch(determinanteService.search)
  const handleDelete = useDeleteAction(
    (row: DeterminanteResponse) => determinanteService.delete(row.id),
    list.reload,
  )

  async function handleDeactivate(row: DeterminanteResponse) {
    try {
      const res = await determinanteService.deactivate(row.id)
      toast.success(res.message)
      list.reload()
    } catch {
      toast.error('Erro ao alterar situação da Determinante.')
    }
  }

  return (
    <div className="content-area p-3 sm:p-4 lg:p-6">
      <ListPage
        title="Determinante"
        columns={columns}
        data={list.data}
        keyExtractor={(row) => row.id}
        loading={list.loading}
        totalItems={list.totalItems}
        page={list.page}
        pageSize={list.pageSize}
        onPageChange={list.setPage}
        onPageSizeChange={list.setPageSize}
        searchValue={list.search}
        onSearchChange={list.setSearch}
        onNew={canInsert ? () => navigate(ROUTES.ADMINISTRACAO.DETERMINANTES.CREATE) : undefined}
        onView={canView ? (row) => navigate(ROUTES.ADMINISTRACAO.DETERMINANTES.DETAIL(row.id)) : undefined}
        onEdit={canUpdate ? (row) => navigate(ROUTES.ADMINISTRACAO.DETERMINANTES.EDIT(row.id)) : undefined}
        canToggleActive={canUpdate}
        onToggleActive={canUpdate ? handleDeactivate : undefined}
        isRowBlocked={(row) => row.isBlocked}
        onDelete={canDelete ? handleDelete : undefined}
        deleteMessage={(row) => `Tem certeza que deseja excluir a Determinante "${truncate(stripHtml(row.description), 60)}"?`}
      />
    </div>
  )
}
