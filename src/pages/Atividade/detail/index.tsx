import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft, Activity, ChevronDown } from 'lucide-react'
import { atividadeService } from '@services/atividade.service'
import { useDetailItem } from '@hooks/useDetailItem'
import { ROUTES } from '@constants/routes'
import { stripHtml } from '@utils/format'
import type { ActivityDetail, ActivityDocumentDetail, ActivityDeterminantDetail } from '@interfaces/pages/atividade.interface'

export default function AtividadeDetail() {
  const navigate = useNavigate()
  const { item: originalItem, loading } = useDetailItem<ActivityDetail>(
    atividadeService.getById,
    ROUTES.ADMINISTRACAO.ATIVIDADES.LIST,
  )
  const [item, setItem] = useState<ActivityDetail | null>(null)
  const [correctingPreload, setCorrectingPreload] = useState(false)

  const [expanded, setExpanded] = useState<Set<number>>(new Set())
  const toggleCollapse = (id: number) =>
    setExpanded((prev) => {
      const next = new Set(prev)
      if (next.has(id)) { next.delete(id) } else { next.add(id) }
      return next
    })

  useEffect(() => {
    if (!originalItem) {
      setItem(null)
      return
    }

    setCorrectingPreload(true)
    const correctPreloaded = async () => {
      try {

      const preloads = await Promise.all(
        originalItem.processTypes.map((pt) =>
          atividadeService
            .getProcessTypePreload(pt.processTypeId)
            .then((p) => {
              return {
                processTypeId: pt.processTypeId,
                aptId: pt.id,
                docs: new Set(p.documents.map((d) => d.id)),
                dets: new Set(p.determinants.map((d) => d.id)),
              }
            })
            .catch(() => ({
              processTypeId: pt.processTypeId,
              aptId: pt.id,
              docs: new Set<number>(),
              dets: new Set<number>(),
            }))
        )
      )
      
      const correctedDocs: ActivityDocumentDetail[] = originalItem.documents.map((d) => {
        const preload = preloads.find((p) => 
          p.aptId === d.activityProcessTypeId || 
          (d.activityProcessTypeId === null && preloads.length > 0 && p.aptId === originalItem.processTypes[0]?.id)
        )
        const isPreloaded = preload ? preload.docs.has(d.documentId) : false
        return { ...d, isPreloaded }
      })

      const correctedDets: ActivityDeterminantDetail[] = originalItem.determinants.map((d) => {
        const preload = preloads.find((p) => 
          p.aptId === d.activityProcessTypeId || 
          (d.activityProcessTypeId === null && preloads.length > 0 && p.aptId === originalItem.processTypes[0]?.id)
        )
        const isPreloaded = preload ? preload.dets.has(d.determinantId) : false
        return { ...d, isPreloaded }
      })

      setItem({
        ...originalItem,
        documents: correctedDocs,
        determinants: correctedDets,
      })
      } catch {
        setItem(originalItem)
      } finally {
        setCorrectingPreload(false)
      }
    }

    correctPreloaded()
  }, [originalItem])

  const field = (label: string, value: string | number | boolean | null | undefined) => {
    if (value === null || value === undefined || value === '') return null
    const display = typeof value === 'boolean' ? (value ? 'Sim' : 'Não') : String(value)
    return (
      <div>
        <p className="text-xs font-medium text-gray-400 uppercase tracking-wide mb-1">{label}</p>
        <p className="text-sm text-gray-800">{display}</p>
      </div>
    )
  }

  return (
    <div className="content-area p-3 sm:p-4 lg:p-6 space-y-4">
      <button
        onClick={() => navigate(ROUTES.ADMINISTRACAO.ATIVIDADES.LIST)}
        className="flex items-center gap-1.5 text-sm text-gray-600 hover:text-gray-900 transition-colors cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" />
        Voltar
      </button>

      {loading || correctingPreload ? (
        <div className="flex items-center justify-center py-20">
          <span className="w-6 h-6 border-2 border-green-500 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : item ? (
        <div className="space-y-4">
          <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden">
            <div className="bg-gray-50 border-b border-gray-200 border-l-[3px] border-l-green-700 rounded-tl-xl px-4 py-3 sm:px-6 sm:py-4 flex items-center gap-3">
              <div className="w-9 h-9 bg-white border border-gray-200 rounded-lg flex items-center justify-center shrink-0">
                <Activity className="w-5 h-5 text-green-700" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-sm sm:text-base font-bold text-gray-800">Visualizar Atividade</p>
                <p className="text-xs text-gray-400 truncate">{item.name}</p>
              </div>
            </div>

            <div className="px-4 py-5 sm:px-6 sm:py-6">
              <p className="text-sm font-semibold text-gray-700 mb-4">Dados Gerais</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
                {field('Grupo de Atividade', item.activityGroupName)}
                {field('Nome', item.name)}
                {field('Unidade de Medida', item.measurementUnitName)}
                {field('Potencial Poluidor', item.pollutionPotentialName)}
                {field('Arquivo Shape Obrigatório?', item.shapeRequired)}
                {field('Tipo de Geometria', item.geometryTypeName)}
                {field('Código CNAE', item.cnaeCode)}
                {field('Descrição CNAE', item.cnaeDescription)}
              </div>
            </div>
          </div>

          <div className="bg-white border border-gray-200 rounded-xl shadow-sm px-4 py-4 sm:px-6 sm:py-5">
            <p className="text-sm font-semibold text-gray-700 mb-3">Portes</p>
            {item.sizes.length === 0 ? (
              <p className="text-sm text-gray-400">Nenhum porte configurado.</p>
            ) : (
              <div className="overflow-x-auto -mx-4 sm:mx-0">
                <div className="inline-block min-w-full align-middle px-4 sm:px-0">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-gray-100">
                      <th className="text-left text-xs font-medium text-gray-500 uppercase pb-2 pr-4">Porte</th>
                      <th className="text-left text-xs font-medium text-gray-500 uppercase pb-2 pr-4">Faixa Inicial</th>
                      <th className="text-left text-xs font-medium text-gray-500 uppercase pb-2">Faixa Final</th>
                    </tr>
                  </thead>
                  <tbody>
                    {item.sizes.map((s, i) => (
                      <tr key={s.id} className={i % 2 === 0 ? 'bg-white' : 'bg-slate-50'}>
                        <td className="py-2.5 pr-4 text-sm text-gray-700">{s.enterpriseSizeName}</td>
                        <td className="py-2.5 pr-4 text-sm text-gray-700">{s.rangeStart}</td>
                        <td className="py-2.5 text-sm text-gray-700">{s.rangeEnd}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                </div>
              </div>
            )}
          </div>

          <div className="space-y-3">
            <p className="text-sm font-semibold text-gray-700 px-1">Tipo de Processo</p>
            {item.processTypes.length === 0 ? (
              <div className="bg-white border border-gray-200 rounded-xl shadow-sm px-6 py-5">
                <p className="text-sm text-gray-400">Nenhum tipo de processo configurado.</p>
              </div>
            ) : (
              item.processTypes.map((pt) => (
                <div key={pt.id} className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
                  <button
                    onClick={() => toggleCollapse(pt.id)}
                    className="w-full flex items-center gap-3 px-4 py-3 sm:px-5 bg-slate-100 border-b border-slate-200 hover:bg-slate-200 transition-colors cursor-pointer text-left"
                  >
                    <ChevronDown className={`w-4 h-4 text-slate-400 shrink-0 transition-transform duration-300 ${expanded.has(pt.id) ? '' : '-rotate-90'}`} />
                    <p className="text-sm font-semibold text-slate-800 flex-1 min-w-0 truncate sm:text-base">{pt.processTypeName}</p>
                  </button>

                  <div className={`grid transition-[grid-template-rows] duration-300 ease-in-out ${expanded.has(pt.id) ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'}`}>
                  <div className="overflow-hidden">
                  <div className="grid grid-cols-1 xl:grid-cols-3 divide-y xl:divide-y-0 xl:divide-x divide-slate-200">
                    <div className="flex flex-col">
                      <div className="px-4 py-2 bg-slate-50 border-b border-slate-200 border-t-[3px] border-t-blue-500">
                          <p className="text-xs font-bold text-slate-600 uppercase tracking-widest">Documentos</p>
                      </div>
                        {(() => {
                          const docs = item.documents.filter((d) => !d.isStudy && (d.activityProcessTypeId === pt.id || d.activityProcessTypeId === null))
                          const preloaded = docs.filter((d) => d.isPreloaded)
                          const userItems = docs.filter((d) => !d.isPreloaded)
                          
                          if (docs.length === 0) {
                            return <p className="px-4 py-4 text-sm text-gray-400 italic">Nenhum item.</p>
                          }
                          
                          return (
                            <>
                              {preloaded.length > 0 && (
                                <>
                                  <div className="px-4 py-1.5 bg-slate-50 border-b border-slate-200">
                                    <p className="text-xs font-semibold text-blue-800">📌 Pré-configurados</p>
                                  </div>
                                  <div className="divide-y divide-slate-100 bg-slate-50/50">
                                    {preloaded.map((d) => (
                                      <div key={d.id} className="flex items-center justify-between gap-3 px-4 py-2.5">
                                        <span className="text-sm text-gray-700 flex-1 min-w-0">{d.name}</span>
                                        {d.isRequired && (
                                          <span className="shrink-0 px-1.5 py-0.5 text-xs bg-red-50 text-red-600 border border-red-200 rounded">Obrigatório</span>
                                        )}
                                      </div>
                                    ))}
                                  </div>
                                </>
                              )}
                              {userItems.length > 0 && (
                                <>
                                  {preloaded.length > 0 && (
                                    <div className="px-4 py-1.5 bg-slate-50 border-b border-slate-200 border-t border-slate-300">
                                      <p className="text-xs font-semibold text-blue-800">Específicos da atividade</p>
                                    </div>
                                  )}
                                  <div className="divide-y divide-slate-100">
                                    {userItems.map((d) => (
                                      <div key={d.id} className="flex items-center justify-between gap-3 px-4 py-2.5">
                                        <span className="text-sm text-gray-700 flex-1 min-w-0">{d.name}</span>
                                        {d.isRequired && (
                                          <span className="shrink-0 px-1.5 py-0.5 text-xs bg-red-50 text-red-600 border border-red-200 rounded">Obrigatório</span>
                                        )}
                                      </div>
                                    ))}
                                  </div>
                                </>
                              )}
                            </>
                          )
                        })()}
                    </div>

                    <div className="flex flex-col">
                      <div className="px-4 py-2 bg-slate-50 border-b border-slate-200 border-t-[3px] border-t-emerald-500">
                        <p className="text-xs font-bold text-slate-600 uppercase tracking-widest">Tipos de Estudo</p>
                      </div>
                        {(() => {
                          const studies = item.documents.filter((d) => d.isStudy && (d.activityProcessTypeId === pt.id || d.activityProcessTypeId === null))
                          const preloaded = studies.filter((s) => s.isPreloaded)
                          const userItems = studies.filter((s) => !s.isPreloaded)
                          
                          if (studies.length === 0) {
                            return <p className="px-4 py-4 text-sm text-gray-400 italic">Nenhum item.</p>
                          }
                          
                          return (
                            <>
                              {preloaded.length > 0 && (
                                <>
                                  <div className="px-4 py-1.5 bg-slate-50 border-b border-slate-200">
                                    <p className="text-xs font-semibold text-blue-800">📌 Pré-configurados</p>
                                  </div>
                                  <div className="divide-y divide-slate-100 bg-slate-50/50">
                                    {preloaded.map((s) => (
                                      <div key={s.id} className="flex items-center justify-between gap-3 px-4 py-2.5">
                                        <span className="text-sm text-gray-700 flex-1 min-w-0">{s.name}</span>
                                        {s.isRequired && (
                                          <span className="shrink-0 px-1.5 py-0.5 text-xs bg-red-50 text-red-600 border border-red-200 rounded">Obrigatório</span>
                                        )}
                                      </div>
                                    ))}
                                  </div>
                                </>
                              )}
                              {userItems.length > 0 && (
                                <>
                                  <div className="px-4 py-1.5 bg-slate-50 border-b border-slate-200 border-t border-slate-300">
                                    <p className="text-xs font-semibold text-blue-800">Específicos da atividade</p>
                                  </div>
                                  <div className="divide-y divide-slate-100">
                                    {userItems.map((s) => (
                                      <div key={s.id} className="flex items-center justify-between gap-3 px-4 py-2.5">
                                        <span className="text-sm text-gray-700 flex-1 min-w-0">{s.name}</span>
                                        {s.isRequired && (
                                          <span className="shrink-0 px-1.5 py-0.5 text-xs bg-red-50 text-red-600 border border-red-200 rounded">Obrigatório</span>
                                        )}
                                      </div>
                                    ))}
                                  </div>
                                </>
                              )}
                            </>
                          )
                        })()}
                    </div>

                    <div className="flex flex-col">
                      <div className="px-4 py-2 bg-slate-50 border-b border-slate-200 border-t-[3px] border-t-amber-500">
                          <p className="text-xs font-bold text-slate-600 uppercase tracking-widest">Condicionantes</p>
                      </div>
                        {(() => {
                          const dets = item.determinants.filter((d) => d.activityProcessTypeId === pt.id || d.activityProcessTypeId === null)
                          const preloaded = dets.filter((d) => d.isPreloaded)
                          const userItems = dets.filter((d) => !d.isPreloaded)
                          
                          if (dets.length === 0) {
                            return <p className="px-4 py-4 text-sm text-gray-400 italic">Nenhum item.</p>
                          }
                          
                          return (
                            <>
                              {preloaded.length > 0 && (
                                <>
                                  <div className="px-4 py-1.5 bg-slate-50 border-b border-slate-200">
                                    <p className="text-xs font-semibold text-blue-800">📌 Pré-configurados</p>
                                  </div>
                                  <div className="divide-y divide-slate-100 bg-slate-50/50">
                                    {preloaded.map((d) => (
                                      <div key={d.id} className="flex items-center px-4 py-2.5">
                                        <span className="text-sm text-gray-700">{stripHtml(d.description)}</span>
                                      </div>
                                    ))}
                                  </div>
                                </>
                              )}
                              {userItems.length > 0 && (
                                <>
                                  {preloaded.length > 0 && (
                                    <div className="px-4 py-1.5 bg-slate-50 border-b border-slate-200 border-t border-slate-300">
                                      <p className="text-xs font-semibold text-blue-800">Específicos da atividade</p>
                                    </div>
                                  )}
                                  <div className="divide-y divide-slate-100">
                                    {userItems.map((d) => (
                                      <div key={d.id} className="flex items-center px-4 py-2.5">
                                        <span className="text-sm text-gray-700">{stripHtml(d.description)}</span>
                                      </div>
                                    ))}
                                  </div>
                                </>
                              )}
                            </>
                          )
                        })()}
                    </div>
                  </div>
                  </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      ) : null}
    </div>
  )
}
