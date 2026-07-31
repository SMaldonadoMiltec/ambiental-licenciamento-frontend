import { useState, useEffect, useCallback } from 'react'
import { formatDate } from '@utils/format'
import { useNavigate } from 'react-router-dom'
import { toast } from 'react-toastify'
import { Eye, FileCheck, Filter } from 'lucide-react'
import { Table } from '@components/Table'
import { ActionTooltip } from '@components/ActionTooltip'
import { Search } from '@components/Search'
import { Pagination } from '@components/Pagination'
import {
  solicitacaoProcessoService,
  type PreProcessoItem,
  type SituacaoLicenciamento,
} from '@services/solicitacaoProcesso.service'
import type { TableColumn } from '@interfaces/components/table.interface'
import { ROUTES } from '@constants/routes'
import { SituacaoBadge } from '@components/SituacaoBadge'

export default function PreProcessosPage() {
  const navigate = useNavigate()

  const [situacoes, setSituacoes] = useState<SituacaoLicenciamento[]>([])
  const [data, setData] = useState<PreProcessoItem[]>([])
  const [loading, setLoading] = useState(false)
  const [totalItems, setTotalItems] = useState(0)
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [search, setSearch] = useState('')
  const [situacaoIdFiltro, setSituacaoIdFiltro] = useState<string>('all')

  useEffect(() => {
    solicitacaoProcessoService.listSituacoes()
      .then(setSituacoes)
      .catch(() => { /* filtro funciona sem as situações */ })
  }, [])

  const loadData = useCallback(async () => {
    setLoading(true)
    try {
      const situacaoId = situacaoIdFiltro === 'all' ? undefined : Number(situacaoIdFiltro)
      const result = await solicitacaoProcessoService.searchPreProcessos({
        search: search || undefined,
        situacaoId,
        page,
        pageSize,
      })
      setData(result.data)
      setTotalItems(result.totalItems)
    } catch {
      toast.error('Erro ao carregar pré-processos.')
      setData([])
      setTotalItems(0)
    } finally {
      setLoading(false)
    }
  }, [search, situacaoIdFiltro, page, pageSize])

  useEffect(() => {
    loadData()
  }, [loadData])

  useEffect(() => {
    setPage(1)
  }, [search, situacaoIdFiltro])

  const columns: TableColumn<PreProcessoItem>[] = [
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
      key: 'dataSolicitacao',
      label: 'Data de Solicitação',
      render: (row) =>
        formatDate(row.dataSolicitacao),
    },
  ]

  return (
    <div className="content-area p-3 sm:p-4 lg:p-6 space-y-6">

      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-bold text-gray-900">Pré-processos</h1>
        <p className="text-sm text-gray-500">Processos aguardando formação para análise</p>
      </div>

      <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
        <div className="flex flex-col md:flex-row gap-4">
          <Search
            value={search}
            onChange={(v) => setSearch(v === '' || v.length >= 3 ? v : search)}
            placeholder="Buscar por número, requerente, atividade ou situação..."
          />
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-gray-400 shrink-0" />
            <select
              value={situacaoIdFiltro}
              onChange={(e) => setSituacaoIdFiltro(e.target.value)}
              className="p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
            >
              <option value="all">Todos os Status</option>
              {situacoes.map((s) => (
                <option key={s.id} value={String(s.id)}>
                  {s.nome}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      <Table
        columns={columns}
        data={data}
        keyExtractor={(row) => row.id}
        loading={loading}
        emptyMessage="Nenhum pré-processo encontrado"
        emptySubtext={
          search || situacaoIdFiltro !== 'all'
            ? 'Nenhum pré-processo encontrado para os critérios informados'
            : 'Nenhum processo aguardando formação no momento.'
        }
        searchValue={search}
        actions={(proc) => (
          <div className="flex items-center justify-center gap-2">
            <ActionTooltip text="Formalizar processo">
              <button
                onClick={() => navigate(ROUTES.ANALISE.PRE_PROCESSOS.FORMAR(proc.id))}
                className="p-1 rounded text-green-600 hover:text-green-700 hover:bg-green-50 transition-colors"
              >
                <FileCheck className="w-4 h-4" />
              </button>
            </ActionTooltip>
            <ActionTooltip text="Detalhes">
              <button
                onClick={() => navigate(ROUTES.ANALISE.PRE_PROCESSOS.DETAIL(proc.id))}
                className="p-1 rounded text-blue-500 hover:text-blue-700 hover:bg-blue-50 transition-colors"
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
