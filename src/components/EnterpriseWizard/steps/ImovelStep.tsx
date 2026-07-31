import { useState, useEffect, useMemo } from 'react'
import { useDirtyTracking } from '@hooks/useDirtyTracking'
import { ArrowRight, MapPin, Trash2, ChevronUp, ChevronDown, Search, Map as MapIcon } from 'lucide-react'
import { Spinner } from '@components/Spinner'
import { CancelButton } from '@components/CancelButton'
import { SaveProgressButton } from '@components/SaveProgressButton'
import { toast } from 'react-toastify'
import { propertyService, type PropertyResult } from '@services/property.service'
import { enterpriseService } from '@services/enterprise.service'
import { usePropertyOptions } from '@hooks/usePropertyOptions'
import { maskCpfCnpj } from '@utils/format'
import { getApiError } from '@utils/error'
import { useEmpreendimentoStore } from '@stores/empreendimento.store'
import type { PropertyEntry, CarDataType, ImovelStepProps } from '@interfaces/components/enterpriseWizard.interface'
import {
  isCarNumber,
  validateDocumentDigits,
  validateNotMixedKind,
  validateNotAlreadyLinked,
  validateHasProperties,
  validateKindSelected,
  validateSearchInput,
} from '@business/empreendimento/imovel.business'

function ReadonlyContent({ data, isRural }: { data: PropertyResult; isRural: boolean }) {
  const rows: { label: string; value?: string | number | null }[] = []
  if (isRural) {
    if (data.name) rows.push({ label: 'Nome do Imóvel', value: data.name })
    if (data.carStatus) rows.push({ label: 'Situação', value: data.carStatus })
    rows.push({ label: 'Município', value: data.municipalityName ?? data.municipality })
    if (data.totalArea) rows.push({ label: 'Área Total', value: `${Number(data.totalArea).toLocaleString('pt-BR', { maximumFractionDigits: 4 })} ha` })
  } else {
    if (data.name) rows.push({ label: 'Nome', value: data.name })
    rows.push({ label: 'Município da Sede', value: data.municipalityName ?? data.municipality })
    if (data.totalArea) rows.push({ label: 'Área Total Levantada', value: `${Number(data.totalArea).toLocaleString('pt-BR', { maximumFractionDigits: 4 })} ha` })
    if (data.ownerDocument) rows.push({ label: 'Nº do documento', value: data.ownerDocument })
    if (data.ownerName) rows.push({ label: 'Proprietário', value: data.ownerName })
  }

  const areaGroups = isRural && (data.areas?.length ?? 0) > 0
    ? (data.areas!).reduce<Record<string, Array<{ className: string; area: number }>>>((acc, a) => {
        if (!acc[a.groupName]) acc[a.groupName] = []
        acc[a.groupName].push({ className: a.className, area: a.area })
        return acc
      }, {})
    : null

  return (
    <div className="py-3 px-1 space-y-3">
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-x-4 gap-y-2">
        {rows.filter(r => r.value).map((r, i) => (
          <div key={i}>
            <p className="text-xs text-gray-500">{r.label}</p>
            <p className="text-sm text-gray-900">{r.value}</p>
          </div>
        ))}
      </div>

      {areaGroups && (
        <div>
          <p className="text-xs font-semibold text-gray-700 mb-1.5">Áreas do Imóvel</p>
          <div className="border border-gray-200 rounded-lg overflow-hidden bg-white">
            {Object.entries(areaGroups).map(([group, items]) => (
              <div key={group}>
                <div className="bg-gray-50 px-3 py-1.5 border-b border-gray-200">
                  <p className="text-xs font-semibold text-gray-600">{group}</p>
                </div>
                <table className="w-full text-sm">
                  <tbody>
                    {items.map((a, i) => (
                      <tr key={i} className="border-b border-gray-100 last:border-0">
                        <td className="px-3 py-2 text-gray-700">{a.className}</td>
                        <td className="px-3 py-2 text-right font-medium whitespace-nowrap">
                          {a.area.toLocaleString('pt-BR', { maximumFractionDigits: 4 })} ha
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

function PropertyCard({ entry, kindLabel, isRural, onDelete, onToggleMinimize, onOpenMap }: {
  entry: PropertyEntry; kindLabel: string; isRural: boolean; onDelete: () => void; onToggleMinimize: () => void; onOpenMap: () => void
}) {
  const hasMap = !!entry.mapaUrl
  return (
    <div className="border border-gray-200 rounded-lg overflow-hidden">
      <div className="flex items-center justify-between px-4 py-3 bg-gray-50 border-b border-gray-200 cursor-pointer hover:bg-gray-100" onClick={onToggleMinimize}>
        <div className="flex items-center gap-2 min-w-0">
          <MapPin className="w-4 h-4 text-green-600 shrink-0" />
          <span className="text-sm font-medium text-gray-900 truncate">
            {kindLabel}{entry.name ? ` – ${entry.name}` : ''}
          </span>
        </div>
        <div className="flex items-center gap-1 shrink-0 ml-2">
          <button type="button" onClick={(e) => { e.stopPropagation(); onOpenMap() }} disabled={!hasMap}
            className="flex items-center gap-1 px-2 py-1 text-xs bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-40 disabled:cursor-not-allowed">
            <MapIcon className="w-3 h-3" />Ver no Mapa
          </button>
          <button type="button" onClick={(e) => { e.stopPropagation(); onDelete() }}
            className="p-1.5 text-red-500 hover:text-red-700 hover:bg-red-50 rounded">
            <Trash2 className="w-4 h-4" />
          </button>
          {entry.isMinimized ? <ChevronDown className="w-4 h-4 text-gray-400" /> : <ChevronUp className="w-4 h-4 text-gray-400" />}
        </div>
      </div>
      {!entry.isMinimized && entry.data && (
        <div className="px-4 pb-3"><ReadonlyContent data={entry.data} isRural={isRural} /></div>
      )}
    </div>
  )
}

export function ImovelStep({ onNext, onCancel }: ImovelStepProps) {
  const { step1, step2, setStep1, enterpriseId } = useEmpreendimentoStore()
  const { options } = usePropertyOptions()

  const kindLabels = useMemo(
    () => Object.fromEntries((options?.propertyKinds ?? []).map(k => [k.id, k.name])) as Record<number, string>,
    [options?.propertyKinds]
  )

  const [entries, setEntries] = useState<PropertyEntry[]>(() =>
    step1.properties.map((p) => ({
      key: `existing-${p.propertyId}`,
      propertyId: p.propertyId,
      kind: p.propertyKind ?? 1,
      name: p.propertyName ?? '',
      isMinimized: true,
      saved: true,
      data: { id: p.propertyId, name: p.propertyName, kind: p.propertyKind } as PropertyResult,
    }))
  )

  const [selectedKind, setSelectedKind] = useState<number | ''>('')

  const selectedKindIsRural = useMemo(
    () => (options?.propertyKinds ?? []).find(k => k.id === Number(selectedKind))?.supportsCarSearch ?? false,
    [options?.propertyKinds, selectedKind]
  )

  const [input, setInput] = useState('')
  const [results, setResults] = useState<PropertyResult[]>([])
  const [carData, setCarData] = useState<CarDataType | null>(null)
  const [searching, setSearching] = useState(false)
  const [searched, setSearched] = useState(false)

  const [myProperties, setMyProperties] = useState<PropertyResult[]>([])
  const [myPropsLoading, setMyPropsLoading] = useState(true)

  const ruralKindIds = useMemo(
    () => new Set((options?.propertyKinds ?? []).filter(k => k.supportsCarSearch).map(k => k.id)),
    [options?.propertyKinds]
  )
  const ruralProperties = useMemo(
    () => myProperties.filter(p => ruralKindIds.has(p.kind ?? 0)),
    [myProperties, ruralKindIds]
  )
  const otherProperties = useMemo(
    () => myProperties.filter(p => !ruralKindIds.has(p.kind ?? 0)),
    [myProperties, ruralKindIds]
  )

  useEffect(() => {
    if (step1.properties.length === 0) return
    step1.properties.forEach(async (p) => {
      try {
        const full = await propertyService.getById(p.propertyId)
        setEntries((prev) => prev.map((e) =>
          e.propertyId === p.propertyId ? { ...e, data: full, kind: full.kind ?? e.kind, name: full.name ?? e.name, mapaUrl: full.mapaUrl } : e
        ))
      } catch { /* mantém dados parciais */ }
    })
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    propertyService.getMyProperties()
      .then(setMyProperties)
      .catch(() => setMyProperties([]))
      .finally(() => setMyPropsLoading(false))
  }, [])

  useEffect(() => {
    setInput(''); setResults([]); setCarData(null); setSearched(false)
  }, [selectedKind])

  const syncStore = (newEntries: PropertyEntry[]) => {
    setStep1({
      properties: newEntries
        .filter((e) => e.saved && e.propertyId)
        .map((e) => ({ propertyId: e.propertyId!, propertyName: e.name, propertyKind: e.kind })),
    })
  }

  const [saving, setSaving] = useState(false)
  const canSaveProgress = !!enterpriseId

  // Rastreia ids originais para detectar mudanças
  const dirtySnapshot = useMemo(() => ({
    propertyIds: entries.filter(e => e.saved && e.propertyId).map(e => e.propertyId!).sort().join(','),
  }), [entries])
  const { isDirty, resetSnapshot } = useDirtyTracking(dirtySnapshot)

  const handleSave = async () => {
    if (!enterpriseId || !step2) return
    setSaving(true)
    try {
      await enterpriseService.saveStep(enterpriseId, {
        step: 1,
        step1: {
          properties: entries
            .filter((e) => e.saved && e.propertyId)
            .map((e) => ({ propertyId: e.propertyId!, propertyName: e.name, propertyKind: e.kind })),
        },
        step2,
        finalize: false,
      })
      toast.success('Imóveis salvos com sucesso.')
      resetSnapshot()
    } catch (err) {
      toast.error(getApiError(err, 'Erro ao salvar imóveis.'))
      throw err
    } finally {
      setSaving(false)
    }
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const v = e.target.value
    const isCarPrefix = /^[A-Z]/i.test(v)
    setInput(isCarPrefix ? v : maskCpfCnpj(v))
    setResults([]); setCarData(null); setSearched(false)
  }

  const buscar = async () => {
    const kindErr0 = validateKindSelected(selectedKind)
    if (kindErr0) { toast.warning(kindErr0); return }
    const v = input.trim()
    const inputErr = validateSearchInput(v)
    if (inputErr) { toast.warning(inputErr); return }
    setSearching(true); setSearched(false); setResults([]); setCarData(null)
    try {
      if (selectedKindIsRural && isCarNumber(v)) {
        const result = await propertyService.consultCar(v)
        setCarData(result as CarDataType); setSearched(true)
      } else {
        const digits = v.replace(/\D/g, '')
        const docErr = validateDocumentDigits(digits)
        if (docErr) { toast.warning(docErr); return }
        setResults(await propertyService.search(digits, Number(selectedKind))); setSearched(true)
      }
    } catch (err) { toast.error(getApiError(err, 'Erro ao buscar. Verifique o número informado.')) }
    finally { setSearching(false) }
  }

  const handleVincularCar = async () => {
    if (!carData) return
    const kind = kindNum
    const existingKind = entries.find((e) => e.saved)?.kind
    const kindErr = validateNotMixedKind(existingKind, kind, kindLabels[existingKind!])
    if (kindErr) { toast.error(kindErr); return }
    const linkedIds = entries.filter(e => e.propertyId).map(e => e.propertyId!)
    const linkErr = validateNotAlreadyLinked(linkedIds, carData.id)
    if (linkErr) { toast.warning(linkErr); return }
    try {
      const fullData = await propertyService.getById(carData.id)
      const newEntry: PropertyEntry = {
        key: `car-${carData.id}-${Date.now()}`, propertyId: carData.id, kind,
        name: fullData.name ?? carData.name ?? '', isMinimized: false, saved: true, data: fullData, mapaUrl: fullData.mapaUrl,
      }
      const updated = [...entries, newEntry]
      setEntries(updated); syncStore(updated)
      setInput(''); setCarData(null); setSearched(false)
      toast.success('Imóvel vinculado com sucesso!')
    } catch (err) { toast.error(getApiError(err, 'Erro ao vincular imóvel.')) }
  }

  const handleSelectExisting = async (p: PropertyResult) => {
    const linkedIds = entries.filter(e => e.propertyId).map(e => e.propertyId!)
    const linkErr = validateNotAlreadyLinked(linkedIds, p.id)
    if (linkErr) { toast.warning(linkErr); return }
    const targetKind = p.kind || Number(selectedKind) || 1
    const existingKind = entries.find((e) => e.saved)?.kind
    const kindErr2 = validateNotMixedKind(existingKind, targetKind, kindLabels[existingKind!])
    if (kindErr2) { toast.error(kindErr2); return }
    let fullData = p
    try { fullData = await propertyService.getById(p.id) } catch { /* usa resultado parcial */ }
    const newEntry: PropertyEntry = {
      key: `existing-${p.id}-${Date.now()}`, propertyId: p.id, kind: targetKind,
      name: p.name ?? '', isMinimized: false, saved: true, data: fullData, mapaUrl: fullData.mapaUrl,
    }
    const updated = [...entries, newEntry]
    setEntries(updated); syncStore(updated)
    setInput(''); setResults([]); setSearched(false)
    toast.success('Imóvel vinculado com sucesso!')
  }

  const handleDelete = (key: string) => {
    const updated = entries.filter((e) => e.key !== key)
    setEntries(updated); syncStore(updated)
  }

  const handleToggleMinimize = (key: string) =>
    setEntries((prev) => prev.map((e) => e.key === key ? { ...e, isMinimized: !e.isMinimized } : e))

  const handleNext = async () => {
    const propsErr = validateHasProperties(entries.filter((e) => e.saved).length)
    if (propsErr) { toast.warning(propsErr); return }
    
    // Só salvar se houve mudança
    if (isDirty && enterpriseId && step2) {
      setSaving(true)
      try {
        await enterpriseService.saveStep(enterpriseId, {
          step: 1,
          step1: {
            properties: entries
              .filter((e) => e.saved && e.propertyId)
              .map((e) => ({ propertyId: e.propertyId!, propertyName: e.name, propertyKind: e.kind })),
          },
          step2,
          finalize: false,
        })
        resetSnapshot()
        toast.success('Progresso salvo com sucesso.')
      } catch (err) {
        toast.error(getApiError(err, 'Erro ao salvar imóveis antes de navegar.'))
        setSaving(false)
        return
      } finally {
        setSaving(false)
      }
    }
    
    onNext()
  }

  const kindNum = Number(selectedKind)
  const kindName = kindLabels[kindNum] ?? ''
  const isLinearKind = kindName.toLowerCase().includes('linear') || kindName.toLowerCase().includes('servid')
  const searchCfg = selectedKindIsRural
    ? { label: 'Número do CAR ou CPF/CNPJ do proprietário', placeholder: 'Ex.: RO-1100205-XXXX... ou 000.000.000-00' }
    : isLinearKind
      ? { label: 'CPF/CNPJ do responsável', placeholder: 'Ex.: 000.000.000-00 ou 00.000.000/0001-00' }
      : { label: 'CPF/CNPJ do proprietário', placeholder: 'Ex.: 000.000.000-00 ou 00.000.000/0001-00' }

  return (
    <div className="p-6 space-y-4">

      <div>
        <h2 className="text-lg font-semibold text-gray-900">Imóvel do Empreendimento</h2>
        <p className="text-sm text-gray-500 mt-0.5">Informe em qual imóvel o empreendimento está localizado.</p>
      </div>

      {entries.map((entry) => (
        <PropertyCard key={entry.key} entry={entry}
          kindLabel={kindLabels[entry.kind] ?? 'Imóvel'}
          isRural={ruralKindIds.has(entry.kind)}
          onDelete={() => handleDelete(entry.key)}
          onToggleMinimize={() => handleToggleMinimize(entry.key)}
          onOpenMap={() => { if (entry.mapaUrl) window.open(entry.mapaUrl, '_blank') }} />
      ))}

      {(myPropsLoading || myProperties.length > 0) && (
        <div className="border border-gray-300 rounded-lg p-4 bg-white">
          {myPropsLoading ? (
            <Spinner size="sm" color="green" label="Carregando seus imóveis..." className="py-2" />
          ) : (
          <div>
            <p className="text-base font-semibold text-gray-800 mb-3">Seus Imóveis</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">

              {ruralProperties.length > 0 && (
                <div>
                  <p className="text-xs font-semibold text-green-700 mb-1.5">Rural / CAR</p>
                  <div className="space-y-1 max-h-64 overflow-y-auto pr-1">
                    {ruralProperties.map((p) => {
                      const alreadyAdded = entries.some((e) => e.propertyId === p.id)
                      return (
                        <div key={p.id} className="flex items-center justify-between px-3 py-2 border border-gray-100 rounded-lg hover:bg-gray-50">
                          <div className="min-w-0 mr-2">
                            <p className="text-sm text-gray-800 truncate">{p.name ?? `Imóvel #${p.id}`}</p>
                            <p className="text-xs text-gray-400">
                              {kindLabels[p.kind ?? 0] ?? 'Tipo não informado'}
                              {p.ownerName ? ` · ${p.ownerName}` : ''}
                              {p.municipality ? ` · ${p.municipality}` : ''}
                            </p>
                          </div>
                          <button type="button" disabled={alreadyAdded} onClick={() => handleSelectExisting(p)}
                            className="flex items-center gap-1 px-4 py-1.5 text-sm bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors shrink-0">
                            {alreadyAdded ? 'Adicionado' : '+ Vincular'}
                          </button>
                        </div>
                      )
                    })}
                  </div>
                </div>
              )}

              {otherProperties.length > 0 && (
                <div>
                  <p className="text-xs font-semibold text-blue-700 mb-1.5">Urbano / Obras Lineares</p>
                  <div className="space-y-1 max-h-64 overflow-y-auto pr-1">
                    {otherProperties.map((p) => {
                      const alreadyAdded = entries.some((e) => e.propertyId === p.id)
                      return (
                        <div key={p.id} className="flex items-center justify-between px-3 py-2 border border-gray-100 rounded-lg hover:bg-gray-50">
                          <div className="min-w-0 mr-2">
                            <p className="text-sm text-gray-800 truncate">{p.name ?? `Imóvel #${p.id}`}</p>
                            <p className="text-xs text-gray-400">
                              {kindLabels[p.kind ?? 0] ?? 'Tipo não informado'}
                              {p.ownerName ? ` · ${p.ownerName}` : ''}
                              {p.municipality ? ` · ${p.municipality}` : ''}
                            </p>
                          </div>
                          <button type="button" disabled={alreadyAdded} onClick={() => handleSelectExisting(p)}
                            className="flex items-center gap-1 px-4 py-1.5 text-sm bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors shrink-0">
                            {alreadyAdded ? 'Adicionado' : '+ Vincular'}
                          </button>
                        </div>
                      )
                    })}
                  </div>
                </div>
              )}

            </div>
          </div>
          )}
        </div>
      )}

      <div className="border border-gray-300 rounded-lg p-4 space-y-4 bg-white">
        <p className="text-base font-semibold text-gray-800">Buscar Imóvel</p>

        <div className="flex flex-col sm:flex-row items-end gap-3">
          <div className="w-full sm:w-56 shrink-0">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Tipo de Imóvel <span className="text-red-500">*</span>
            </label>
            <select
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
              value={selectedKind}
              onChange={(e) => setSelectedKind(e.target.value ? Number(e.target.value) : '')}
            >
              <option value="">Selecione o tipo</option>
              {(options?.propertyKinds ?? []).map((k) => (
                <option key={k.id} value={k.id}>{k.name}</option>
              ))}
            </select>
          </div>

          <div className="flex-1 min-w-0">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              {selectedKind ? searchCfg.label : 'Buscar por'}
            </label>
            <div className="flex gap-2">
              <input
                className="flex-1 px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-50 disabled:text-gray-400"
                value={input}
                onChange={handleInputChange}
                placeholder={selectedKind ? searchCfg.placeholder : 'Selecione o tipo primeiro'}
                disabled={!selectedKind}
                onKeyDown={(e) => e.key === 'Enter' && buscar()}
              />
              <button type="button" onClick={buscar} disabled={!selectedKind || searching}
                className="px-4 py-2 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700 disabled:opacity-50 flex items-center gap-2 shrink-0">
                {searching
                  ? <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  : <Search className="w-4 h-4" />}
                Buscar
              </button>
            </div>
          </div>
        </div>

        {carData && (() => {
          const cd = carData
          return (
            <div className="border border-green-200 bg-green-50 rounded-lg p-4 space-y-3">
              <p className="text-xs font-semibold text-green-800 uppercase tracking-wide">Informações do Imóvel (somente leitura)</p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div><p className="text-xs text-gray-500">Nome do Imóvel</p><p className="text-sm font-medium">{cd.name ?? '-'}</p></div>
                <div><p className="text-xs text-gray-500">Situação</p><p className="text-sm font-medium text-green-700">{cd.situation ?? '-'}</p></div>
                <div><p className="text-xs text-gray-500">Município</p><p className="text-sm font-medium">{cd.municipality ?? '-'}</p></div>
              </div>
              {(cd.areas?.length ?? 0) > 0 && (
                <div>
                  <p className="text-xs font-semibold text-gray-700 mb-2">Áreas do Imóvel</p>
                  <div className="border border-gray-200 rounded-lg overflow-hidden bg-white">
                    {(() => {
                      const groups = (cd.areas ?? []).reduce<Record<string, Array<{ label: string; value: number; subsection?: string }>>>((acc, a) => {
                        const sub = a.subsection ?? 'Geral'; if (!acc[sub]) acc[sub] = []; acc[sub].push(a); return acc
                      }, {})
                      return Object.entries(groups).map(([sub, items]) => (
                        <div key={sub}>
                          <div className="bg-gray-50 px-3 py-1.5 border-b border-gray-200">
                            <p className="text-xs font-semibold text-gray-600">{sub}</p>
                          </div>
                          <table className="w-full text-sm"><tbody>
                            {items.map((a, i) => (
                              <tr key={i} className="border-b border-gray-100 last:border-0">
                                <td className="px-3 py-2 text-gray-700">{a.label}</td>
                                <td className="px-3 py-2 text-right font-medium">{a.value.toLocaleString('pt-BR', { maximumFractionDigits: 4 })} ha</td>
                              </tr>
                            ))}
                          </tbody></table>
                        </div>
                      ))
                    })()}
                  </div>
                </div>
              )}
              <div className="pt-1">
                <button type="button" onClick={handleVincularCar}
                  className="px-4 py-1.5 text-sm bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors">
                  Vincular
                </button>
              </div>
            </div>
          )
        })()}

        {results.length > 0 && (
          <div className="border border-gray-200 rounded-lg overflow-hidden bg-white max-h-60 overflow-y-auto">
            {results.map((p) => (
              <div key={p.id} className="flex items-center justify-between px-4 py-3 hover:bg-gray-50 border-b border-gray-100 last:border-0">
                <div>
                  <p className="text-sm font-medium text-gray-900">{p.name ?? `Imóvel #${p.id}`}</p>
                  <p className="text-xs text-gray-500">
                    {kindLabels[kindNum] ?? 'Tipo não informado'}
                    {p.municipality ? ` · ${p.municipality}` : ''}
                    {p.ownerName ? ` · ${p.ownerName}` : ''}
                  </p>
                </div>
                <button type="button" onClick={() => handleSelectExisting(p)}
                  className="px-4 py-1.5 text-sm bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors shrink-0 ml-3">
                  Vincular
                </button>
              </div>
            ))}
          </div>
        )}

        {searched && results.length === 0 && !carData && (
          <p className="text-sm text-gray-500">Nenhum imóvel encontrado.</p>
        )}
      </div>

      <div className="flex justify-between pt-6 mt-6 border-t border-gray-200">
        <CancelButton onCancel={onCancel} />

        <div className="flex items-center gap-3">
          <SaveProgressButton
            onSave={handleSave}
            onNavigate={onCancel}
            disabled={!canSaveProgress}
            loading={saving}
            tooltipText="O salvamento do imóvel depende das informações de Dados Gerais, que ainda não foram preenchidas."
          />

          <button type="button" onClick={handleNext}
            className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center gap-2 transition-colors">
            Próximo
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  )
}
