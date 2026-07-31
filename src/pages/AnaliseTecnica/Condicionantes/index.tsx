import { useState, useEffect, useCallback } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, Plus, Pencil, Trash2, GripVertical, Loader2 } from 'lucide-react'
import { toast } from 'react-toastify'
import {
  condicionanteService,
  type CondicionanteEspecifica,
  type ReorderCondicionanteItem,
} from '@services/condicionante.service'
import { getApiError } from '@utils/error'
import { ConfirmModal } from '@components/ConfirmModal'
import { DraggableList } from '@components/DraggableList'

function CondicionanteForm({
  initial,
  loading,
  onSave,
  onCancel,
}: {
  initial: string
  loading: boolean
  onSave: (descricao: string) => void
  onCancel: () => void
}) {
  const [descricao, setDescricao] = useState(initial)

  return (
    <div className="space-y-3">
      <textarea
        value={descricao}
        onChange={(e) => setDescricao(e.target.value)}
        rows={4}
        placeholder="Descrição da condicionante..."
        onPointerDown={(e) => e.stopPropagation()}
        className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
        autoFocus
      />
      <div className="flex justify-end gap-2">
        <button
          type="button"
          onPointerDown={(e) => e.stopPropagation()}
          onClick={onCancel}
          disabled={loading}
          className="px-3 py-1.5 text-sm text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50"
        >
          Cancelar
        </button>
        <button
          type="button"
          onPointerDown={(e) => e.stopPropagation()}
          onClick={() => onSave(descricao)}
          disabled={loading || !descricao.trim()}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-sm text-white bg-blue-600 rounded-lg hover:bg-blue-700 disabled:opacity-50"
        >
          {loading && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
          Salvar
        </button>
      </div>
    </div>
  )
}

export default function CondicionantesPage() {
  const { id } = useParams<{ id: string }>()
  const processoId = Number(id)
  const navigate = useNavigate()

  const [condicionantes, setCondicionantes] = useState<CondicionanteEspecifica[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState<number | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<CondicionanteEspecifica | null>(null)

  const load = useCallback(() => {
    setLoading(true)
    condicionanteService
      .getAll(processoId)
      .then(setCondicionantes)
      .catch((err) => toast.error(getApiError(err, 'Erro ao carregar condicionantes.')))
      .finally(() => setLoading(false))
  }, [processoId])

  useEffect(() => {
    load()
  }, [load])

  const handleCreate = async (descricao: string) => {
    if (!descricao.trim()) return
    setSaving(true)
    try {
      const created = await condicionanteService.create(processoId, { descricao })
      setCondicionantes((prev) => [...prev, created])
      setShowForm(false)
      toast.success('Condicionante adicionada.')
    } catch (err) {
      toast.error(getApiError(err, 'Erro ao criar condicionante.'))
    } finally {
      setSaving(false)
    }
  }

  const handleUpdate = async (id: number, descricao: string) => {
    if (!descricao.trim()) return
    setSaving(true)
    try {
      const updated = await condicionanteService.update(processoId, id, { descricao })
      setCondicionantes((prev) => prev.map((c) => (c.id === id ? updated : c)))
      setEditingId(null)
      toast.success('Condicionante atualizada.')
    } catch (err) {
      toast.error(getApiError(err, 'Erro ao atualizar condicionante.'))
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async () => {
    if (!deleteTarget) return
    setSaving(true)
    try {
      await condicionanteService.delete(processoId, deleteTarget.id)
      setCondicionantes((prev) => prev.filter((c) => c.id !== deleteTarget.id))
      setDeleteTarget(null)
      toast.success('Condicionante excluída.')
    } catch (err) {
      toast.error(getApiError(err, 'Erro ao excluir condicionante.'))
      setDeleteTarget(null)
    } finally {
      setSaving(false)
    }
  }

  const handleReorder = async (newItems: CondicionanteEspecifica[]) => {
    setCondicionantes(newItems)
    const items: ReorderCondicionanteItem[] = newItems.map((c, i) => ({
      id: c.id,
      ordem: i + 1,
    }))
    try {
      await condicionanteService.reorder(processoId, items)
      setCondicionantes((prev) => prev.map((c, i) => ({ ...c, ordem: i + 1 })))
    } catch (err) {
      toast.error(getApiError(err, 'Erro ao salvar ordenação.'))
      load()
    }
  }

  return (
    <div className="content-area p-3 sm:p-4 lg:p-6 space-y-6">
      <div className="flex items-center gap-4">
        <button
          onClick={() => navigate(-1)}
          className="p-2 rounded-lg text-gray-500 hover:text-gray-700 hover:bg-gray-100 transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div>
          <h1 className="text-xl font-bold text-gray-900">Condicionantes</h1>
          <p className="text-sm text-gray-500 mt-0.5">Gerencie as condicionantes vinculadas ao processo</p>
        </div>
        <div className="ml-auto">
          <button
            type="button"
            onClick={() => { setShowForm(true); setEditingId(null) }}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors"
          >
            <Plus className="w-4 h-4" />
            Nova Condicionante
          </button>
        </div>
      </div>

      <div className="bg-white border border-gray-200 rounded-xl shadow-sm">
        {showForm && (
          <div className="px-6 py-5 border-b border-gray-100">
            <p className="text-sm font-semibold text-gray-700 mb-3">Nova Condicionante</p>
            <CondicionanteForm
              initial=""
              loading={saving}
              onSave={handleCreate}
              onCancel={() => setShowForm(false)}
            />
          </div>
        )}

        {loading ? (
          <div className="flex items-center justify-center gap-2 py-16 text-gray-400">
            <Loader2 className="w-5 h-5 animate-spin" />
            <span className="text-sm">Carregando condicionantes...</span>
          </div>
        ) : condicionantes.length === 0 && !showForm ? (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <p className="text-sm text-gray-400">Nenhuma condicionante cadastrada.</p>
            <p className="text-xs text-gray-400 mt-1">Clique em "Nova Condicionante" para adicionar.</p>
          </div>
        ) : (
          <div className="px-4 py-4">
            <DraggableList
              items={condicionantes}
              keyExtractor={(c) => c.id}
              onChange={handleReorder}
              renderItem={(c, i) => (
                <div className="flex items-start gap-4 bg-white border border-gray-100 rounded-lg px-4 py-3 hover:bg-gray-50 transition-colors">
                  <div className="flex items-center gap-2 pt-0.5 shrink-0">
                    <span className="text-xs font-semibold text-gray-400 w-5 text-right">{i + 1}</span>
                    <GripVertical className="w-4 h-4 text-gray-300 cursor-grab active:cursor-grabbing" />
                  </div>

                  <div className="flex-1 min-w-0">
                    {editingId === c.id ? (
                      <CondicionanteForm
                        initial={c.descricao}
                        loading={saving}
                        onSave={(desc) => handleUpdate(c.id, desc)}
                        onCancel={() => setEditingId(null)}
                      />
                    ) : (
                      <p className="text-sm text-gray-800 whitespace-pre-wrap leading-relaxed">{c.descricao}</p>
                    )}
                  </div>

                  {editingId !== c.id && (
                    <div className="flex items-center gap-1 shrink-0 pt-0.5">
                      <button
                        type="button"
                        onPointerDown={(e) => e.stopPropagation()}
                        onClick={() => { setEditingId(c.id); setShowForm(false) }}
                        className="p-1.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                        title="Editar"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onPointerDown={(e) => e.stopPropagation()}
                        onClick={() => setDeleteTarget(c)}
                        className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                        title="Excluir"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  )}
                </div>
              )}
            />
          </div>
        )}
      </div>

      <ConfirmModal
        open={!!deleteTarget}
        variant="danger"
        title="Excluir condicionante?"
        subtitle="Esta ação não pode ser desfeita."
        confirmLabel="Excluir"
        cancelLabel="Cancelar"
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  )
}
