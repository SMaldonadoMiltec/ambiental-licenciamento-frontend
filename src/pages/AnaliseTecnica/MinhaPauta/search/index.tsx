import { useState, useEffect, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { toast } from 'react-toastify'
import { ClipboardList, Eye, Forward } from 'lucide-react'
import { Table } from '@components/Table'
import { ActionTooltip } from '@components/ActionTooltip'
import { Search } from '@components/Search'
import { Pagination } from '@components/Pagination'
import { minhaPautaService, type MinhaPautaItem } from '@services/minhaPauta.service'
import type { TableColumn } from '@interfaces/components/table.interface'
import { ROUTES } from '@constants/routes'
import { SituacaoBadge } from '@components/SituacaoBadge'

export default function MinhaPautaPage() {
  const navigate = useNavigate()

  const [data, setData] = useState<MinhaPautaItem[]>([])
  const [loading, setLoading] = useState(false)
  const [totalItems, setTotalItems] = useState(0)
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [search, setSearch] = useState('')

  const loadData = useCallback(async () => {
    setLoading(true)
    try {
      const result = await minhaPautaService.search({
        search: search || undefined,
        page,
        pageSize,
      })
      setData(result.data)
      setTotalItems(result.totalItems)
    } catch {
      toast.error('Erro ao carregar Minha Pauta.')
      setData([])
      setTotalItems(0)
    } finally {
      setLoading(false)
    }
  }, [search, page, pageSize])

  useEffect(() => {
    loadData()
  }, [loadData])

  useEffect(() => {
    setPage(1)
  }, [search])

  const columns: TableColumn<MinhaPautaItem>[] = [
    {
      key: 'numeroProcesso',
      label: 'Número do Processo',
      render: (row) => (
        <span className="font-mono text-sm text-gray-700">{row.numeroProcesso ?? '—'}</span>
      ),
    },
    {
      key: 'requerente',
      label: 'Nome do Requerente',
      render: (row) => <span className="text-gray-900">{row.requerente}</span>,
    },
    {
      key: 'atividadePrimaria',
      label: 'Atividade Primária',
      render: (row) => <span className="text-gray-700">{row.atividadePrimaria || '—'}</span>,
    },
    {
      key: 'situacaoNome',
      label: 'Situação',
      render: (row) => <SituacaoBadge situacaoNome={row.situacaoNome} />,
    },
    {
      key: 'etapaNome',
      label: 'Etapa',
      render: (row) => <span className="text-gray-700">{row.etapaNome || '—'}</span>,
    },
  ]

  return (
    <div className="content-area p-3 sm:p-4 lg:p-6 space-y-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-bold text-gray-900">Minha Pauta</h1>
        <p className="text-sm text-gray-500">Processos sob sua responsabilidade</p>
      </div>

      <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
        <Search
          value={search}
          onChange={(v) => setSearch(v === '' || v.length >= 3 ? v : search)}
          placeholder="Buscar por número, requerente, atividade, situação ou etapa..."
        />
      </div>

      <Table
        columns={columns}
        data={data}
        keyExtractor={(row) => row.id}
        loading={loading}
        emptyMessage="Nenhum processo encontrado"
        emptySubtext={
          search
            ? 'Nenhum processo encontrado para os critérios informados.'
            : 'Não há processos atribuídos à sua pauta.'
        }
        searchValue={search}
        actions={(proc) => (
          <div className="flex items-center justify-center gap-2">
            <ActionTooltip text="Analisar">
              <button
                onClick={() => navigate(ROUTES.ANALISE.MINHA_PAUTA.ANALISAR(proc.id))}
                className="p-1 rounded text-emerald-600 hover:text-emerald-700 hover:bg-emerald-50 transition-colors"
              >
                <ClipboardList className="w-4 h-4" />
              </button>
            </ActionTooltip>
            <ActionTooltip text="Tramitar">
              <button
                onClick={() => navigate(ROUTES.ANALISE.MINHA_PAUTA.TRAMITAR(proc.id))}
                className="p-1 rounded text-purple-600 hover:text-purple-700 hover:bg-purple-50 transition-colors"
              >
                <Forward className="w-4 h-4" />
              </button>
            </ActionTooltip>
            <ActionTooltip text="Detalhes">
              <button
                onClick={() => navigate(ROUTES.ANALISE.MINHA_PAUTA.DETAIL(proc.id))}
                className="p-1 rounded text-gray-500 hover:text-gray-700 hover:bg-gray-100 transition-colors"
              >
                <Eye className="w-4 h-4" />
              </button>
            </ActionTooltip>
          </div>
        )}
      />

      <Pagination
        page={page}
        pageSize={pageSize}
        totalItems={totalItems}
        onPageChange={setPage}
        onPageSizeChange={setPageSize}
      />
    </div>
  )
}
