import { useNavigate } from 'react-router-dom'
import { ListPage } from '@components/ListPage'
import { tipoProcessoService } from '@services/tipoProcesso.service'
import { usePaginatedSearch } from '@hooks/usePaginatedSearch'
import { useDeleteAction } from '@hooks/useDeleteAction'
import { usePermission } from '@hooks/usePermission'
import { ROUTES } from '@constants/routes'
import { PERM } from '@constants/permissions'
import type { TableColumn } from '@interfaces/components/table.interface'
import type { TipoProcessoListItem } from '@services/tipoProcesso.service'

const columns: TableColumn<TipoProcessoListItem>[] = [
  {
    key: 'acronym',
    label: 'Sigla',
    render: (row) => <span className="text-gray-700 font-medium">{row.acronym ?? '-'}</span>,
  },
  {
    key: 'name',
    label: 'Nome',
    render: (row) => <span className="text-gray-700">{row.name}</span>,
  },
  {
    key: 'workflow',
    label: 'Fluxo',
    render: (row) => <span className="text-gray-700">{row.workflow ?? '-'}</span>,
  },
]

export default function TipoProcessoSearch() {
  const navigate = useNavigate()
  const { canView, canInsert, canUpdate, canDelete } = usePermission(PERM.TIPO_PROCESSO)
  const list = usePaginatedSearch(tipoProcessoService.search)
  const handleDelete = useDeleteAction(
    (row: TipoProcessoListItem) => tipoProcessoService.delete(row.id),
    list.reload,
  )

  return (
    <div className="content-area p-3 sm:p-4 lg:p-6">
      <ListPage
        title="Tipo de Processo"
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
        onNew={canInsert ? () => navigate(ROUTES.ADMINISTRACAO.TIPO_PROCESSO.CREATE) : undefined}
        onView={canView ? (row) => navigate(ROUTES.ADMINISTRACAO.TIPO_PROCESSO.DETAIL(row.id)) : undefined}
        onEdit={canUpdate ? (row) => navigate(ROUTES.ADMINISTRACAO.TIPO_PROCESSO.EDIT(row.id)) : undefined}
        onDelete={canDelete ? handleDelete : undefined}
        deleteMessage={(row) => `Tem certeza que deseja excluir o Tipo de Processo "${row.name}"?`}
      />
    </div>
  )
}
