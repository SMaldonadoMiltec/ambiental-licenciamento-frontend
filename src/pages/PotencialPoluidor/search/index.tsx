import { useNavigate } from 'react-router-dom'
import { ArrowUpDown } from 'lucide-react'
import { ListPage } from '@components/ListPage'
import { potencialPoluidorService } from '@services/potencialPoluidor.service'
import { usePaginatedSearch } from '@hooks/usePaginatedSearch'
import { useDeleteAction } from '@hooks/useDeleteAction'
import { usePermission } from '@hooks/usePermission'
import { ROUTES } from '@constants/routes'
import { PERM } from '@constants/permissions'
import type { TableColumn } from '@interfaces/components/table.interface'
import type { PollutionPotentialResponse } from '@interfaces/pages/potencialPoluidor.interface'

const columns: TableColumn<PollutionPotentialResponse>[] = [
  { key: 'name', label: 'Nome', align: 'center' },
  { key: 'weight', label: 'Classificação', align: 'center' },
]

export default function PotencialPoluidorPage() {
  const navigate = useNavigate()
  const { canView, canInsert, canUpdate, canDelete } = usePermission(PERM.POTENCIAL_POLUIDOR)
  const list = usePaginatedSearch(potencialPoluidorService.search, { descending: true })
  const handleDelete = useDeleteAction(
    (row: PollutionPotentialResponse) => potencialPoluidorService.delete(row.id),
    list.reload,
  )

  return (
    <div className="content-area p-3 sm:p-4 lg:p-6">
      <ListPage
        title="Potencial Poluidor"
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
        onNew={canInsert ? () => navigate(ROUTES.ADMINISTRACAO.POTENCIAL_POLUIDOR.CREATE) : undefined}
        onView={canView ? (row) => navigate(ROUTES.ADMINISTRACAO.POTENCIAL_POLUIDOR.DETAIL(row.id)) : undefined}
        onEdit={canUpdate ? (row) => navigate(ROUTES.ADMINISTRACAO.POTENCIAL_POLUIDOR.EDIT(row.id)) : undefined}
        onDelete={canDelete ? handleDelete : undefined}
        deleteMessage={(row) => `Tem certeza que deseja excluir o Potencial Poluidor "${row.name}"?`}
        extraActions={canUpdate ? [
          {
            label: 'Ordenar',
            icon: <ArrowUpDown className="w-4 h-4" />,
            onClick: () => navigate(ROUTES.ADMINISTRACAO.POTENCIAL_POLUIDOR.REORDER),
          },
        ] : []}
      />
    </div>
  )
}
