import { useNavigate } from 'react-router-dom'
import { ListPage } from '@components/ListPage'
import { activityGroupService } from '@services/activityGroup.service'
import { usePaginatedSearch } from '@hooks/usePaginatedSearch'
import { useDeleteAction } from '@hooks/useDeleteAction'
import { usePermission } from '@hooks/usePermission'
import { ROUTES } from '@constants/routes'
import { PERM } from '@constants/permissions'
import type { TableColumn } from '@interfaces/components/table.interface'
import type { ActivityGroupSimpleResponse } from '@interfaces/pages/activityGroup.interface'

const columns: TableColumn<ActivityGroupSimpleResponse>[] = [
  {
    key: 'name',
    label: 'Nome',
    render: (row) => <span className="text-gray-700">{row.name}</span>,
  },
]

export default function ActivityGroupPage() {
  const navigate = useNavigate()
  const { canView, canInsert, canUpdate, canDelete } = usePermission(PERM.ACTIVITY_GROUP)
  const list = usePaginatedSearch(activityGroupService.search)
  const handleDelete = useDeleteAction(
    (row: ActivityGroupSimpleResponse) => activityGroupService.delete(row.id),
    list.reload,
  )

  return (
    <div className="content-area p-3 sm:p-4 lg:p-6">
      <ListPage
        title="Grupo de Atividade"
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
        onNew={canInsert ? () => navigate(ROUTES.ADMINISTRACAO.GRUPO_ATIVIDADES.CREATE) : undefined}
        onView={canView ? (row) => navigate(ROUTES.ADMINISTRACAO.GRUPO_ATIVIDADES.DETAIL(row.id)) : undefined}
        onEdit={canUpdate ? (row) => navigate(ROUTES.ADMINISTRACAO.GRUPO_ATIVIDADES.EDIT(row.id)) : undefined}
        onDelete={canDelete ? handleDelete : undefined}
        deleteMessage={(row) => `Tem certeza que deseja excluir o Grupo de Atividade "${row.name}"?`}
      />
    </div>
  )
}
