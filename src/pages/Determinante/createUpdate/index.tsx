import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { X, Save } from 'lucide-react'
import { toast } from 'react-toastify'
import axios from 'axios'
import { RichTextEditor } from '@components/RichTextEditor'
import { determinanteService } from '@services/determinante.service'
import { ROUTES } from '@constants/routes'
import { useFormItem } from '@hooks/useFormItem'

export default function DeterminanteForm() {
  const navigate = useNavigate()
  const [description, setDescription] = useState('')
  const [saving, setSaving] = useState(false)

  const { id, isEditing, loadingItem } = useFormItem({
    fetcher: determinanteService.getById,
    onLoad: (item) => setDescription(item.description),
    fallbackRoute: ROUTES.ADMINISTRACAO.DETERMINANTES.LIST,
  })

  function handleCancel() {
    navigate(ROUTES.ADMINISTRACAO.DETERMINANTES.LIST)
  }

  async function handleSubmit() {
    const conteudoLimpo = description.replace(/<[^>]*>/g, '').trim()
    if (!conteudoLimpo) {
      toast.error('A descrição é obrigatória.')
      return
    }

    setSaving(true)
    try {
      if (isEditing) {
        const res = await determinanteService.update(id!, { description })
        toast.success(res.message)
      } else {
        const res = await determinanteService.create({ description })
        toast.success(res.message)
      }
      navigate(ROUTES.ADMINISTRACAO.DETERMINANTES.LIST)
    } catch (err) {
      const message = axios.isAxiosError(err)
        ? (err.response?.data?.message ?? 'Ocorreu um erro ao salvar. Tente novamente.')
        : 'Ocorreu um erro ao salvar. Tente novamente.'
      toast.error(message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="content-area p-3 sm:p-4 lg:p-6">
      <div className="bg-white border border-gray-200 rounded-lg shadow-lg h-[calc(100vh-8rem)] flex flex-col">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200 bg-linear-to-r from-blue-50 to-indigo-50 shrink-0 rounded-t-lg">
          <h2 className="text-xl font-bold text-gray-900">
            {isEditing ? 'Editar Determinante' : 'Nova Determinante'}
          </h2>
          <button
            onClick={handleCancel}
            className="p-1.5 text-gray-400 hover:text-gray-600 transition-colors cursor-pointer"
            aria-label="Fechar"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          {loadingItem ? (
            <div className="flex items-center justify-center h-full">
              <span className="w-6 h-6 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
            </div>
          ) : (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                Descrição <span className="text-red-500 ml-1">*</span>
              </label>
              <RichTextEditor
                value={description}
                onChange={setDescription}
                placeholder="Digite a descrição da determinante..."
              />
            </div>
          )}
        </div>

        <div className="shrink-0 flex justify-end space-x-3 px-6 py-4 border-t border-gray-200 bg-gray-50 rounded-b-lg">
          <button
            onClick={handleCancel}
            className="px-4 py-2 text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-100 transition-colors cursor-pointer"
          >
            Cancelar
          </button>
          <button
            onClick={handleSubmit}
            disabled={saving || loadingItem}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors disabled:opacity-50 cursor-pointer"
          >
            {saving ? (
              <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
            ) : (
              <Save className="w-4 h-4" />
            )}
            {saving ? 'Salvando...' : 'Salvar'}
          </button>
        </div>
      </div>
    </div>
  )
}
