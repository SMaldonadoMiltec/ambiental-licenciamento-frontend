import { useState, useEffect, useCallback } from 'react'
import { formatDate } from '@utils/format'
import { createPortal } from 'react-dom'
import { useNavigate } from 'react-router-dom'
import { toast } from 'react-toastify'
import { Eye, UserCheck, Forward, Loader2 } from 'lucide-react'
import { Table } from '@components/Table'
import { ActionTooltip } from '@components/ActionTooltip'
import { Search } from '@components/Search'
import { Pagination } from '@components/Pagination'
import {
  pautaGeralService,
  type PautaGeralItem,
  type AssumirProcessoModal,
} from '@services/pautaGeral.service'
import type { TableColumn } from '@interfaces/components/table.interface'
import { ROUTES } from '@constants/routes'
import { SituacaoBadge } from '@components/SituacaoBadge'

function AssumirModal({
  processo,
  onConfirm,
  onClose,
  loading,
}: {
  processo: AssumirProcessoModal
  onConfirm: () => void
  onClose: () => void
  loading: boolean
}) {
  return createPortal(
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-2xl mx-4">
        <div className="p-6 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900">Confirmar - Assumir Processo</h2>
          <p className="text-sm text-gray-500 mt-1">
            Você está prestes a assumir a análise técnica deste processo.
          </p>
        </div>

        <div className="p-6 space-y-3 text-sm">
          <div className="grid grid-cols-2 gap-x-4 gap-y-2">
            <div>
              <span className="text-gray-500">Número do processo</span>
              <p className="font-medium text-gray-900">{processo.numeroProcesso ?? '—'}</p>
            </div>
            <div>
              <span className="text-gray-500">Requerente</span>
              <p className="font-medium text-gray-900">{processo.requerente}</p>
            </div>
            <div>
              <span className="text-gray-500">Data da solicitação</span>
              <p className="font-medium text-gray-900">
                {formatDate(processo.dataSolicitacao)}
              </p>
            </div>
            <div>
              <span className="text-gray-500">Responsável técnico</span>
              <p className="font-medium text-gray-900">{processo.responsavelTecnico ?? '—'}</p>
            </div>
            <div>
              <span className="text-gray-500">Nº empreendimento</span>
              <p className="font-medium text-gray-900">{processo.nrEmpreendimento || '—'}</p>
            </div>
            <div>
              <span className="text-gray-500">Nome do empreendimento</span>
              <p className="font-medium text-gray-900">{processo.nomeEmpreendimento || '—'}</p>
            </div>
          </div>

          {processo.atividadesRealizadas.length > 0 && (
            <div>
              <span className="text-gray-500">Atividades realizadas</span>
              <ul className="mt-1 space-y-0.5">
                {processo.atividadesRealizadas.map((atv, i) => (
                  <li key={i} className="font-medium text-gray-900">• {atv}</li>
                ))}
              </ul>
            </div>
          )}
        </div>

        <div className="p-6 border-t border-gray-200 flex justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50"
          >
            Cancelar
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={loading}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 disabled:opacity-50"
          >
            {loading && <Loader2 className="w-4 h-4 animate-spin" />}
            Confirmar
          </button>
        </div>
      </div>
    </div>,
    document.body
  )
}

export default function PautaGeralPage() {
  const navigate = useNavigate()

  const [centroNomes, setCentroNomes] = useState<string[]>([])
  const [data, setData] = useState<PautaGeralItem[]>([])
  const [loading, setLoading] = useState(false)
  const [totalItems, setTotalItems] = useState(0)
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [search, setSearch] = useState('')

  const [modalProcesso, setModalProcesso] = useState<AssumirProcessoModal | null>(null)
  const [assumindoId, setAssumindoId] = useState<number | null>(null)
  const [confirmando, setConfirmando] = useState(false)

  const loadData = useCallback(async () => {
    setLoading(true)
    try {
      const result = await pautaGeralService.search({
        search: search || undefined,
        page,
        pageSize,
      })
      setCentroNomes(result.centroNomes)
      setData(result.data)
      setTotalItems(result.totalItems)
    } catch {
      toast.error('Erro ao carregar Pauta Geral.')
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

  const handleAbrirAssumirModal = async (id: number) => {
    setAssumindoId(id)
    try {
      const dados = await pautaGeralService.getAssumirModal(id)
      setModalProcesso(dados)
    } catch {
      toast.error('Erro ao carregar dados do processo.')
      setAssumindoId(null)
    }
  }

  const handleConfirmarAssumir = async () => {
    if (!modalProcesso) return
    setConfirmando(true)
    try {
      await pautaGeralService.assumir(modalProcesso.id)
      toast.success('Processo assumido com sucesso.')
      setModalProcesso(null)
      setAssumindoId(null)
      loadData()
    } catch {
      toast.error('Erro ao assumir o processo.')
    } finally {
      setConfirmando(false)
    }
  }

  const handleFecharModal = () => {
    setModalProcesso(null)
    setAssumindoId(null)
  }

  const columns: TableColumn<PautaGeralItem>[] = [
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
      key: 'estagioNome',
      label: 'Etapa',
      render: (row) => <span className="text-gray-700">{row.estagioNome || '—'}</span>,
    },
  ]

  return (
    <div className="content-area p-3 sm:p-4 lg:p-6 space-y-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-bold text-gray-900">Pauta Geral</h1>
        {centroNomes.length > 0 && (
          <p className="text-sm text-gray-500">{centroNomes.join(' · ')}</p>
        )}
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
            : 'Nenhum processo disponível na Pauta Geral do seu setor.'
        }
        searchValue={search}
        actions={(proc) => (
          <div className="flex items-center justify-center gap-2">
            <ActionTooltip text="Assumir processo">
              <button
                onClick={() => handleAbrirAssumirModal(proc.id)}
                disabled={assumindoId === proc.id}
                className="p-1 rounded text-blue-600 hover:text-blue-700 hover:bg-blue-50 transition-colors disabled:opacity-40"
              >
                {assumindoId === proc.id && !modalProcesso
                  ? <Loader2 className="w-4 h-4 animate-spin" />
                  : <UserCheck className="w-4 h-4" />}
              </button>
            </ActionTooltip>
            <ActionTooltip text="Tramitar">
              <button
                onClick={() => navigate(ROUTES.ANALISE.PAUTA_GERAL.TRAMITAR(proc.id))}
                className="p-1 rounded text-purple-600 hover:text-purple-700 hover:bg-purple-50 transition-colors"
              >
                <Forward className="w-4 h-4" />
              </button>
            </ActionTooltip>
            <ActionTooltip text="Detalhes">
              <button
                onClick={() => navigate(ROUTES.ANALISE.PAUTA_GERAL.DETAIL(proc.id))}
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

      {modalProcesso && (
        <AssumirModal
          processo={modalProcesso}
          onConfirm={handleConfirmarAssumir}
          onClose={handleFecharModal}
          loading={confirmando}
        />
      )}
    </div>
  )
}
