import { useState, useEffect, useCallback } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, Plus, Trash2, Download, Loader2, Pencil } from 'lucide-react'
import { toast } from 'react-toastify'
import { parecerService, type Parecer } from '@services/parecer.service'
import { minhaPautaService } from '@services/minhaPauta.service'
import { getApiError } from '@utils/error'
import { ConfirmModal } from '@components/ConfirmModal'
import { Table } from '@components/Table'
import { Pagination } from '@components/Pagination'
import { Search } from '@components/Search'
import { ActionTooltip } from '@components/ActionTooltip'
import type { TableColumn } from '@interfaces/components/table.interface'
import { ROUTES } from '@constants/routes'

export default function ParecerPage() {
  const { id } = useParams<{ id: string }>()
  const processoId = Number(id)
  const navigate = useNavigate()

  const [numeroProcesso, setNumeroProcesso] = useState<string | null>(null)

  const [pareceres, setPareceres] = useState<Parecer[]>([])
  const [totalItems, setTotalItems] = useState(0)
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)

  const [deleteTarget, setDeleteTarget] = useState<Parecer | null>(null)
  const [deleteSaving, setDeleteSaving] = useState(false)
  const [downloadingId, setDownloadingId] = useState<number | null>(null)

  useEffect(() => {
    minhaPautaService.getAnalisar(processoId)
      .then((r) => setNumeroProcesso(r.numero))
      .catch(() => {})
  }, [processoId])

  const load = useCallback(() => {
    setLoading(true)
    parecerService
      .getAll(processoId, { search: search || undefined, page, pageSize })
      .then((result) => {
        setPareceres(result.data ?? [])
        setTotalItems(result.totalItems ?? 0)
      })
      .catch((err) => toast.error(getApiError(err, 'Erro ao carregar pareceres.')))
      .finally(() => setLoading(false))
  }, [processoId, search, page, pageSize])

  useEffect(() => { load() }, [load])

  useEffect(() => { setPage(1) }, [search])

  const handleDelete = async () => {
    if (!deleteTarget) return
    setDeleteSaving(true)
    try {
      await parecerService.delete(processoId, deleteTarget.id)
      setDeleteTarget(null)
      toast.success('Parecer excluído.')
      load()
    } catch (err) {
      toast.error(getApiError(err, 'Erro ao excluir parecer.'))
      setDeleteTarget(null)
    } finally {
      setDeleteSaving(false)
    }
  }

  const handleDownload = async (parecer: Parecer) => {
    setDownloadingId(parecer.id)
    try {
      const url = await parecerService.getDownloadUrl(processoId, parecer.id)
      window.open(url, '_blank', 'noopener,noreferrer')
    } catch (err) {
      toast.error(getApiError(err, 'Erro ao gerar link de download.'))
    } finally {
      setDownloadingId(null)
    }
  }

  const columns: TableColumn<Parecer>[] = [
    {
      key: 'data',
      label: 'Data',
      align: 'center',
      width: '110px',
      render: (row) => new Date(row.data).toLocaleDateString('pt-BR'),
    },
    {
      key: 'tipoNome',
      label: 'Tipo',
      align: 'center',
      render: (row) => row.tipoNome,
    },
    {
      key: 'autorNome',
      label: 'Autor',
      align: 'center',
      render: (row) => row.autorNome,
    },
    {
      key: 'nomeArquivo',
      label: 'Arquivo',
      align: 'center',
      render: (row) => (
        <span className="truncate block max-w-[220px] mx-auto" title={row.nomeArquivo}>
          {row.nomeArquivo}
        </span>
      ),
    },
    {
      key: 'publico',
      label: 'Público',
      align: 'center',
      width: '90px',
      render: (row) =>
        row.publico ? (
          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-green-50 text-green-700 border border-green-200">
            Sim
          </span>
        ) : (
          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-500">
            Não
          </span>
        ),
    },
  ]

  return (
    <div className="content-area p-3 sm:p-4 lg:p-6 space-y-6">
      <div className="flex items-center gap-4">
        <button
          onClick={() => navigate(ROUTES.ANALISE.MINHA_PAUTA.ANALISAR(processoId))}
          className="p-2 rounded-lg text-gray-500 hover:text-gray-700 hover:bg-gray-100 transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div>
          <h1 className="text-xl font-bold text-gray-900">Pareceres</h1>
          {numeroProcesso && (
            <p className="text-sm text-gray-500 mt-0.5">Processo: {numeroProcesso}</p>
          )}
        </div>
        <div className="ml-auto">
          <button
            type="button"
            onClick={() => navigate(ROUTES.ANALISE.MINHA_PAUTA.PARECERES_NOVO(processoId))}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors"
          >
            <Plus className="w-4 h-4" />
            Novo Parecer
          </button>
        </div>
      </div>

      <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
        <Search
          value={search}
          onChange={setSearch}
          placeholder="Buscar por tipo, autor ou arquivo..."
          debounce={300}
        />
      </div>

      <Table
        columns={columns}
        data={pareceres}
        keyExtractor={(row) => row.id}
        loading={loading}
        emptyMessage="Nenhum parecer encontrado"
        emptySubtext={
          search
            ? 'Nenhum parecer encontrado para os critérios informados.'
            : 'Clique em "Novo Parecer" para adicionar.'
        }
        searchValue={search}
        actions={(parecer) => (
          <>
            <ActionTooltip text="Baixar">
              <button
                type="button"
                onClick={() => handleDownload(parecer)}
                disabled={downloadingId === parecer.id}
                className="p-1 rounded text-blue-500 hover:text-blue-700 hover:bg-blue-50 transition-colors disabled:opacity-50"
              >
                {downloadingId === parecer.id
                  ? <Loader2 className="w-4 h-4 animate-spin" />
                  : <Download className="w-4 h-4" />}
              </button>
            </ActionTooltip>

            {parecer.podeExcluir && (
              <ActionTooltip text="Editar">
                <button
                  type="button"
                  onClick={() => navigate(ROUTES.ANALISE.MINHA_PAUTA.PARECERES_EDITAR(processoId, parecer.id))}
                  className="p-1 rounded text-gray-400 hover:text-gray-600 hover:bg-gray-50 transition-colors"
                >
                  <Pencil className="w-4 h-4" />
                </button>
              </ActionTooltip>
            )}

            {parecer.podeExcluir && (
              <ActionTooltip text="Excluir">
                <button
                  type="button"
                  onClick={() => setDeleteTarget(parecer)}
                  className="p-1 rounded text-red-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </ActionTooltip>
            )}
          </>
        )}
      />

      <Pagination
        page={page}
        pageSize={pageSize}
        totalItems={totalItems}
        onPageChange={setPage}
        onPageSizeChange={(size) => { setPageSize(size); setPage(1) }}
      />

      <ConfirmModal
        open={!!deleteTarget}
        variant="danger"
        title="Excluir parecer?"
        subtitle="Esta ação não pode ser desfeita."
        confirmLabel="Excluir"
        cancelLabel="Cancelar"
        loading={deleteSaving}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  )
}
