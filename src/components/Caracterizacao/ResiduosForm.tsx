import { useState } from 'react'
import { Recycle, Pencil, Trash2 } from 'lucide-react'
import type { ResiduoInput } from '@interfaces/pages/enterprise.interface'
import type { CharacterizationOptions } from '@services/characterizationOptions.service'

export type ResiduosData = { rssItems: ResiduoInput[]; infoItems: ResiduoInput[] }
// eslint-disable-next-line react-refresh/only-export-components
export const defaultResiduos = (): ResiduosData => ({ rssItems: [], infoItems: [] })
// eslint-disable-next-line react-refresh/only-export-components
export function validateResiduos(_data?: ResiduosData): string[] { return [] } // eslint-disable-line @typescript-eslint/no-unused-vars

const css = 'w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500'

type TabKey = 'rss' | 'info'
const emptyRss = (): ResiduoInput => ({ quantidade: 0.00, destinoCategoriaResiduoId: 0, tipoCategoriaSaudeResiduoId: 0, nmComponentes: '', origemResiduoId: 0, destinoFinalResiduoId: 0, tratamentoResiduoId: 0, tipoCategoriaInfoResiduoId: 0, quantidadeDiaria: 0 })
const emptyInfo = (): ResiduoInput => ({ quantidade: 0.00, origemResiduoId: 0, destinoFinalResiduoId: 0, tratamentoResiduoId: 0, tipoCategoriaInfoResiduoId: 0, nmComponentes: '', quantidadeDiaria: 0, destinoCategoriaResiduoId: 0, tipoCategoriaSaudeResiduoId: 0 })

interface Props {
  value: ResiduosData
  onChange: (v: ResiduosData) => void
  disabled?: boolean
  opcoes: Pick<CharacterizationOptions, 'categoriasSaude' | 'tiposCategoriasSaude' | 'destinosCategoria' | 'categoriasInfo' | 'tiposCategoriasInfo' | 'origens' | 'tratamentos' | 'destinosFinais'>
}

export default function ResiduosForm({ value, onChange, disabled, opcoes }: Props) {
  const { categoriasSaude, tiposCategoriasSaude, destinosCategoria, categoriasInfo, tiposCategoriasInfo, origens, tratamentos, destinosFinais } = opcoes
  const [tab, setTab] = useState<TabKey>('rss')
  const [rssForm, setRssForm] = useState(emptyRss())
  const [infoForm, setInfoForm] = useState(emptyInfo())
  const [rssEditIdx, setRssEditIdx] = useState<number | null>(null)
  const [infoEditIdx, setInfoEditIdx] = useState<number | null>(null)
  const [err, setErr] = useState('')

  const handleAddRss = () => {
    if (!rssForm.tipoCategoriaSaudeResiduoId) { setErr('Tipo é obrigatório.'); return }
    if (!rssForm.destinoCategoriaResiduoId) { setErr('Destino é obrigatório.'); return }
    if (!rssForm.quantidade || rssForm.quantidade <= 0) { setErr('Quantidade deve ser maior que zero.'); return }
    if (rssEditIdx !== null) onChange({ ...value, rssItems: value.rssItems.map((x, i) => i === rssEditIdx ? { ...rssForm } : x) })
    else onChange({ ...value, rssItems: [...value.rssItems, { ...rssForm }] })
    setRssForm(emptyRss()); setRssEditIdx(null); setErr('')
  }

  const handleAddInfo = () => {
    if (!infoForm.tipoCategoriaInfoResiduoId) { setErr('Tipo é obrigatório.'); return }
    if (!infoForm.origemResiduoId) { setErr('Origem é obrigatória.'); return }
    if (!infoForm.tratamentoResiduoId) { setErr('Tratamento é obrigatório.'); return }
    if (!infoForm.destinoFinalResiduoId) { setErr('Destino Final é obrigatório.'); return }
    if (!infoForm.quantidade || infoForm.quantidade <= 0) { setErr('Quantidade deve ser maior que zero.'); return }
    if (infoEditIdx !== null) onChange({ ...value, infoItems: value.infoItems.map((x, i) => i === infoEditIdx ? { ...infoForm } : x) })
    else onChange({ ...value, infoItems: [...value.infoItems, { ...infoForm }] })
    setInfoForm(emptyInfo()); setInfoEditIdx(null); setErr('')
  }

  const nomeStr = <T extends { id: number; nome: string }>(arr: T[], id?: number) => arr.find(x => x.id === id)?.nome ?? (id ? String(id) : '-')

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-2 mb-2">
        <Recycle className="w-5 h-5 text-green-700" />
        <p className="text-sm text-gray-500">Informe os resíduos gerados no empreendimento.</p>
      </div>
      <div className="flex gap-2 border-b border-gray-200">
        <button type="button" onClick={() => { setTab('rss'); setErr('') }} className={`px-4 py-2 text-sm font-medium border-b-2 -mb-px ${tab === 'rss' ? 'border-green-600 text-green-700' : 'border-transparent text-gray-500 hover:text-gray-700'}`}>
          RSS (Saúde)
        </button>
        <button type="button" onClick={() => { setTab('info'); setErr('') }} className={`px-4 py-2 text-sm font-medium border-b-2 -mb-px ${tab === 'info' ? 'border-green-600 text-green-700' : 'border-transparent text-gray-500 hover:text-gray-700'}`}>
          Informações de Resíduos
        </button>
      </div>

      {tab === 'rss' && (
        <div className="space-y-4">
          {!disabled && (
            <div className="p-4 bg-green-50 border border-green-200 rounded-lg space-y-4">
              <h4 className="text-sm font-semibold text-gray-700">{rssEditIdx !== null ? 'Editar RSS' : 'Adicionar RSS'}</h4>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Grupo <span className="text-red-500">*</span></label>
                  <select
                    value={tiposCategoriasSaude.find(t => t.id === rssForm.tipoCategoriaSaudeResiduoId)?.parentId ?? 0}
                    onChange={(e) => setRssForm({ ...rssForm, tipoCategoriaSaudeResiduoId: 0, destinoCategoriaResiduoId: 0, _categoriaSaudeId: Number(e.target.value) } as ResiduoInput & { _categoriaSaudeId: number })}
                    className={css}>
                    <option value={0}>Selecione o grupo...</option>
                    {categoriasSaude.map(c => <option key={c.id} value={c.id}>{c.nome}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Tipo <span className="text-red-500">*</span></label>
                  <select value={rssForm.tipoCategoriaSaudeResiduoId} onChange={(e) => setRssForm({ ...rssForm, tipoCategoriaSaudeResiduoId: Number(e.target.value) })} className={css}>
                    <option value={0}>Selecione...</option>
                    {tiposCategoriasSaude.filter(t => {
                      const sel = (rssForm as unknown as Record<string, number>)._categoriaSaudeId ?? tiposCategoriasSaude.find(x => x.id === rssForm.tipoCategoriaSaudeResiduoId)?.parentId ?? 0
                      return sel === 0 || t.parentId === sel
                    }).map(t => <option key={t.id} value={t.id}>{t.nome}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Destino <span className="text-red-500">*</span></label>
                  <select value={rssForm.destinoCategoriaResiduoId} onChange={(e) => setRssForm({ ...rssForm, destinoCategoriaResiduoId: Number(e.target.value) })} className={css}>
                    <option value={0}>Selecione...</option>
                    {destinosCategoria.filter(d => {
                      const sel = (rssForm as unknown as Record<string, number>)._categoriaSaudeId ?? tiposCategoriasSaude.find(x => x.id === rssForm.tipoCategoriaSaudeResiduoId)?.parentId ?? 0
                      return sel === 0 || d.parentId === sel
                    }).map(d => <option key={d.id} value={d.id}>{d.nome}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Quantidade (Kg) <span className="text-red-500">*</span></label>
                  <input type="number" step="0.01" min="0" value={rssForm.quantidade || ''} onChange={(e) => setRssForm({ ...rssForm, quantidade: Number(e.target.value) })} className={css} placeholder="0.00" />
                </div>
                <div className="col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">Componentes</label>
                  <input type="text" value={rssForm.nmComponentes ?? ''} onChange={(e) => setRssForm({ ...rssForm, nmComponentes: e.target.value })} className={css} placeholder="Descrição dos componentes" />
                </div>
              </div>
              {err && <p className="text-sm text-red-500">{err}</p>}
              <div className="flex gap-2">
                <button type="button" onClick={handleAddRss} className="px-4 py-2 text-sm bg-green-700 text-white rounded-lg hover:bg-green-800">{rssEditIdx !== null ? 'Salvar' : 'Adicionar'}</button>
                {rssEditIdx !== null && <button type="button" onClick={() => { setRssForm(emptyRss()); setRssEditIdx(null); setErr('') }} className="px-4 py-2 text-sm border border-gray-300 rounded-lg">Cancelar</button>}
              </div>
            </div>
          )}
          {value.rssItems.length > 0 ? (
            <table className="w-full text-sm border border-gray-200 rounded-lg overflow-hidden">
              <thead className="bg-gray-50"><tr>
                <th className="px-3 py-2 text-left font-medium text-gray-700">Tipo</th>
                <th className="px-3 py-2 text-left font-medium text-gray-700">Destino</th>
                <th className="px-3 py-2 text-left font-medium text-gray-700">Qtd (Kg)</th>
                {!disabled && <th className="px-3 py-2 text-center font-medium text-gray-700">Ações</th>}
              </tr></thead>
              <tbody className="divide-y divide-gray-200">
                {value.rssItems.map((item, idx) => (
                  <tr key={idx} className="hover:bg-gray-50">
                    <td className="px-3 py-2">{nomeStr(tiposCategoriasSaude, item.tipoCategoriaSaudeResiduoId)}</td>
                    <td className="px-3 py-2">{nomeStr(destinosCategoria, item.destinoCategoriaResiduoId)}</td>
                    <td className="px-3 py-2">{item.quantidade.toFixed(2)}</td>
                    {!disabled && <td className="px-3 py-2"><div className="flex justify-center gap-2">
                      <button type="button" onClick={() => { setRssForm({ ...item }); setRssEditIdx(idx); setErr('') }} className="p-1 text-blue-600 hover:bg-blue-50 rounded"><Pencil className="w-4 h-4" /></button>
                      <button type="button" onClick={() => onChange({ ...value, rssItems: value.rssItems.filter((_, i) => i !== idx) })} className="p-1 text-red-600 hover:bg-red-50 rounded"><Trash2 className="w-4 h-4" /></button>
                    </div></td>}
                  </tr>
                ))}
              </tbody>
            </table>
          ) : <p className="text-sm text-gray-400 text-center py-3">Nenhum RSS adicionado.</p>}
        </div>
      )}

      {tab === 'info' && (
        <div className="space-y-4">
          {!disabled && (
            <div className="p-4 bg-green-50 border border-green-200 rounded-lg space-y-4">
              <h4 className="text-sm font-semibold text-gray-700">{infoEditIdx !== null ? 'Editar Resíduo' : 'Adicionar Resíduo'}</h4>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Categoria (Sólidos/Líquidos)</label>
                  <select
                    value={(infoForm as unknown as Record<string, number>)._categoriaInfoId ?? origens.find(o => o.id === infoForm.origemResiduoId)?.parentId ?? 0}
                    onChange={(e) => setInfoForm({ ...infoForm, origemResiduoId: 0, tratamentoResiduoId: 0, destinoFinalResiduoId: 0, _categoriaInfoId: Number(e.target.value) } as ResiduoInput & { _categoriaInfoId: number })}
                    className={css}>
                    <option value={0}>Selecione...</option>
                    {categoriasInfo.map(c => <option key={c.id} value={c.id}>{c.nome}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Tipo <span className="text-red-500">*</span></label>
                  <select value={infoForm.tipoCategoriaInfoResiduoId} onChange={(e) => setInfoForm({ ...infoForm, tipoCategoriaInfoResiduoId: Number(e.target.value) })} className={css}>
                    <option value={0}>Selecione...</option>
                    {tiposCategoriasInfo.map(t => <option key={t.id} value={t.id}>{t.nome}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Origem <span className="text-red-500">*</span></label>
                  <select value={infoForm.origemResiduoId} onChange={(e) => setInfoForm({ ...infoForm, origemResiduoId: Number(e.target.value) })} className={css}>
                    <option value={0}>Selecione...</option>
                    {origens.filter(o => {
                      const sel = (infoForm as unknown as Record<string, number>)._categoriaInfoId ?? origens.find(x => x.id === infoForm.origemResiduoId)?.parentId ?? 0
                      return sel === 0 || o.parentId === sel
                    }).map(o => <option key={o.id} value={o.id}>{o.nome}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Tratamento <span className="text-red-500">*</span></label>
                  <select value={infoForm.tratamentoResiduoId} onChange={(e) => setInfoForm({ ...infoForm, tratamentoResiduoId: Number(e.target.value) })} className={css}>
                    <option value={0}>Selecione...</option>
                    {tratamentos.filter(t => {
                      const sel = (infoForm as unknown as Record<string, number>)._categoriaInfoId ?? origens.find(x => x.id === infoForm.origemResiduoId)?.parentId ?? 0
                      return sel === 0 || t.parentId === sel
                    }).map(t => <option key={t.id} value={t.id}>{t.nome}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Destino Final <span className="text-red-500">*</span></label>
                  <select value={infoForm.destinoFinalResiduoId} onChange={(e) => setInfoForm({ ...infoForm, destinoFinalResiduoId: Number(e.target.value) })} className={css}>
                    <option value={0}>Selecione...</option>
                    {destinosFinais.filter(d => {
                      const sel = (infoForm as unknown as Record<string, number>)._categoriaInfoId ?? origens.find(x => x.id === infoForm.origemResiduoId)?.parentId ?? 0
                      return sel === 0 || d.parentId === sel
                    }).map(d => <option key={d.id} value={d.id}>{d.nome}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Quantidade (Kg ou Litros) <span className="text-red-500">*</span></label>
                  <input type="number" step="0.01" min="0" value={infoForm.quantidade || ''} onChange={(e) => setInfoForm({ ...infoForm, quantidade: Number(e.target.value) })} className={css} placeholder="0.00" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Quantidade Diária (Kg ou Litros)</label>
                  <input type="number" step="0.01" min="0" value={infoForm.quantidadeDiaria || ''} onChange={(e) => setInfoForm({ ...infoForm, quantidadeDiaria: Number(e.target.value) })} className={css} placeholder="0.00" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Componentes</label>
                  <input type="text" value={infoForm.nmComponentes ?? ''} onChange={(e) => setInfoForm({ ...infoForm, nmComponentes: e.target.value })} className={css} />
                </div>
              </div>
              {err && <p className="text-sm text-red-500">{err}</p>}
              <div className="flex gap-2">
                <button type="button" onClick={handleAddInfo} className="px-4 py-2 text-sm bg-green-700 text-white rounded-lg hover:bg-green-800">{infoEditIdx !== null ? 'Salvar' : 'Adicionar'}</button>
                {infoEditIdx !== null && <button type="button" onClick={() => { setInfoForm(emptyInfo()); setInfoEditIdx(null); setErr('') }} className="px-4 py-2 text-sm border border-gray-300 rounded-lg">Cancelar</button>}
              </div>
            </div>
          )}
          {value.infoItems.length > 0 ? (
            <table className="w-full text-sm border border-gray-200 rounded-lg overflow-hidden">
              <thead className="bg-gray-50"><tr>
                <th className="px-3 py-2 text-left font-medium text-gray-700">Tipo</th>
                <th className="px-3 py-2 text-left font-medium text-gray-700">Origem</th>
                <th className="px-3 py-2 text-left font-medium text-gray-700">Tratamento</th>
                <th className="px-3 py-2 text-left font-medium text-gray-700">Destino Final</th>
                <th className="px-3 py-2 text-left font-medium text-gray-700">Qtd</th>
                {!disabled && <th className="px-3 py-2 text-center font-medium text-gray-700">Ações</th>}
              </tr></thead>
              <tbody className="divide-y divide-gray-200">
                {value.infoItems.map((item, idx) => (
                  <tr key={idx} className="hover:bg-gray-50">
                    <td className="px-3 py-2">{nomeStr(tiposCategoriasInfo, item.tipoCategoriaInfoResiduoId)}</td>
                    <td className="px-3 py-2">{nomeStr(origens, item.origemResiduoId)}</td>
                    <td className="px-3 py-2">{nomeStr(tratamentos, item.tratamentoResiduoId)}</td>
                    <td className="px-3 py-2">{nomeStr(destinosFinais, item.destinoFinalResiduoId)}</td>
                    <td className="px-3 py-2">{item.quantidade.toFixed(2)}</td>
                    {!disabled && <td className="px-3 py-2"><div className="flex justify-center gap-2">
                      <button type="button" onClick={() => { setInfoForm({ ...item }); setInfoEditIdx(idx); setErr('') }} className="p-1 text-blue-600 hover:bg-blue-50 rounded"><Pencil className="w-4 h-4" /></button>
                      <button type="button" onClick={() => onChange({ ...value, infoItems: value.infoItems.filter((_, i) => i !== idx) })} className="p-1 text-red-600 hover:bg-red-50 rounded"><Trash2 className="w-4 h-4" /></button>
                    </div></td>}
                  </tr>
                ))}
              </tbody>
            </table>
          ) : <p className="text-sm text-gray-400 text-center py-3">Nenhum residuo adicionado.</p>}
        </div>
      )}
    </div>
  )
}
