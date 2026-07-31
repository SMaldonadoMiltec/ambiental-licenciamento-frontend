import { useState, useEffect, useMemo, useRef } from 'react'
import {
  ArrowLeft, ArrowRight, Trash2, Loader2, Plus,
  Star, Map as MapIcon, Search, X, AlertTriangle, RotateCcw,
} from 'lucide-react'
import { toast } from 'react-toastify'
import { useEmpreendimentoStore } from '@stores/empreendimento.store'
import { enterpriseService } from '@services/enterprise.service'
import { activityService } from '@services/activity.service'
import type { ActivityOption } from '@services/activity.service'
import { fileService } from '@services/file.service'
import { sendActivityGeo } from '@services/enterpriseGeo.service'
import { ShapefileField } from '@components/ShapefileField'
import { SaveProgressButton } from '@components/SaveProgressButton'
import { CancelButton } from '@components/CancelButton'
import { useDirtyTracking } from '@hooks/useDirtyTracking'
import { processSHPZip } from '@utils/shapefile'
import { getApiError } from '@utils/error'
import { isAreaUnit, pollutionPotentialClass, validateAtividades } from '@business/empreendimento/atividades.business'
import type { AtividadesStepProps, ActivityRow, DivergenceState } from '@interfaces/components/enterpriseWizard.interface'
import type { EnterpriseActivityInput, ProjectionOption } from '@interfaces/pages/enterprise.interface'

// ─── Component ────────────────────────────────────────────────────────────────

export function AtividadesStep({ onNext, onBack, onCancel }: AtividadesStepProps) {
  const { enterpriseId, step3, setStep3 } = useEmpreendimentoStore()

  const [activities, setActivities] = useState<ActivityRow[]>([])
  const [projecoes, setProjecoes] = useState<ProjectionOption[]>([])
  const [loadingInit, setLoadingInit] = useState(true)
  const justLoadedRef = useRef(false)

  const [showSearch, setShowSearch] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [searchResults, setSearchResults] = useState<ActivityOption[]>([])
  const [searching, setSearching] = useState(false)
  const searchRef = useRef<HTMLInputElement>(null)

  const [processing, setProcessing] = useState(false)
  const [processingKey, setProcessingKey] = useState<string | null>(null)

  const [divergence, setDivergence] = useState<DivergenceState | null>(null)

  const [errors, setErrors] = useState<Record<string, string>>({})
  const [submitting, setSubmitting] = useState(false)

  // ── Dirty tracking ───────────────────────────────────────────────────────────

  const dirtySnapshot = useMemo(
    () =>
      JSON.stringify(
        activities.map((a) => ({
          k: a.key,
          qty: a.quantity,
          area: a.occupiedArea,
          fid: a.fileId,
          lf: !!a.localFile,
          pid: a.projecaoId,
          pd: a.pendingDelete,
        })),
      ),
    [activities],
  )

  const { isDirty, resetSnapshot } = useDirtyTracking(dirtySnapshot)

  // ── Primary activity ───────────────────────────────────────────────

  const primaryKey = useMemo(() => {
    const active = activities.filter((a) => !a.pendingDelete)
    if (active.length === 0) return null
    const maxWeight = Math.max(...active.map((a) => a.pollutionPotentialWeight ?? 0))
    const primary = active.find((a) => (a.pollutionPotentialWeight ?? 0) === maxWeight)
    return primary?.key ?? null
  }, [activities])

  const availableSearchResults = useMemo(() => {
    const selectedActivityIds = new Set(activities.map(activity => activity.activityId))
    return searchResults.filter(activity => !selectedActivityIds.has(activity.id))
  }, [activities, searchResults])

  // ── Init ─────────────────────────────────────────────────────────────────────

  useEffect(() => {
    enterpriseService
      .getOptions()
      .then((opts) => {
        setProjecoes(opts.projecoes)
        if (step3.activities.length > 0) {
          setActivities(
            step3.activities.map((a, i) => ({
              key: `a-${a.activityId}-${i}`,
              activityId: a.activityId,
              activityName: a.activityName ?? '',
              code: a.code,
              pollutionPotential: a.pollutionPotential,
              pollutionPotentialWeight: a.pollutionPotentialWeight,
              measurementUnit: a.measurementUnit,
              measurementUnitTypeSymbol: a.measurementUnitTypeSymbol,
              shapeRequired: a.shapeRequired ?? false,
              quantity: a.quantity?.toString() ?? '',
              occupiedArea: a.occupiedArea?.toString() ?? '',
              localFile: null,
              fileId: a.shapefilePath ?? '',
              fileName: a.shapefileName ?? '',
              projecaoId: a.referenceSystemId ?? '',
              wkt: '',
              geoProcessed: !!(a.mapaUrl || a.shapefilePath),
              mapaUrl: a.mapaUrl ?? ''
            })),
          )
        }
      })
      .catch(() => toast.error('Erro ao carregar opções iniciais.'))
      .finally(() => {
        justLoadedRef.current = true
        setLoadingInit(false)
      })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    if (!loadingInit && justLoadedRef.current) {
      resetSnapshot()
      justLoadedRef.current = false
    }
  }, [loadingInit, resetSnapshot])

  // ── Search debounce ──────────────────────────────────────────────────────────

  useEffect(() => {
    if (!showSearch || searchTerm.length < 3) {
      setSearchResults([])
      return
    }
    const timer = setTimeout(() => {
      setSearching(true)
      activityService
        .search(searchTerm, 1, 20)
        .then(setSearchResults)
        .catch(() => toast.error('Erro ao buscar atividades.'))
        .finally(() => setSearching(false))
    }, 400)
    return () => clearTimeout(timer)
  }, [searchTerm, showSearch])

  // ── Search handlers ───────────────────────────────────────────────────────────

  function handleCloseSearch() {
    setShowSearch(false)
    setSearchTerm('')
    setSearchResults([])
  }

  function handleAddActivity(opt: ActivityOption) {
    if (activities.some((a) => a.activityId === opt.id)) {
      toast.warn(`A atividade "${opt.name}" já foi adicionada.`)
      return
    }
    const key = `a-${opt.id}-${Date.now()}`
    setActivities((prev) => [
      ...prev,
      {
        key,
        activityId: opt.id,
        activityName: opt.name,
        code: opt.code,
        pollutionPotential: opt.pollutionPotential,
        pollutionPotentialWeight: opt.pollutionPotentialWeight,
        measurementUnit: opt.measurementUnit,
        measurementUnitTypeSymbol: opt.measurementUnitTypeSymbol,
        shapeRequired: opt.shapeRequired ?? false,
        quantity: '',
        occupiedArea: '',
        localFile: null,
        fileId: '',
        fileName: '',
        projecaoId: '',
        wkt: '',
        geoProcessed: false,
        mapaUrl: '',
      },
    ])
    setSearchTerm('')
    setSearchResults([])
    searchRef.current?.focus()
  }

  // ── Activity mutation handlers ────────────────────────────────────────────────

  function updateActivity(key: string, patch: Partial<ActivityRow>) {
    setActivities((prev) => prev.map((a) => (a.key === key ? { ...a, ...patch } : a)))
  }

  function removeActivityFromState(key: string, activityId: number) {
    setActivities((prev) => prev.filter((a) => a.key !== key))
    setStep3({
      activities: useEmpreendimentoStore
        .getState()
        .step3.activities.filter((activity) => activity.activityId !== activityId),
    })
    setErrors((prev) => {
      const next = { ...prev }
      delete next[`qty_${key}`]
      delete next[`area_${key}`]
      return next
    })
  }

  function handleRemoveActivity(key: string) {
    const activity = activities.find((item) => item.key === key)
    if (!activity) return

    const isPersisted = step3.activities.some(
      (item) => item.activityId === activity.activityId,
    )

    if (!isPersisted) {
      removeActivityFromState(key, activity.activityId)
      return
    }

    updateActivity(key, { pendingDelete: true })
    setErrors((prev) => {
      const next = { ...prev }
      delete next[`qty_${key}`]
      delete next[`area_${key}`]
      delete next[`shape_${key}`]
      return next
    })
  }

  function handleUndoRemove(key: string) {
    updateActivity(key, { pendingDelete: false })
  }

  function handleQuantityChange(key: string, value: string) {
    updateActivity(key, { quantity: value })
    if (errors[`qty_${key}`] && value) {
      setErrors((prev) => {
        const n = { ...prev }
        delete n[`qty_${key}`]
        return n
      })
    }
  }

  // ── Shapefile handlers ────────────────────────────────────────────────────────

  async function handleShapefileSelect(key: string, file: File) {
    const act = activities.find((a) => a.key === key)
    if (!act) return

    const areaUnit = isAreaUnit(act.measurementUnitTypeSymbol)

    updateActivity(key, {
      localFile: file,
      fileName: file.name,
      wkt: '',
      projecaoId: '',
      geoProcessed: false,
      mapaUrl: '',
      ...(act.shapeRequired ? { occupiedArea: '' } : {}),
      ...(act.shapeRequired && areaUnit ? { quantity: '' } : {}),
    })

    try {
      const buffer = await file.arrayBuffer()
      const result = await processSHPZip(buffer, projecoes)

      if (!result.projecaoId) {
        toast.error(
          'Sistema de referência do shapefile não reconhecido. Use SIRGAS 2000, UTM ou WGS 84.',
        )
        updateActivity(key, { localFile: null, fileName: '', wkt: '' })
        return
      }

      const isHa = act.measurementUnitTypeSymbol?.toLowerCase() === 'ha'
      const areaM2 = result.areaHa * 10000
      const calculatedQty = isHa ? result.areaHa : areaM2

      updateActivity(key, { wkt: result.wkt, projecaoId: result.projecaoId })

      if (act.shapeRequired) {
        updateActivity(key, {
          occupiedArea: areaM2.toFixed(4),
          ...(areaUnit ? { quantity: calculatedQty.toFixed(4) } : {}),
        })
        toast.success(`Área calculada: ${result.areaHa.toFixed(4)} ha`)
      } else if (!act.shapeRequired && areaUnit) {
        const currentQty = parseFloat(act.quantity)
        const currentArea = parseFloat(act.occupiedArea)
        const hasManualQty = act.quantity !== '' && !isNaN(currentQty)
        const hasManualArea = act.occupiedArea !== '' && !isNaN(currentArea)
        const qtyDiff = hasManualQty && Math.abs(currentQty - calculatedQty) > 0.0001
        const areaDiff = hasManualArea && Math.abs(currentArea - areaM2) > 0.0001

        if (qtyDiff || areaDiff) {
          setDivergence({
            key,
            calculatedQty,
            calculatedAreaM2: areaM2,
            declaredQty: hasManualQty ? currentQty : undefined,
            declaredAreaM2: hasManualArea ? currentArea : undefined,
          })
        } else {
          if (!act.quantity && !act.occupiedArea) {
            updateActivity(key, {
              quantity: calculatedQty.toFixed(4),
              occupiedArea: areaM2.toFixed(4),
            })
          }
        }
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Erro ao processar shapefile.')
      updateActivity(key, { localFile: null, fileName: '', wkt: '' })
    }
  }

  function handleShapefileClear(key: string) {
    const act = activities.find((a) => a.key === key)
    const areaUnit = isAreaUnit(act?.measurementUnitTypeSymbol)

    updateActivity(key, {
      localFile: null,
      fileName: '',
      fileId: '',
      wkt: '',
      projecaoId: '',
      geoProcessed: false,
      mapaUrl: '',
      ...(act?.shapeRequired ? { occupiedArea: '' } : {}),
      ...(act?.shapeRequired && areaUnit ? { quantity: '' } : {}),
    })
  }

  function handleDivergenceReplace() {
    if (!divergence) return
    updateActivity(divergence.key, {
      quantity: divergence.calculatedQty.toFixed(4),
      occupiedArea: divergence.calculatedAreaM2.toFixed(4),
    })
    setDivergence(null)
  }

  // ── Process activities (GeoAPI) ───────────────────────────────────────────────

  async function handleProcessActivity(key: string) {
    if (!enterpriseId) {
      toast.warn('Salve o empreendimento antes de processar.')
      return
    }
    const act = activities.find((a) => a.key === key)
    if (!act?.wkt) return
    if (!validate(true)) return
    setProcessingKey(key)
    setSubmitting(true)
    try {
      await saveAndProcessActivities([act])
      toast.success('Atividade processada com sucesso!')
    } catch (err) {
      toast.error(getApiError(err, 'Erro ao processar atividade.'))
    } finally {
      setProcessingKey(null)
      setSubmitting(false)
    }
  }

  async function sendActivitiesToGeo(toProcess: ActivityRow[]): Promise<void> {
    if (!enterpriseId) throw new Error('ID do empreendimento não encontrado.')

    for (const act of toProcess) {
      const epsg = typeof act.projecaoId === 'number' ? act.projecaoId : 4674
      const url = await sendActivityGeo(
        enterpriseId,
        act.activityId,
        act.activityName,
        act.wkt,
        epsg,
      )
      updateActivity(act.key, { geoProcessed: true, mapaUrl: url })
      const currentStep3 = useEmpreendimentoStore.getState().step3
      setStep3({
        activities: currentStep3.activities.map(activity =>
          activity.activityId === act.activityId
            ? { ...activity, mapaUrl: url }
            : activity,
        ),
      })
    }
  }

  async function saveAndProcessActivities(toProcess: ActivityRow[]): Promise<void> {
    await performSave()
    if (toProcess.length > 0) await sendActivitiesToGeo(toProcess)
  }

  async function handleProcessActivities() {
    if (!enterpriseId) {
      toast.warn('Salve o empreendimento antes de processar.')
      return
    }
    const toProcess = activities.filter((a) => !a.pendingDelete && a.wkt && !a.geoProcessed)
    if (toProcess.length === 0) {
      toast.info(
        'Nenhuma atividade com shapefile para processar. Carregue um arquivo .zip em ao menos uma atividade.',
      )
      return
    }
    if (!validate(true)) return
    setProcessing(true)
    setSubmitting(true)
    try {
      await saveAndProcessActivities(toProcess)
      toast.success('Atividades processadas com sucesso!')
    } catch (err) {
      toast.error(getApiError(err, 'Erro ao processar atividades.'))
    } finally {
      setProcessing(false)
      setSubmitting(false)
    }
  }

  // ── Validation ────────────────────────────────────────────────────────────────

  function validate(forSave = false): boolean {
    const activeActivities = activities.filter((a) => !a.pendingDelete)
    const { errors: errs, toastMessages } = validateAtividades(activeActivities, forSave)
    setErrors(errs)
    toastMessages.forEach((msg) => toast.warn(msg))
    return Object.keys(errs).length === 0
  }

  // ── Build payload ─────────────────────────────────────────────────────────────

  function buildPayload(acts: ActivityRow[]): EnterpriseActivityInput[] {
    return acts.map((a, idx) => ({
      activityId: a.activityId,
      activityName: a.activityName,
      code: a.code,
      pollutionPotential: a.pollutionPotential,
      pollutionPotentialWeight: a.pollutionPotentialWeight,
      measurementUnit: a.measurementUnit,
      measurementUnitTypeSymbol: a.measurementUnitTypeSymbol,
      shapeRequired: a.shapeRequired,
      quantity: parseFloat(a.quantity) || 0,
      occupiedArea: a.occupiedArea ? parseFloat(a.occupiedArea) : undefined,
      shapefilePath: a.fileId || undefined,
      shapefileName: a.fileName || undefined,
      mapaUrl: a.mapaUrl || undefined,
      referenceSystemId: typeof a.projecaoId === 'number' ? a.projecaoId : undefined,
      isPrimary: a.key === primaryKey,
      order: idx + 1,
    }))
  }

  // ── Save ──────────────────────────────────────────────────────────────────────

  async function performSave(): Promise<void> {
    if (!enterpriseId) throw new Error('ID do empreendimento não encontrado.')

    const activeActivities = activities.filter((a) => !a.pendingDelete)

    const uploaded = await Promise.all(
      activeActivities.map(async (act) => {
        if (act.localFile) {
          const id = await fileService.upload(act.localFile)
          return { ...act, fileId: id, localFile: null }
        }
        return act
      }),
    )

    const payload = buildPayload(uploaded)
    await enterpriseService.saveStep(enterpriseId, {
      step: 3,
      step3: { activities: payload },
      finalize: false,
    })

    setStep3({ activities: payload })
    setActivities(uploaded)
    resetSnapshot()
  }

  async function handleSaveProgress(): Promise<void> {
    if (!validate(true)) throw new Error('validation')
    const hasPendingDeletes = activities.some((a) => a.pendingDelete)
    const needsSaveProgress = isDirty || hasPendingDeletes || activities.length !== step3.activities.length
    const pendingGeoActivities = activities.filter((activity) => !activity.pendingDelete && activity.wkt && !activity.geoProcessed)
    if (!needsSaveProgress && pendingGeoActivities.length === 0) {
      toast.info('Nenhuma alteração detectada.')
      return
    }
    setSubmitting(true)
    try {
      await saveAndProcessActivities(pendingGeoActivities)
      toast.success(
        pendingGeoActivities.length > 0
          ? 'Progresso salvo e atividades processadas com sucesso!'
          : 'Progresso salvo com sucesso!',
      )
    } catch (err) {
      if ((err as Error)?.message !== 'validation') toast.error(getApiError(err, 'Erro ao salvar progresso.'))
      throw err
    } finally {
      setSubmitting(false)
    }
  }

  async function handleNext() {
    if (!validate()) return

    const hasPendingDeletes = activities.some((a) => a.pendingDelete)
    if (isDirty || hasPendingDeletes || activities.length !== step3.activities.length) {
      setSubmitting(true)
      try {
        await performSave()
        toast.success('Progresso salvo com sucesso.')
      } catch (err) {
        toast.error(getApiError(err, 'Erro ao salvar atividades.'))
        setSubmitting(false)
        return
      } finally {
        setSubmitting(false)
      }
    }

    onNext()
  }

  async function handleBack() {
    if (!validate(true)) return

    const hasPendingDeletes = activities.some((a) => a.pendingDelete)
    const needsSave = isDirty || hasPendingDeletes || activities.length !== step3.activities.length
    const pendingGeoActivities = activities.filter((activity) => !activity.pendingDelete && activity.wkt && !activity.geoProcessed)

    if (needsSave || pendingGeoActivities.length > 0) {
      setSubmitting(true)
      try {
        await saveAndProcessActivities(pendingGeoActivities)
        toast.success(
          pendingGeoActivities.length > 0
            ? 'Atividades salvas e processadas com sucesso.'
            : 'Progresso salvo com sucesso.',
        )
      } catch (err) {
        toast.error(getApiError(err, 'Erro ao salvar ou processar atividades ao voltar.'))
        setSubmitting(false)
        return
      } finally {
        setSubmitting(false)
      }
    }

    onBack()
  }

  // ── Computed ──────────────────────────────────────────────────────────────────

  const canProcess = activities.some((a) => !a.pendingDelete && a.wkt && !a.geoProcessed) && !processing && !processingKey
  const hasPendingRequiredShape = activities.some((a) => !a.pendingDelete && a.shapeRequired && !a.geoProcessed)

  // ── Render ────────────────────────────────────────────────────────────────────

  if (loadingInit) {
    return (
      <div className="flex justify-center items-center py-20">
        <Loader2 className="w-6 h-6 animate-spin text-blue-600" />
      </div>
    )
  }

  return (
    <div className="p-6 space-y-6">
      <div>
        <h2 className="text-lg font-semibold text-gray-800">Atividades do Empreendimento</h2>
        <p className="text-sm text-gray-500 mt-1">
          Declare as atividades e informe a quantidade. A atividade primária é determinada
          automaticamente pelo maior potencial poluidor.
        </p>
      </div>

      {showSearch && (
        <div className="border border-blue-200 rounded-lg p-4 bg-blue-50 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-medium text-blue-800">Buscar Atividade</h3>
            <button
              type="button"
              onClick={handleCloseSearch}
              className="text-gray-400 hover:text-gray-600"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              ref={searchRef}
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Digite ao menos 3 caracteres para buscar..."
              className="w-full pl-9 pr-10 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-400 bg-white"
            />
            {searching && (
              <Loader2 className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 animate-spin text-blue-500" />
            )}
          </div>
          {availableSearchResults.length > 0 && (
            <ul className="max-h-64 overflow-y-auto divide-y divide-gray-100 bg-white border border-gray-200 rounded-lg shadow-sm">
              {availableSearchResults.map((opt) => (
                <li key={opt.id}>
                  <button
                    type="button"
                    onClick={() => handleAddActivity(opt)}
                    className="w-full text-left px-4 py-3 hover:bg-blue-50 transition-colors"
                  >
                    <p className="text-sm font-semibold text-gray-800 mb-1.5 leading-snug">
                      {opt.name}
                    </p>
                    <div className="flex flex-wrap gap-x-5 gap-y-1 text-xs">
                      <span>
                        <span className="font-medium text-gray-500">Código: </span>
                        <span className="text-gray-700">{opt.code ?? '—'}</span>
                      </span>
                      <span>
                        <span className="font-medium text-gray-500">Pot. Poluidor: </span>
                        {opt.pollutionPotential
                          ? <span className={pollutionPotentialClass(opt.pollutionPotential)}>{opt.pollutionPotential}</span>
                          : <span className="text-gray-400">—</span>}
                      </span>
                      {opt.measurementUnit && (
                        <span>
                          <span className="font-medium text-gray-500">Unid: </span>
                          <span className="text-gray-700">{opt.measurementUnit}</span>
                        </span>
                      )}
                      {opt.shapeRequired && (
                        <span className="text-blue-600 font-medium">Shapefile obrigatório</span>
                      )}
                    </div>
                  </button>
                </li>
              ))}
            </ul>
          )}
          {searchTerm.length >= 3 && !searching && availableSearchResults.length === 0 && (
            <p className="text-sm text-gray-500 text-center py-2">Nenhuma atividade encontrada.</p>
          )}
        </div>
      )}

      {!showSearch && (
        <button
          type="button"
          onClick={() => setShowSearch(true)}
          className="flex items-center gap-1.5 text-sm text-blue-600 hover:text-blue-700 font-medium"
        >
          <Plus className="w-4 h-4" />
          Adicionar Atividade
        </button>
      )}

      {activities.length > 0 && (
        <ul className="space-y-3">
          {activities.map((act) => {
            const isPrimary = act.key === primaryKey
            const autoFillQuantity = act.shapeRequired && isAreaUnit(act.measurementUnitTypeSymbol)
            const autoFillOccupiedArea = act.shapeRequired
            const qtyError = errors[`qty_${act.key}`]
            const areaError = errors[`area_${act.key}`]
            const shapeError = errors[`shape_${act.key}`]

            return (
              <li key={act.key}>
              {act.pendingDelete ? (
                <div className="border border-red-200 rounded-lg p-3 bg-red-50 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="text-sm text-red-400 line-through truncate">{act.activityName}</span>
                    <span className="text-xs px-2 py-0.5 bg-red-100 text-red-600 rounded-full font-medium flex-shrink-0">
                      Marcada para remoção
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleUndoRemove(act.key)}
                    disabled={submitting}
                    title="Desfazer remoção"
                    className="p-1.5 text-gray-400 hover:text-blue-500 hover:bg-blue-50 rounded transition-colors flex-shrink-0"
                  >
                    <RotateCcw className="w-4 h-4" />
                  </button>
                </div>
              ) : (
              <div
                className={`border rounded-lg p-4 bg-white shadow-sm ${
                  isPrimary ? 'border-amber-400' : 'border-gray-200'
                }`}
              >
                {/* Activity header */}
                <div className="flex items-start justify-between gap-3 mb-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-semibold text-gray-800 text-sm">{act.activityName}</span>
                      {isPrimary && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-amber-100 text-amber-700 text-xs font-medium rounded-full">
                          <Star className="w-3 h-3" />
                          Primária
                        </span>
                      )}
                    </div>
                    <div className="text-xs text-gray-500 mt-0.5 flex gap-3 flex-wrap">
                      {act.code && (
                        <span>
                          <span className="font-medium">Código: </span>
                          <span>{act.code}</span>
                        </span>
                      )}
                      {act.pollutionPotential && (
                        <span>
                          <span className="font-medium">Pot. Poluidor: </span>
                          <span className={pollutionPotentialClass(act.pollutionPotential)}>{act.pollutionPotential}</span>
                        </span>
                      )}
                      {act.measurementUnit && <span>Unid: {act.measurementUnit}</span>}
                      {act.shapeRequired && (
                        <span className="text-blue-600 font-medium">Shapefile obrigatório</span>
                      )}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleRemoveActivity(act.key)}
                    disabled={submitting}
                    title="Remover atividade"
                    className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded transition-colors flex-shrink-0"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
                  <div>
                    <label className="block text-xs font-medium text-gray-600 mb-1">
                      Quantidade {act.measurementUnit ? `(${act.measurementUnit})` : ''}{' '}
                      <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="number"
                      min="0"
                      step="0.0001"
                      value={act.quantity}
                      onChange={(e) => handleQuantityChange(act.key, e.target.value)}
                      disabled={submitting || autoFillQuantity}
                      placeholder={autoFillQuantity ? 'Preenchido pelo shapefile' : '0.0000'}
                      className={`w-full px-3 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-400 ${
                        qtyError ? 'border-red-400 bg-red-50' : 'border-gray-300'
                      } ${autoFillQuantity ? 'bg-gray-100 text-gray-500 cursor-not-allowed' : 'bg-white'}`}
                    />
                    {qtyError && <p className="text-xs text-red-500 mt-1">{qtyError}</p>}
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-gray-600 mb-1">
                      Área Ocupada (m²)
                    </label>
                    <input
                      type="number"
                      min="0"
                      step="0.0001"
                      value={act.occupiedArea}
                      onChange={(e) => updateActivity(act.key, { occupiedArea: e.target.value })}
                      disabled={submitting || autoFillOccupiedArea}
                      placeholder={autoFillOccupiedArea ? 'Preenchido pelo shapefile' : '0.0000'}
                      className={`w-full px-3 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-400 ${
                        areaError ? 'border-red-400 bg-red-50' : 'border-gray-300'
                      } ${autoFillOccupiedArea ? 'bg-gray-100 text-gray-500 cursor-not-allowed' : 'bg-white'}`}
                    />
                    {areaError && <p className="text-xs text-red-500 mt-1">{areaError}</p>}
                  </div>
                </div>

                <ShapefileField
                  label="Shapefile (.zip)"
                  required={act.shapeRequired}
                  hint="Envie o shapefile da área da atividade em um único arquivo compactado no formato .zip, contendo obrigatoriamente, no mínimo, os arquivos .shp, .shx, .dbf e .prj."
                  referenceSystemLabel={
                    act.projecaoId !== ''
                      ? (projecoes.find((p) => p.id === act.projecaoId)?.name ?? `EPSG ${act.projecaoId}`)
                      : undefined
                  }
                  fileName={act.fileName || (act.fileId ? 'Arquivo salvo' : undefined)}
                  disabled={submitting}
                  processing={processingKey === act.key}
                  geoProcessed={act.geoProcessed}
                  mapaUrl={act.mapaUrl || ''}
                  onFileSelect={(file) => handleShapefileSelect(act.key, file)}
                  onClear={() => handleShapefileClear(act.key)}
                  onProcess={act.wkt ? () => handleProcessActivity(act.key) : undefined}
                  fieldError={shapeError}
                />
              </div>
              )}
              </li>
            )
          })}
        </ul>
      )}

      {activities.length > 1 && canProcess && (
        <div className="flex justify-end">
          <button
            type="button"
            onClick={handleProcessActivities}
            disabled={!canProcess || processing || submitting}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-green-600 text-white rounded-lg hover:bg-green-700 text-xs font-medium transition-colors disabled:opacity-50 cursor-pointer"
          >
            {processing ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <MapIcon className="w-3.5 h-3.5" />
            )}
            {processing ? 'Processando...' : 'Processar Todos'}
          </button>
        </div>
      )}

      {divergence && (() => {
        const act = activities.find((a) => a.key === divergence.key)
        return (
          <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-xl shadow-xl w-full max-w-md p-6 space-y-4">
              <div className="flex items-start gap-3">
                <AlertTriangle className="w-5 h-5 text-amber-500 flex-shrink-0 mt-0.5" />
                <div>
                  <h3 className="font-semibold text-gray-800">Divergência de Área</h3>
                  <p className="text-sm text-gray-600 mt-1">
                    A área calculada pelo shapefile de{' '}
                    <strong>{act?.activityName}</strong> difere dos valores inseridos manualmente.
                  </p>
                </div>
              </div>
              <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 space-y-1.5 text-sm">
                {divergence.declaredQty !== undefined && (
                  <div className="flex justify-between">
                    <span className="text-gray-600">Quantidade declarada:</span>
                    <span className="font-medium">
                      {divergence.declaredQty.toFixed(4)} {act?.measurementUnit ?? ''}
                    </span>
                  </div>
                )}
                {divergence.declaredAreaM2 !== undefined && (
                  <div className="flex justify-between">
                    <span className="text-gray-600">Área declarada:</span>
                    <span className="font-medium">{divergence.declaredAreaM2.toFixed(4)} m²</span>
                  </div>
                )}
                <div className="flex justify-between border-t border-amber-200 pt-1.5 mt-0.5">
                  <span className="text-gray-600">Quantidade calculada (shapefile):</span>
                  <span className="font-medium">
                    {divergence.calculatedQty.toFixed(4)} {act?.measurementUnit ?? ''}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Área calculada (shapefile):</span>
                  <span className="font-medium">{divergence.calculatedAreaM2.toFixed(4)} m²</span>
                </div>
              </div>
              <p className="text-sm text-gray-700">
                Deseja substituir os valores manuais pelos calculados?
              </p>
              <div className="flex gap-3 justify-end">
                <button
                  type="button"
                  onClick={() => setDivergence(null)}
                  className="px-4 py-2 text-gray-700 border border-gray-300 rounded-lg text-sm hover:bg-gray-50 transition-colors"
                >
                  Não, manter
                </button>
                <button
                  type="button"
                  onClick={handleDivergenceReplace}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm hover:bg-blue-700 transition-colors"
                >
                  Sim, substituir
                </button>
              </div>
            </div>
          </div>
        )
      })()}

      <div className="flex justify-between pt-6 mt-12 border-t border-gray-200">
        <CancelButton onCancel={onCancel ?? (() => {})} disabled={submitting} />

        <div className="flex items-center gap-3">
          <SaveProgressButton
            onSave={handleSaveProgress}
            onNavigate={onCancel ?? (() => {})}
            disabled={submitting || !enterpriseId}
            loading={submitting}
            tooltipText={!enterpriseId ? 'Salve o passo anterior primeiro' : undefined}
          />

          <button
            type="button"
            onClick={handleBack}
            disabled={submitting}
            className="px-6 py-2 text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50 flex items-center gap-2 transition-colors disabled:opacity-50 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            Anterior
          </button>

          <button
            type="button"
            onClick={handleNext}
            disabled={submitting || hasPendingRequiredShape}
            title={hasPendingRequiredShape ? 'Processe os shapefiles obrigatórios antes de continuar' : undefined}
            className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center gap-2 transition-colors disabled:opacity-50 cursor-pointer"
          >
            {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
            Próximo
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  )
}
