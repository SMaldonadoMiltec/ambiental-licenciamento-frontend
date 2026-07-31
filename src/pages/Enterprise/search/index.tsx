import { useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { ListPage } from '@components/ListPage'
import { enterpriseService } from '@services/enterprise.service'
import { usePaginatedSearch } from '@hooks/usePaginatedSearch'
import { usePermission } from '@hooks/usePermission'
import { ROUTES } from '@constants/routes'
import { PERM } from '@constants/permissions'
import type { TableColumn } from '@interfaces/components/table.interface'
import type { EnterpriseListItem } from '@interfaces/pages/enterprise.interface'

const situacaoColor = (id?: number): string => {
    switch (id) {
        case 2: return 'bg-green-100 text-green-800'
        case 3: return 'bg-blue-100 text-blue-800'
        default: return 'bg-yellow-100 text-yellow-800'
    }
}

const columns: TableColumn<EnterpriseListItem>[] = [
    {
        key: 'nrEmpreendimento',
        label: 'Número',
        render: (row) => <span className="text-gray-700">{row.nrEmpreendimento ?? '-'}</span>,
    },
    {
        key: 'name',
        label: 'Nome',
        render: (row) => <span className="text-gray-700">{row.name}</span>,
    },
    {
        key: 'primaryActivity',
        label: 'Atividade Principal',
        render: (row) => <span className="text-gray-700">{row.primaryActivity ?? '-'}</span>,
    },
    {
        key: 'situacaoCadastro',
        label: 'Situação Cadastro',
        render: (row) => (
            <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${situacaoColor(row.situacaoCadastroId)}`}>
                {row.situacaoCadastro}
            </span>
        ),
    },
]

export default function EnterpriseSearch() {
    const navigate = useNavigate()
    const { canInsert, canUpdate, canDelete, canView } = usePermission(PERM.EMPREENDIMENTOS)


    const fetchWithLog: typeof enterpriseService.search = useCallback(async (params) => {
        const result = await enterpriseService.search(params)
        return result
    }, [])

    const list = usePaginatedSearch(fetchWithLog)

    return (
        <div className="content-area p-3 sm:p-4 lg:p-6">
            <ListPage
                title="Empreendimento"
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
                onNew={canInsert ? () => navigate(ROUTES.LICENCIAMENTO.EMPREENDIMENTOS.CREATE) : undefined}
                onView={canView ? (row) => navigate(ROUTES.LICENCIAMENTO.EMPREENDIMENTOS.DETAIL(row.id)) : undefined}
                onEdit={(canUpdate) ? (row) => row.canEdit ? navigate(ROUTES.LICENCIAMENTO.EMPREENDIMENTOS.EDIT(row.id)) : undefined : undefined}
                onDelete={canDelete ? async (row) => { await enterpriseService.delete(row.id); list.reload() } : undefined}
                deleteMessage={(row) => `Deseja excluir o empreendimento "${row.name}"?`}
            />
        </div>
    )
}
