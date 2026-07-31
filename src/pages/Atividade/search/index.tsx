import { useNavigate } from 'react-router-dom'
import { ListPage } from '@components/ListPage'
import { atividadeService } from '@services/atividade.service'
import { usePaginatedSearch } from '@hooks/usePaginatedSearch'
import { useDeleteAction } from '@hooks/useDeleteAction'
import { usePermission } from '@hooks/usePermission'
import { ROUTES } from '@constants/routes'
import { PERM } from '@constants/permissions'
import { truncate } from '@utils/format'
import type { TableColumn } from '@interfaces/components/table.interface'
import type { ActivityListItem } from '@interfaces/pages/atividade.interface'

const columns: TableColumn<ActivityListItem>[] = [
  {
    key: 'code',
    label: 'Código',
    render: (row) => <span className="text-gray-700">{row.code ?? '-'}</span>,
  },
  {
    key: 'name',
    label: 'Nome',
    render: (row) => <span className="text-gray-700">{truncate(row.name, 60)}</span>,
  },
  {
    key: 'pollutionPotential',
    label: 'Potencial Poluidor',
    render: (row) => <span className="text-gray-700">{row.pollutionPotential ?? '-'}</span>,
  },
]

export default function AtividadeSearch() {
  const navigate = useNavigate()
  const { canView, canInsert, canUpdate, canDelete } = usePermission(PERM.ATIVIDADES)
  const list = usePaginatedSearch(atividadeService.search)
  const handleDelete = useDeleteAction(
    (row: ActivityListItem) => atividadeService.delete(row.id),
    list.reload,
  )

  return (
    <div className="content-area p-3 sm:p-4 lg:p-6">
      <ListPage
        title="Atividade"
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
        onNew={canInsert ? () => navigate(ROUTES.ADMINISTRACAO.ATIVIDADES.CREATE) : undefined}
        onView={canView ? (row) => navigate(ROUTES.ADMINISTRACAO.ATIVIDADES.DETAIL(row.id)) : undefined}
        onEdit={canUpdate ? (row) => navigate(ROUTES.ADMINISTRACAO.ATIVIDADES.EDIT(row.id)) : undefined}
        onDelete={canDelete ? handleDelete : undefined}
        deleteMessage={(row) => `Tem certeza que deseja excluir a Atividade "${row.name}"?`}
      />
    </div>
  )
}
