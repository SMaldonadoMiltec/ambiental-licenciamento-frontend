import { useNavigate } from 'react-router-dom'
import { ListPage } from '@components/ListPage'
import { unidadeMedidaService } from '@services/unidadeMedida.service'
import { usePaginatedSearch } from '@hooks/usePaginatedSearch'
import { useDeleteAction } from '@hooks/useDeleteAction'
import { usePermission } from '@hooks/usePermission'
import { ROUTES } from '@constants/routes'
import { PERM } from '@constants/permissions'
import type { TableColumn } from '@interfaces/components/table.interface'
import type { MeasurementUnitResponse } from '@interfaces/pages/unidadeMedida.interface'

const columns: TableColumn<MeasurementUnitResponse>[] = [
  { key: 'name', label: 'Nome', align: 'center' },
  { key: 'tipoSimbolo', label: 'Tipo', align: 'center' },
]

export default function UnidadeMedidaPage() {
  const navigate = useNavigate()
  const { canView, canInsert, canUpdate, canDelete } = usePermission(PERM.UNIDADE_MEDIDA)
  const list = usePaginatedSearch(unidadeMedidaService.search)
  const handleDelete = useDeleteAction(
    (row: MeasurementUnitResponse) => unidadeMedidaService.delete(row.id),
    list.reload,
  )

  return (
    <div className="content-area p-3 sm:p-4 lg:p-6">
      <ListPage
        title="Unidade de Medida"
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
        onNew={canInsert ? () => navigate(ROUTES.ADMINISTRACAO.UNIDADE_MEDIDA.CREATE) : undefined}
        onView={canView ? (row) => navigate(ROUTES.ADMINISTRACAO.UNIDADE_MEDIDA.DETAIL(row.id)) : undefined}
        onEdit={canUpdate ? (row) => navigate(ROUTES.ADMINISTRACAO.UNIDADE_MEDIDA.EDIT(row.id)) : undefined}
        onDelete={canDelete ? handleDelete : undefined}
        deleteMessage={(row) => `Tem certeza que deseja excluir a Unidade de Medida "${row.name}"?`}
      />
    </div>
  )
}
