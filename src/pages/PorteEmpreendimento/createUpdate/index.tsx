import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { X, Save } from 'lucide-react'
import { toast } from 'react-toastify'
import axios from 'axios'
import { porteEmpreendimentoService } from '@services/porteEmpreendimento.service'
import { ROUTES } from '@constants/routes'
import { useFormItem } from '@hooks/useFormItem'

export default function PorteEmpreendimentoForm() {
  const navigate = useNavigate()
  const [name, setName] = useState('')
  const [saving, setSaving] = useState(false)

  const { id, isEditing, loadingItem } = useFormItem({
    fetcher: porteEmpreendimentoService.getById,
    onLoad: (item) => setName(item.name),
    fallbackRoute: ROUTES.ADMINISTRACAO.PORTE_EMPREENDIMENTO.LIST,
  })

  function handleCancel() {
    navigate(ROUTES.ADMINISTRACAO.PORTE_EMPREENDIMENTO.LIST)
  }

  async function handleSubmit() {
    if (!name.trim()) {
      toast.error('O campo Nome é obrigatório.')
      return
    }

    setSaving(true)
    try {
      if (isEditing) {
        const res = await porteEmpreendimentoService.update(id!, { name: name.trim() })
        toast.success(res.message)
      } else {
        const res = await porteEmpreendimentoService.create({ name: name.trim() })
        toast.success(res.message)
      }
      navigate(ROUTES.ADMINISTRACAO.PORTE_EMPREENDIMENTO.LIST)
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
            {isEditing ? 'Editar Porte do Empreendimento' : 'Novo Porte do Empreendimento'}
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
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-5">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  Nome
                  <span className="text-red-500 ml-1">*</span>
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Ex: Pequeno, Médio, Grande"
                  maxLength={255}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition"
                />
              </div>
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
