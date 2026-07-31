import { useState, useEffect, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { toast } from 'react-toastify'
import { Plus, Edit, Filter, Trash2, Eye, RefreshCw } from 'lucide-react'
import { Table } from '@components/Table'
import { Search } from '@components/Search'
import { Pagination } from '@components/Pagination'
import { ConfirmModal } from '@components/ConfirmModal'
import { Tooltip } from '@components/Tooltip'
import { ActionTooltip } from '@components/ActionTooltip'
import { usePermission } from '@hooks/usePermission'
import { PERM, ACTIONS } from '@constants/permissions'
import {
  solicitacaoProcessoService,
  type SolicitacaoProcessoItem,
  type SituacaoLicenciamento,
} from '@services/solicitacaoProcesso.service'
import type { TableColumn } from '@interfaces/components/table.interface'
import { ROUTES } from '@constants/routes'
import { SituacaoBadge } from '@components/SituacaoBadge'

export default function SolicitacaoProcessosPage() {
  const { canInsert, canUpdate, canView, can } = usePermission(PERM.SOLICITACAO_PROCESSOS)
  const navigate = useNavigate()

  const [situacoes, setSituacoes] = useState<SituacaoLicenciamento[]>([])
  const [data, setData] = useState<SolicitacaoProcessoItem[]>([])
  const [loading, setLoading] = useState(false)
  const [totalItems, setTotalItems] = useState(0)
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [search, setSearch] = useState('')
  const [situacaoIdFiltro, setSituacaoIdFiltro] = useState<string>('all')

  const [submitTarget, setSubmitTarget] = useState<SolicitacaoProcessoItem | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const [deleteTarget, setDeleteTarget] = useState<SolicitacaoProcessoItem | null>(null)
  const [isDeleting, setIsDeleting] = useState(false)

  useEffect(() => {
    solicitacaoProcessoService.listSituacoes()
      .then(setSituacoes)
      .catch(() => { /* silencioso — filtro funciona sem as situações */ })
  }, [])

  const loadData = useCallback(async () => {
    setLoading(true)
    try {
      const situacaoId = situacaoIdFiltro === 'all' ? undefined : Number(situacaoIdFiltro)
      const result = await solicitacaoProcessoService.search({
        search: search || undefined,
        situacaoId,
        page,
        pageSize,
      })
      setData(result.data)
      setTotalItems(result.totalItems)
    } catch {
      toast.error('Erro ao carregar solicitações.')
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

  function handleEdit(proc: SolicitacaoProcessoItem) {
    const isIncomplete = proc.situacaoNome === 'Incompleto' || proc.situacaoId === null
    if (!isIncomplete) {
      toast.warning('Este processo já foi submetido e não pode ser editado.')
      return
    }
    navigate(ROUTES.SOLICITACAO_PROCESSOS.EDIT(proc.id))
  }

  async function handleSubmitConfirm() {
    if (!submitTarget) return
    setIsSubmitting(true)
    try {
      await solicitacaoProcessoService.submit(submitTarget.id)
      toast.success('Processo submetido com sucesso!')
      setData((prev) => prev.filter((p) => p.id !== submitTarget.id))
      setSubmitTarget(null)
    } catch {
      toast.error('Erro ao submeter o processo. Tente novamente.')
    } finally {
      setIsSubmitting(false)
    }
  }

  async function handleDeleteConfirm() {
    if (!deleteTarget) return
    setIsDeleting(true)
    try {
      await solicitacaoProcessoService.deleteSolicitacao(deleteTarget.id)
      toast.success('Solicitação excluída com sucesso.')
      setData((prev) => prev.filter((p) => p.id !== deleteTarget.id))
      setTotalItems((prev) => prev - 1)
      setDeleteTarget(null)
    } catch {
      toast.error('Erro ao excluir a solicitação. Tente novamente.')
    } finally {
      setIsDeleting(false)
    }
  }

  const canEdit = (proc: SolicitacaoProcessoItem) =>
    proc.situacaoNome === 'Incompleto' || proc.situacaoId === null

  const columns: TableColumn<SolicitacaoProcessoItem>[] = [
    {
      key: 'requerente',
      label: 'Requerente',
      render: (row) => <span className="text-gray-900">{row.requerente}</span>,
    },
    {
      key: 'identificacaoEmpreendimento',
      label: 'Identificação do empreendimento',
      render: (row) => <span className="text-gray-700">{row.identificacaoEmpreendimento}</span>,
    },
    {
      key: 'numeroProcesso',
      label: 'Número do Processo',
      render: (row) => (
        <span className="text-gray-700 whitespace-nowrap">{row.numeroProcesso ?? '—'}</span>
      ),
    },
    {
      key: 'situacaoNome',
      label: 'Situação',
      render: (row) => <SituacaoBadge situacaoNome={row.situacaoNome} />,
    },
  ]

  return (
    <div className="content-area p-3 sm:p-4 lg:p-6 space-y-6">

      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-900">Solicitações</h1>
        {canInsert && (
          <button
            onClick={() => navigate(ROUTES.SOLICITACAO_PROCESSOS.CREATE)}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            <Plus className="w-4 h-4" />
            Nova Solicitação
          </button>
        )}
      </div>

      <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
        <div className="flex flex-col md:flex-row gap-4">
          <Search
            value={search}
            onChange={(v) => setSearch(v === '' || v.length >= 3 ? v : search)}
            placeholder="Buscar por requerente, empreendimento ou número..."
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
        emptyMessage="Nenhuma solicitação encontrada"
        emptySubtext={
          search || situacaoIdFiltro !== 'all'
            ? 'Tente ajustar os filtros de busca.'
            : 'Você ainda não possui solicitações de processo.'
        }
        searchValue={search}
        actions={(proc) => (
          <div className="flex items-center justify-center gap-2">
            {canView && (
              <ActionTooltip text="Visualizar">
                <button
                  onClick={() => navigate(ROUTES.SOLICITACAO_PROCESSOS.DETAIL(proc.id))}
                  className="p-1 rounded text-blue-500 hover:text-blue-700 hover:bg-blue-50 transition-colors"
                >
                  <Eye className="w-4 h-4" />
                </button>
              </ActionTooltip>
            )}
            {can(ACTIONS.RETIFICARPROCESSO) && (proc.situacaoId === 5 || proc.situacaoId === 6) && (
              <ActionTooltip text="Retificar">
                <button
                  onClick={() => navigate(ROUTES.SOLICITACAO_PROCESSOS.RETIFICAR(proc.id))}
                  className="p-1 rounded text-purple-500 hover:text-purple-700 hover:bg-purple-50 transition-colors"
                >
                  <RefreshCw className="w-4 h-4" />
                </button>
              </ActionTooltip>
            )}
            {canUpdate && (
              canEdit(proc) ? (
                <ActionTooltip text="Editar" position="left">
                  <button
                    onClick={() => handleEdit(proc)}
                    className="p-1 rounded text-amber-500 hover:text-amber-700 hover:bg-amber-50 transition-colors"
                  >
                    <Edit className="w-4 h-4" />
                  </button>
                </ActionTooltip>
              ) : (
                <Tooltip
                  text={`Não é possível editar solicitações com situação "${proc.situacaoNome}". Apenas rascunhos e solicitações Incompleto são editáveis.`}
                  position="left"
                  width="w-64"
                >
                  <button disabled className="p-1 rounded text-gray-300 cursor-not-allowed">
                    <Edit className="w-4 h-4" />
                  </button>
                </Tooltip>
              )
            )}
            {proc.podeExcluir ? (
              <ActionTooltip text="Excluir" position="left">
                <button
                  onClick={() => setDeleteTarget(proc)}
                  className="p-1 rounded text-red-500 hover:text-red-700 hover:bg-red-50 transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </ActionTooltip>
            ) : (
              <Tooltip
                text={
                  proc.situacaoNome !== 'Incompleto'
                    ? `Não é possível excluir solicitações com situação "${proc.situacaoNome}". Apenas solicitações Incompleto podem ser excluídas.`
                    : 'Apenas o requerente ou procurador vinculado pode excluir esta solicitação.'
                }
                position="left"
                width="w-72"
              >
                <button disabled className="p-1 rounded text-gray-300 cursor-not-allowed">
                  <Trash2 className="w-4 h-4" />
                </button>
              </Tooltip>
            )}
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

      <ConfirmModal
        open={submitTarget !== null}
        title="Confirmar Submissão"
        subtitle="Esta ação não poderá ser desfeita."
        description={
          submitTarget
            ? `Deseja submeter o processo de "${submitTarget.requerente}" para análise? Após a submissão, o processo não poderá ser editado.`
            : undefined
        }
        confirmLabel="Submeter"
        cancelLabel="Cancelar"
        variant="info"
        loading={isSubmitting}
        onConfirm={handleSubmitConfirm}
        onCancel={() => setSubmitTarget(null)}
      />

      <ConfirmModal
        open={deleteTarget !== null}
        title="Excluir Solicitação"
        subtitle="Esta ação não poderá ser desfeita."
        description={
          deleteTarget
            ? `Deseja excluir a solicitação de "${deleteTarget.requerente}"? O registro será removido permanentemente.`
            : undefined
        }
        confirmLabel="Excluir"
        cancelLabel="Cancelar"
        variant="danger"
        loading={isDeleting}
        onConfirm={handleDeleteConfirm}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  )
}
