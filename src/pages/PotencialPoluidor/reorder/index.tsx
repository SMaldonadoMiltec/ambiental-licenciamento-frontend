import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft, GripVertical, Save } from 'lucide-react'
import { toast } from 'react-toastify'
import axios from 'axios'
import { DraggableList } from '@components/DraggableList'
import { useFetch } from '@hooks/useFetch'
import { potencialPoluidorService } from '@services/potencialPoluidor.service'
import { ROUTES } from '@constants/routes'
import type { PollutionPotentialResponse } from '@interfaces/pages/potencialPoluidor.interface'

export default function PotencialPoluidorReorderPage() {
  const navigate = useNavigate()
  const [items, setItems] = useState<PollutionPotentialResponse[]>([])
  const [originalIds, setOriginalIds] = useState<number[]>([])
  const [saving, setSaving] = useState(false)

  const { loading } = useFetch(
    () => potencialPoluidorService.search({ descending: true }),
    {
      onSuccess: (res) => {
        setItems(res.data)
        setOriginalIds(res.data.map((i) => i.id))
      },
      errorMessage: 'Não foi possível carregar os registros.',
    },
  )

  const isDirty = items.some((item, i) => item.id !== originalIds[i])

  async function handleSave() {
    setSaving(true)
    try {
      const res = await potencialPoluidorService.reorder({ ids: [...items].reverse().map((i) => i.id) })
      toast.success(res.message)
      navigate(ROUTES.ADMINISTRACAO.POTENCIAL_POLUIDOR.LIST)
    } catch (err) {
      const message = axios.isAxiosError(err)
        ? (err.response?.data?.message ?? 'Ocorreu um erro ao salvar a ordem.')
        : 'Ocorreu um erro ao salvar a ordem.'
      toast.error(message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="content-area p-3 sm:p-4 lg:p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate(ROUTES.ADMINISTRACAO.POTENCIAL_POLUIDOR.LIST)}
            className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-800 transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            Voltar
          </button>
          <span className="text-gray-300">/</span>
          <h1 className="text-2xl font-bold text-gray-900">Ordenar Potencial Poluidor</h1>
        </div>

        <div className="flex items-center gap-3">
          {isDirty && (
            <span className="text-sm text-amber-600 font-medium">● Alterações não salvas</span>
          )}
          <button
            onClick={handleSave}
            disabled={saving || loading || !isDirty}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
          >
            {saving ? (
              <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
            ) : (
              <Save className="w-4 h-4" />
            )}
            {saving ? 'Salvando...' : 'Salvar ordem'}
          </button>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        {!loading && items.length > 0 && (
          <div className="flex items-center gap-3 px-6 py-3 border-b border-gray-100 text-xs font-semibold text-gray-500 uppercase tracking-wide">
            <span className="w-4 shrink-0" />
            <span className="w-8 shrink-0 text-center">Pos.</span>
            <span className="flex-1">Nome</span>
            <span className="w-36 text-right shrink-0">Classificação</span>
            <span className="w-24 text-right shrink-0">Classif. original</span>
          </div>
        )}

        <div className="p-4">
          {loading ? (
            <div className="flex items-center justify-center py-16">
              <span className="w-7 h-7 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
            </div>
          ) : items.length === 0 ? (
            <p className="text-center text-gray-500 py-16">Nenhum registro encontrado.</p>
          ) : (
            <DraggableList
              items={items}
              onChange={setItems}
              keyExtractor={(item) => item.id}
              renderItem={(item, index, isDragging) => {
                const origPos = originalIds.indexOf(item.id)
                const moved = origPos !== index

                return (
                  <div
                    className={`flex items-center gap-3 px-4 py-3 border rounded-lg select-none transition-colors ${isDragging
                      ? 'bg-blue-50 border-blue-300'
                      : moved
                        ? 'bg-amber-50 border-amber-300'
                        : 'bg-white border-gray-200 hover:border-blue-200 hover:bg-gray-50'
                      }`}
                  >
                    <GripVertical className="w-4 h-4 text-gray-400 shrink-0 cursor-grab active:cursor-grabbing" />

                    <span className="w-8 h-8 flex items-center justify-center rounded-full bg-blue-100 text-blue-700 text-xs font-bold shrink-0">
                      {index + 1}
                    </span>

                    <span className="flex-1 text-sm font-medium text-gray-900">{item.name}</span>

                    <span className="w-36 flex justify-end shrink-0">
                      {moved ? (
                        <span className="flex items-center gap-1.5 font-mono text-xs">
                          <span className="line-through text-gray-400">{item.weight ?? '—'}</span>
                          <span className="text-gray-400">→</span>
                          <span className="px-2 py-0.5 bg-amber-100 text-amber-700 rounded font-semibold">
                            {items.length - index}
                          </span>
                        </span>
                      ) : (
                        <span className="inline-block px-2 py-0.5 bg-gray-100 text-gray-600 rounded text-xs font-mono">
                          {item.weight ?? '—'}
                        </span>
                      )}
                    </span>

                    <span className="w-24 flex justify-end shrink-0">
                      {moved ? (
                        <span className="text-xs text-amber-600 font-medium">era: {item.weight ?? '—'}</span>
                      ) : (
                        <span className="text-xs text-gray-400">—</span>
                      )}
                    </span>
                  </div>
                )
              }}
            />
          )}
        </div>
      </div>
    </div>
  )
}
