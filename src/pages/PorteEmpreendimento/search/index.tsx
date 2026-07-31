import { useNavigate } from 'react-router-dom'
import { ListPage } from '@components/ListPage'
import { porteEmpreendimentoService } from '@services/porteEmpreendimento.service'
import { usePaginatedSearch } from '@hooks/usePaginatedSearch'
import { useDeleteAction } from '@hooks/useDeleteAction'
import { usePermission } from '@hooks/usePermission'
import { ROUTES } from '@constants/routes'
import { PERM } from '@constants/permissions'
import type { TableColumn } from '@interfaces/components/table.interface'
import type { EnterpriseSizeResponse } from '@interfaces/pages/porteEmpreendimento.interface'

const columns: TableColumn<EnterpriseSizeResponse>[] = [
  { key: 'name', label: 'Nome', align: 'center' },
]

export default function PorteEmpreendimentoPage() {
  const navigate = useNavigate()
  const { canView, canInsert, canUpdate, canDelete } = usePermission(PERM.PORTE_EMPREENDIMENTO)
  const list = usePaginatedSearch(porteEmpreendimentoService.search)
  const handleDelete = useDeleteAction(
    (row: EnterpriseSizeResponse) => porteEmpreendimentoService.delete(row.id),
    list.reload,
  )

  return (
    <div className="content-area p-3 sm:p-4 lg:p-6">
      <ListPage
        title="Porte do Empreendimento"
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
        onNew={canInsert ? () => navigate(ROUTES.ADMINISTRACAO.PORTE_EMPREENDIMENTO.CREATE) : undefined}
        onView={canView ? (row) => navigate(ROUTES.ADMINISTRACAO.PORTE_EMPREENDIMENTO.DETAIL(row.id)) : undefined}
        onEdit={canUpdate ? (row) => navigate(ROUTES.ADMINISTRACAO.PORTE_EMPREENDIMENTO.EDIT(row.id)) : undefined}
        onDelete={canDelete ? handleDelete : undefined}
        deleteMessage={(row) => `Tem certeza que deseja excluir o Porte do Empreendimento "${row.name}"?`}
      />
    </div>
  )
}
