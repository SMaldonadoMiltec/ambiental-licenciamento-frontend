import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { X, Save } from 'lucide-react'
import { toast } from 'react-toastify'
import axios from 'axios'
import { unidadeMedidaService } from '@services/unidadeMedida.service'
import { ROUTES } from '@constants/routes'
import { useFormItem } from '@hooks/useFormItem'
import { useFetch } from '@hooks/useFetch'

export default function UnidadeMedidaForm() {
  const navigate = useNavigate()
  const [name, setName] = useState('')
  const [fkTipoUnidade, setFkTipoUnidade] = useState<number | ''>('')
  const [saving, setSaving] = useState(false)

  const { data: tipos, loading: loadingTipos } = useFetch(
    unidadeMedidaService.listTypes,
    { errorMessage: 'Não foi possível carregar os tipos de unidade.' },
  )

  const { id, isEditing, loadingItem } = useFormItem({
    fetcher: unidadeMedidaService.getById,
    onLoad: (item) => {
      setName(item.name)
      setFkTipoUnidade(item.fkTipoUnidade)
    },
    fallbackRoute: ROUTES.ADMINISTRACAO.UNIDADE_MEDIDA.LIST,
  })

  function handleCancel() {
    navigate(ROUTES.ADMINISTRACAO.UNIDADE_MEDIDA.LIST)
  }

  async function handleSubmit() {
    if (!name.trim()) {
      toast.error('O campo Nome é obrigatório.')
      return
    }
    if (!fkTipoUnidade) {
      toast.error('O campo Tipo de Unidade de Medida é obrigatório.')
      return
    }

    setSaving(true)
    try {
      if (isEditing) {
        const res = await unidadeMedidaService.update(id!, {
          name: name.trim(),
          fkTipoUnidade: Number(fkTipoUnidade),
        })
        toast.success(res.message)
      } else {
        const res = await unidadeMedidaService.create({
          name: name.trim(),
          fkTipoUnidade: Number(fkTipoUnidade),
        })
        toast.success(res.message)
      }
      navigate(ROUTES.ADMINISTRACAO.UNIDADE_MEDIDA.LIST)
    } catch (err) {
      const message = axios.isAxiosError(err)
        ? (err.response?.data?.message ?? 'Ocorreu um erro ao salvar. Tente novamente.')
        : 'Ocorreu um erro ao salvar. Tente novamente.'
      toast.error(message)
    } finally {
      setSaving(false)
    }
  }

  const isLoading = loadingItem || loadingTipos

  return (
    <div className="content-area p-3 sm:p-4 lg:p-6">
      <div className="bg-white border border-gray-200 rounded-lg shadow-lg h-[calc(100vh-8rem)] flex flex-col">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200 bg-linear-to-r from-blue-50 to-indigo-50 shrink-0 rounded-t-lg">
          <h2 className="text-xl font-bold text-gray-900">
            {isEditing ? 'Editar Unidade de Medida' : 'Nova Unidade de Medida'}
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
          {isLoading ? (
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
                  placeholder="Ex: Metro, Hectare, Litro"
                  maxLength={100}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  Tipo de Unidade de Medida
                  <span className="text-red-500 ml-1">*</span>
                </label>
                <select
                  value={fkTipoUnidade}
                  onChange={(e) => setFkTipoUnidade(e.target.value === '' ? '' : Number(e.target.value))}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition bg-white"
                >
                  <option value="">Selecione um tipo...</option>
                  {tipos?.map((tipo) => (
                    <option key={tipo.id} value={tipo.id}>
                      {tipo.symbol ? `${tipo.symbol} – ${tipo.name}` : tipo.name}
                    </option>
                  ))}
                </select>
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
            disabled={saving || isLoading}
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
