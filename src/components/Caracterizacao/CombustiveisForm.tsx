import { useState } from 'react'
import { Fuel, HelpCircle, Pencil, Trash2 } from 'lucide-react'
import type { CombustivelInput } from '@interfaces/pages/enterprise.interface'
import type { CharacterizationOptions } from '@services/characterizationOptions.service'

export type CombustiveisData = CombustivelInput[]
// eslint-disable-next-line react-refresh/only-export-components
export const defaultCombustiveis = (): CombustiveisData => []
// eslint-disable-next-line react-refresh/only-export-components
export function validateCombustiveis(_data?: CombustiveisData): string[] { return [] } // eslint-disable-line @typescript-eslint/no-unused-vars

const css = 'w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500'

function Tooltip({ text }: { text: string }) {
  return (
    <span className="relative group ml-1 inline-flex align-middle">
      <HelpCircle className="w-4 h-4 text-gray-400 cursor-help" />
      <span className="hidden group-hover:block absolute left-full top-0 ml-2 z-10 w-56 p-2 bg-gray-800 text-white text-xs rounded shadow-lg">{text}</span>
    </span>
  )
}

const emptyForm = () => ({ combustivelId: 0, tipoFonteId: 0, equipamentoConsumidor: '', quantidade: 0.00, unidadeMedidaId: 0 })

interface Props {
  value: CombustiveisData
  onChange: (v: CombustiveisData) => void
  disabled?: boolean
  opcoes: Pick<CharacterizationOptions, 'combustiveis' | 'tiposFonte' | 'unidadesMedida'>
}

export default function CombustiveisForm({ value, onChange, disabled, opcoes }: Props) {
  const { combustiveis, tiposFonte, unidadesMedida } = opcoes
  const [form, setForm] = useState(emptyForm())
  const [editingIdx, setEditingIdx] = useState<number | null>(null)
  const [formError, setFormError] = useState('')
  const reset = () => { setForm(emptyForm()); setEditingIdx(null); setFormError('') }
  const handleAdd = () => {
    if (!form.combustivelId) { setFormError('Combustível é obrigatório.'); return }
    if (!form.tipoFonteId) { setFormError('Tipo de Fonte é obrigatório.'); return }
    if (!form.equipamentoConsumidor.trim()) { setFormError('Equipamento Consumidor é obrigatório.'); return }
    if (!form.quantidade || form.quantidade <= 0) { setFormError('Quantidade deve ser maior que zero.'); return }
    if (!form.unidadeMedidaId) { setFormError('Unidade de Medida é obrigatória.'); return }
    if (editingIdx !== null) { onChange(value.map((item, i) => i === editingIdx ? { ...form } : item)) }
    else { onChange([...value, { ...form }]) }
    reset()
  }
  const nomeComb = (id: number) => combustiveis.find((c) => c.id === id)?.nome ?? String(id)
  const nomeFonte = (id: number) => tiposFonte.find((f) => f.id === id)?.nome ?? String(id)
  const nomeUnidade = (id: number) => unidadesMedida.find((u) => u.id === id)?.nome ?? String(id)
  return (
    <div className="space-y-5">
      <div className="flex items-center gap-2 mb-4">
        <Fuel className="w-5 h-5 text-orange-600" />
        <p className="text-sm text-gray-500">Informe os combustíveis e fontes de energia utilizados no empreendimento.</p>
      </div>
      {!disabled && (
        <div className="p-4 bg-orange-50 border border-orange-200 rounded-lg space-y-4">
          <h4 className="text-sm font-semibold text-gray-700">{editingIdx !== null ? 'Editar registro' : 'Adicionar registro'}</h4>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Combustível <span className="text-red-500">*</span></label>
              <select value={form.combustivelId} onChange={(e) => setForm({ ...form, combustivelId: Number(e.target.value) })} className={css}>
                <option value={0}>Selecione...</option>
                {combustiveis.map((c) => <option key={c.id} value={c.id}>{c.nome}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Tipo de Fonte <span className="text-red-500">*</span></label>
              <select value={form.tipoFonteId} onChange={(e) => setForm({ ...form, tipoFonteId: Number(e.target.value) })} className={css}>
                <option value={0}>Selecione...</option>
                {tiposFonte.map((t) => <option key={t.id} value={t.id}>{t.nome}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Equipamento Consumidor <span className="text-red-500">*</span><Tooltip text="Especificar a potência em MW, se for o caso." /></label>
              <input type="text" value={form.equipamentoConsumidor} onChange={(e) => setForm({ ...form, equipamentoConsumidor: e.target.value })} className={css} placeholder="Ex: Gerador, Caldeira, Motor" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Quantidade <span className="text-red-500">*</span></label>
              <input type="number" step="0.01" min="0" value={form.quantidade || ''} onChange={(e) => setForm({ ...form, quantidade: Number(e.target.value) })} className={css} placeholder="0.00" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Unidade de Medida <span className="text-red-500">*</span></label>
              <select value={form.unidadeMedidaId} onChange={(e) => setForm({ ...form, unidadeMedidaId: Number(e.target.value) })} className={css}>
                <option value={0}>Selecione...</option>
                {unidadesMedida.map((u) => <option key={u.id} value={u.id}>{u.nome}</option>)}
              </select>
            </div>
          </div>
          {formError && <p className="text-sm text-red-500">{formError}</p>}
          <div className="flex gap-2">
            <button type="button" onClick={handleAdd} className="px-4 py-2 text-sm bg-orange-600 text-white rounded-lg hover:bg-orange-700">{editingIdx !== null ? 'Salvar' : 'Adicionar'}</button>
            {editingIdx !== null && <button type="button" onClick={reset} className="px-4 py-2 text-sm border border-gray-300 rounded-lg hover:bg-gray-50">Cancelar</button>}
          </div>
        </div>
      )}
      {value.length > 0 ? (
        <div className="overflow-x-auto">
          <table className="w-full text-sm border border-gray-200 rounded-lg overflow-hidden">
            <thead className="bg-gray-50"><tr>
              <th className="px-4 py-3 text-left font-medium text-gray-700">Combustível</th>
              <th className="px-4 py-3 text-left font-medium text-gray-700">Tipo de Fonte</th>
              <th className="px-4 py-3 text-left font-medium text-gray-700">Equipamento</th>
              <th className="px-4 py-3 text-left font-medium text-gray-700">Qtd</th>
              <th className="px-4 py-3 text-left font-medium text-gray-700">Unidade</th>
              {!disabled && <th className="px-4 py-3 text-center font-medium text-gray-700">Ações</th>}
            </tr></thead>
            <tbody className="divide-y divide-gray-200">
              {value.map((item, idx) => (
                <tr key={idx} className="hover:bg-gray-50">
                  <td className="px-4 py-3">{nomeComb(item.combustivelId)}</td>
                  <td className="px-4 py-3">{nomeFonte(item.tipoFonteId)}</td>
                  <td className="px-4 py-3">{item.equipamentoConsumidor}</td>
                  <td className="px-4 py-3">{item.quantidade.toFixed(2)}</td>
                  <td className="px-4 py-3">{nomeUnidade(item.unidadeMedidaId)}</td>
                  {!disabled && (<td className="px-4 py-3"><div className="flex items-center justify-center gap-2">
                    <button type="button" onClick={() => { setForm({ ...item }); setEditingIdx(idx); setFormError('') }} className="p-1 text-blue-600 hover:bg-blue-50 rounded"><Pencil className="w-4 h-4" /></button>
                    <button type="button" onClick={() => onChange(value.filter((_, i) => i !== idx))} className="p-1 text-red-600 hover:bg-red-50 rounded"><Trash2 className="w-4 h-4" /></button>
                  </div></td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (<p className="text-sm text-gray-400 text-center py-3">Nenhum combustível adicionado.</p>)}
    </div>
  )
}
