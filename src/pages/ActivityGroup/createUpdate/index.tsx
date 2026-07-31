import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { X, Save, Plus, Trash2 } from 'lucide-react'
import { toast } from 'react-toastify'
import axios from 'axios'
import { activityGroupService } from '@services/activityGroup.service'
import { ROUTES } from '@constants/routes'
import { useFormItem } from '@hooks/useFormItem'
import type { FormGroupResponse } from '@interfaces/pages/activityGroup.interface'

export default function ActivityGroupForm() {
  const navigate = useNavigate()
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [formGroupRows, setFormGroupRows] = useState<number[]>([0])
  const [formGroups, setFormGroups] = useState<FormGroupResponse[]>([])
  const [saving, setSaving] = useState(false)

  const { id, isEditing, loadingItem } = useFormItem({
    fetcher: activityGroupService.getById,
    onLoad: (item) => {
      setName(item.name)
      setDescription(item.description ?? '')
      setFormGroupRows(
        item.formGroups.length > 0
          ? item.formGroups.map((fg) => fg.id)
          : [0]
      )
    },
    fallbackRoute: ROUTES.ADMINISTRACAO.GRUPO_ATIVIDADES.LIST,
  })

  useEffect(() => {
    activityGroupService.getFormGroups().then(setFormGroups).catch(() => {})
  }, [])

  function handleAddRow() {
    setFormGroupRows((prev) => [...prev, 0])
  }

  function handleRemoveRow(index: number) {
    setFormGroupRows((prev) => prev.filter((_, i) => i !== index))
  }

  function handleRowChange(index: number, value: number) {
    setFormGroupRows((prev) => prev.map((v, i) => (i === index ? value : v)))
  }

  function handleCancel() {
    navigate(ROUTES.ADMINISTRACAO.GRUPO_ATIVIDADES.LIST)
  }

  async function handleSubmit() {
    if (!name.trim()) {
      toast.error('O campo Nome é obrigatório.')
      return
    }

    const formGroupIds = formGroupRows.filter((v) => v > 0)

    setSaving(true)
    try {
      if (isEditing) {
        const res = await activityGroupService.update(id!, {
          name: name.trim(),
          description: description.trim() || null,
          formGroupIds,
        })
        toast.success(res.message)
      } else {
        const res = await activityGroupService.create({
          name: name.trim(),
          description: description.trim() || null,
          formGroupIds,
        })
        toast.success(res.message)
      }
      navigate(ROUTES.ADMINISTRACAO.GRUPO_ATIVIDADES.LIST)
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
            {isEditing ? 'Editar Grupo de Atividade' : 'Novo Grupo de Atividade'}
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
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  Nome
                  <span className="text-red-500 ml-1">*</span>
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Informe o nome do Grupo de Atividade"
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  Descrição
                </label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Informe a descrição (opcional)"
                  rows={4}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition resize-none"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  Grupo de Formulário
                </label>
                <div className="border border-gray-200 rounded-lg divide-y divide-gray-100 overflow-hidden">
                  {formGroupRows.map((selectedId, index) => (
                    <div key={index} className={`flex items-center gap-2 px-3 py-2 ${index % 2 === 1 ? 'bg-gray-50' : 'bg-white'}`}>
                      <select
                        value={selectedId}
                        onChange={(e) => handleRowChange(index, Number(e.target.value))}
                        className="flex-1 p-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition text-sm bg-white"
                      >
                        <option value={0}>Selecione um grupo de formulário</option>
                        {formGroups.map((fg) => (
                          <option key={fg.id} value={fg.id}>
                            {fg.name}
                          </option>
                        ))}
                      </select>
                      <button
                        type="button"
                        onClick={() => handleRemoveRow(index)}
                        className="p-1.5 text-red-400 hover:text-red-600 hover:bg-red-50 rounded transition-colors cursor-pointer"
                        aria-label="Remover linha"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
                <div className="mt-2 flex justify-end">
                  <button
                    type="button"
                    onClick={handleAddRow}
                    className="flex items-center gap-1.5 px-3 py-2 text-sm border border-blue-600 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    Adicionar grupo de formulário
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="shrink-0 flex justify-end space-x-3 px-6 py-4 border-t border-gray-200 bg-gray-50 rounded-b-lg">
          <button
            type="button"
            onClick={handleCancel}
            className="px-4 py-2 text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-100 transition-colors cursor-pointer"
          >
            Cancelar
          </button>
          <button
            type="button"
            onClick={handleSubmit}
            disabled={saving}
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
