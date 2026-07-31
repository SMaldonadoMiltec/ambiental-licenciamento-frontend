import { useState, useEffect, useMemo, useCallback } from 'react'
import { useDirtyTracking } from '@hooks/useDirtyTracking'
import {
  ArrowLeft, ArrowRight, Loader2, CheckCircle2,
  Plus, Trash2, Search, AlertCircle, X, UserCircle2,
} from 'lucide-react'
import { toast } from 'react-toastify'
import { useEmpreendimentoStore } from '@stores/empreendimento.store'
import { enterpriseService } from '@services/enterprise.service'
import { personService, type PersonResult } from '@services/person.service'
import { fileService } from '@services/file.service'
import { maskCpfCnpj } from '@utils/format'
import { processSHPZip } from '@utils/shapefile'
import { getApiError } from '@utils/error'
import { validateDadosGerais } from '@business/empreendimento/dadosGerais.business'
import { ShapefileField } from '@components/ShapefileField'
import { CancelButton } from '@components/CancelButton'
import { SaveProgressButton } from '@components/SaveProgressButton'
import type { EnterpriseOptionsResponse, EnterpriseStep2Input } from '@interfaces/pages/enterprise.interface'
import type { ParticipantRow, DadosGeraisStepProps } from '@interfaces/components/enterpriseWizard.interface'

export function DadosGeraisStep({ onNext, onBack, onCancel }: DadosGeraisStepProps) {
  const { step1, step2, setStep2, enterpriseId, setEnterpriseId } = useEmpreendimentoStore()

  // ── Options & user ──────────────────────────────────────────────────────────
  const [options, setOptions] = useState<EnterpriseOptionsResponse | null>(null)
  const [representedPersons, setRepresentedPersons] = useState<PersonResult[]>([])
  const [loadingInit, setLoadingInit] = useState(true)

  // ── Informações Básicas ─────────────────────────────────────────────────────
  const [name, setName] = useState(step2.name)
  const [situacaoId, setSituacaoId] = useState<number | ''>(step2.situacaoEmpreendimentoId ?? '')
  const [nrEmpregados, setNrEmpregados] = useState(step2.nrEmpregados?.toString() ?? '')
  const [horarioInicio, setHorarioInicio] = useState(step2.horarioInicio ?? '')
  const [horarioFim, setHorarioFim] = useState(step2.horarioFim ?? '')
  const [prazoMeses, setPrazoMeses] = useState(step2.prazoImplantacaoMeses?.toString() ?? '')
  const [areaConstruida, setAreaConstruida] = useState(step2.areaConstruidaM2?.toString() ?? '')

  // ── Dados Geo ───────────────────────────────────────────────────────────────
  const [localFile, setLocalFile] = useState<File | null>(null)
  const [localWkt, setLocalWkt] = useState('')
  const [fileId, setFileId] = useState(step2.shapefilePath ?? '')
  const [projecaoId, setProjecaoId] = useState<number | ''>(step2.projecaoId ?? '')
  const [areaTotalHa, setAreaTotalHa] = useState<number | undefined>(step2.areaTotalHa ?? undefined)
  const [mapaUrl, setMapaUrl] = useState(step2.mapaUrl ?? '')
  const [geoProcessed, setGeoProcessed] = useState(!!step2.shapefilePath && !!step2.areaTotalHa)
  const [localFileName, setLocalFileName] = useState(step2.nmShapefile ?? '')
  const [processing, setProcessing] = useState(false)
  const [geoError, setGeoError] = useState('')

  // ── Partícipes ──────────────────────────────────────────────────────────────
  const [participants, setParticipants] = useState<ParticipantRow[]>([])
  const [selectedGrantorId, setSelectedGrantorId] = useState<number | ''>('')
  const [addDocInput, setAddDocInput] = useState('')
  const [addRoleId, setAddRoleId] = useState<number | ''>('')
  const [foundPerson, setFoundPerson] = useState<PersonResult | null>(null)
  const [searchingPerson, setSearchingPerson] = useState(false)
  const [addError, setAddError] = useState('')

  // ── Submit ──────────────────────────────────────────────────────────────────
  const [submitting, setSubmitting] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({}) 

  // ── Dirty tracking ──────────────────────────────────────────────────────────
  const dirtySnapshot = useMemo(() => ({
    name,
    situacaoId: String(situacaoId),
    nrEmpregados,
    horarioInicio,
    horarioFim,
    prazoMeses,
    areaConstruida,
    fileId,
    hasLocalFile: !!localFile,
    participantIds: participants.filter(p => p.roleId > 0).map(p => `${p.personId}-${p.roleId}`).sort().join(','),
  }), [name, situacaoId, nrEmpregados, horarioInicio, horarioFim, prazoMeses, areaConstruida, fileId, localFile, participants])

  const { isDirty, resetSnapshot } = useDirtyTracking(dirtySnapshot)

  // ── Init ────────────────────────────────────────────────────────────────────
  useEffect(() => {
    Promise.all([
      enterpriseService.getOptions(),
      personService.getMe(),
      personService.getRepresented(),
    ])
      .then(([opts, me, represented]) => {
        setOptions(opts)
        setRepresentedPersons(represented)

        if (step2.participants.length > 0) {
          const representedIds = new Set(represented.map(person => person.id))
          const requerenteRoleIds = new Set(
            opts.roles
              .filter(role => role.name.toLowerCase().includes('requerente'))
              .map(role => role.id),
          )
          setParticipants(
            step2.participants.map((p, i) => ({
              key: `p-${p.personId}-${i}`,
              personId: p.personId,
              personName: p.personName ?? '',
              document: p.document,
              roleId: p.roleId,
              isLoggedUser: p.personId === me.id,
              isGrantor: p.isGrantor ?? (
                p.personId !== me.id &&
                representedIds.has(p.personId) &&
                requerenteRoleIds.has(p.roleId)
              ),
            })),
          )
        } else {
          setParticipants([{
            key: 'logged',
            personId: me.id,
            personName: me.name ?? me.companyName ?? '',
            document: me.cpf ?? me.cnpj,
            roleId: 0,
            isLoggedUser: true,
            isGrantor: false,
          }])
        }
      })
      .catch(() => toast.error('Erro ao carregar dados iniciais.'))
      .finally(() => setLoadingInit(false))
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    if (!loadingInit) resetSnapshot()
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loadingInit])

  const isRequerenteRole = useCallback(
    (roleId: number) =>
      options?.roles.find(r => r.id === roleId)?.name.toLowerCase().includes('requerente') ?? false,
    [options],
  )
  const isProcuradorRole = useCallback(
    (roleId: number) =>
      options?.roles.find(r => r.id === roleId)?.name.toLowerCase().includes('procurador') ?? false,
    [options],
  )

  const loggedParticipant = useMemo(() => participants.find(p => p.isLoggedUser), [participants])
  const loggedIsProcurador = useMemo(
    () => !!loggedParticipant?.roleId && isProcuradorRole(loggedParticipant.roleId),
    [loggedParticipant, isProcuradorRole],
  )

  const grantorInParticipants = useMemo(() => participants.some(p => p.isGrantor), [participants])
  const availableGrantors = useMemo(() => {
    const selectedIds = new Set(participants.filter(p => p.isGrantor).map(p => p.personId))
    return representedPersons.filter(person => !selectedIds.has(person.id))
  }, [participants, representedPersons])
  const allGrantorsSelected = representedPersons.length > 0 && availableGrantors.length === 0
  const showGrantorSelector = loggedIsProcurador && !allGrantorsSelected

  const requerenteCount = useMemo(
    () => participants.filter(p => p.roleId > 0 && isRequerenteRole(p.roleId)).length,
    [participants, isRequerenteRole],
  )

  const loggedUserRoles = useMemo(
    () => options?.roles.filter(r =>
      r.name.toLowerCase().includes('requerente') || r.name.toLowerCase().includes('procurador'),
    ) ?? [],
    [options],
  )

  const rolesForNewParticipant = useMemo(() => {
    if (!options) return []
    return options.roles
  }, [options])

  const canUploadShapefile = name.trim().length > 0 && situacaoId !== ''

  // ── Handlers ────────────────────────────────────────────────────────────────

  function handleShapefileSelect(file: File) {
    if (!file.name.toLowerCase().endsWith('.zip')) {
      toast.error('Apenas arquivos .zip são aceitos.')
      return
    }

    setLocalFile(file)
    setLocalFileName(file.name)
    setFileId('')
    setGeoProcessed(false)
    setAreaTotalHa(undefined)
    setProjecaoId('')
    setMapaUrl('')
    setLocalWkt('')
    setGeoError('')
    setErrors(prev => ({ ...prev, shapefile: '' }))

    if (!options) return
    file.arrayBuffer().then(buffer =>
      processSHPZip(buffer, options.projecoes)
        .then(({ areaHa, projecaoId: detected, wkt }) => {
          if (!detected) {
            toast.error('O shapefile selecionado possui um sistema de referência inválido ou não suportado. Utilize um shapefile em SIRGAS 2000, SIRGAS 2000 / UTM ou WGS 84.')
            setLocalFile(null)
            setAreaTotalHa(undefined)
            setLocalWkt('')
            return
          }
          setAreaTotalHa(areaHa)
          setProjecaoId(detected)
          setLocalWkt(wkt)
        })
        .catch(err => {
          setGeoError(err instanceof Error ? err.message : 'Erro ao processar shapefile.')
        }),
    )
  }

  function handleClearShapefile() {
    setLocalFile(null)
    setLocalFileName('')
    setFileId('')
    setGeoProcessed(false)
    setAreaTotalHa(undefined)
    setProjecaoId('')
    setMapaUrl('')
    setLocalWkt('')
    setGeoError('')
  }

  async function handleProcess() {
    if (!options) return
    if (!name.trim() || !situacaoId) {
      toast.warn('Preencha Nome e Situação antes de processar o shapefile.')
      return
    }
    setProcessing(true)
    setGeoError('')
    try {
      const geo = await prepareGeoData()
      const data = buildStep2({ geoFileId: geo.uploadedFileId, geoAreaHa: geo.geoAreaHa, geoProjecaoId: geo.geoProjecaoId })
      setStep2(data)
      let entId = enterpriseId
      if (!entId) {
        const result = await enterpriseService.create({ step1, step2: data, finalize: false })
        setEnterpriseId(result.id)
        entId = result.id
      } else {
        await enterpriseService.saveStep(entId, { step: 1, step1, step2: data, finalize: false })
      }
      await sendGeoIfNeeded(entId, geo.wkt, geo.geoProjecaoId)
      resetSnapshot()
      toast.success('Shapefile processado e dados salvos com sucesso!')
    } catch (err) {
      const msg = getApiError(err, 'Erro ao processar shapefile.')
      setGeoError(msg)
    } finally {
      setProcessing(false)
    }
  }

  function handleParticipantRoleChange(key: string, newRoleId: number) {
    const p = participants.find(x => x.key === key)
    if (!p) return
    const conflict = participants.some(x => x.key !== key && x.personId === p.personId && x.roleId === newRoleId)
    if (conflict) { toast.warn('Este partícipe já possui este papel.'); return }
    setParticipants(prev => prev.map(x => x.key === key ? { ...x, roleId: newRoleId } : x))
    setErrors(prev => ({ ...prev, participants: '' }))
  }

  function handleLoggedUserRoleChange(roleId: number) {
    setParticipants(prev => prev.map(p => p.isLoggedUser ? { ...p, roleId } : p))
    if (!isProcuradorRole(roleId)) {
      setParticipants(prev => prev.filter(p => !p.isGrantor))
      setSelectedGrantorId('')
    }
    setErrors(prev => ({ ...prev, loggedRole: '', participants: '' }))
  }

  function handleSelectGrantor(personId: number) {
    const person = representedPersons.find(p => p.id === personId)
    if (!person) return
    if (participants.some(p => p.isGrantor && p.personId === personId)) return
    const requerenteRole = options?.roles.find(r => r.name.toLowerCase().includes('requerente'))
    if (!requerenteRole) { toast.error('Papel "Requerente" não encontrado nas opções.'); return }
    setParticipants(prev => [
      ...prev,
      {
        key: `grantor-${person.id}`,
        personId: person.id,
        personName: person.name ?? person.companyName ?? '',
        document: person.cpf ?? person.cnpj,
        roleId: requerenteRole.id,
        isLoggedUser: false,
        isGrantor: true,
      },
    ])
    setSelectedGrantorId('')
    setErrors(prev => ({ ...prev, grantor: '', participants: '' }))
  }

  async function handleSearchPerson() {
    const digits = addDocInput.replace(/\D/g, '')
    if (digits.length !== 11 && digits.length !== 14) {
      setAddError('Preencha o número completo do documento (CPF ou CNPJ).')
      return
    }
    setSearchingPerson(true)
    setFoundPerson(null)
    setAddError('')
    try {
      const person = digits.length === 11
        ? await personService.getByCpf(digits)
        : await personService.getByCnpj(digits)
      setFoundPerson(person)
    } catch (err) {
      setAddError(getApiError(err, 'Pessoa não encontrada para este documento.'))
    } finally {
      setSearchingPerson(false)
    }
  }

  async function handleAddParticipant() {
    if (!foundPerson || !addRoleId) { setAddError('Selecione a pessoa e o papel.'); return }
    if (participants.some(p => p.personId === foundPerson.id && p.roleId === (addRoleId as number))) {
      setAddError('Esta pessoa já está na lista com este papel.')
      return
    }

    if (
      loggedParticipant?.roleId &&
      isRequerenteRole(loggedParticipant.roleId) &&
      isProcuradorRole(addRoleId as number) &&
      loggedParticipant.personId
    ) {
      try {
        const hasRelation = await personService.hasAttorneyRelation(foundPerson.id, loggedParticipant.personId)
        if (!hasRelation) {
          setAddError('Não existe vínculo de procuração entre este participante e o requerente logado.')
          return
        }
      } catch (err) {
        setAddError(getApiError(err, 'Não foi possível verificar o vínculo. Tente novamente.'))
        return
      }
    }

    setParticipants(prev => [
      ...prev,
      {
        key: `add-${foundPerson.id}-${Date.now()}`,
        personId: foundPerson.id,
        personName: foundPerson.name ?? foundPerson.companyName ?? '',
        document: foundPerson.cpf ?? foundPerson.cnpj,
        roleId: addRoleId as number,
        isLoggedUser: false,
        isGrantor: false,
      },
    ])
    setFoundPerson(null)
    setAddDocInput('')
    setAddRoleId('')
    setAddError('')
    setErrors(prev => ({ ...prev, participants: '' }))
  }

  function handleRemove(key: string) {
    const p = participants.find(x => x.key === key)
    if (!p) return
    if (!p.isGrantor && isRequerenteRole(p.roleId) && requerenteCount <= 1) {
      toast.warn('Não é possível remover o único Requerente.')
      return
    }
    setParticipants(prev => {
      const next = prev.filter(x => x.key !== key)
      if (p.isGrantor) setSelectedGrantorId('')
      return next
    })
  }

  // ── Validate & Build ────────────────────────────────────────────────────────

  /**
   * Fase 1: processa e faz upload do arquivo shapefile (sem precisar do entId).
   * Retorna os dados de geo para serem usados em buildStep2 antes de salvar.
   */
  async function prepareGeoData(): Promise<{ uploadedFileId: string; geoAreaHa?: number; geoProjecaoId?: number; wkt: string }> {
    let wkt = localWkt
    let detectedProjecaoId = projecaoId !== '' ? (projecaoId as number) : undefined
    let uploadedFileId = fileId
    let geoAreaHa = areaTotalHa

    if (localFile) {
      if (!wkt && options) {
        const buffer = await localFile.arrayBuffer()
        const result = await processSHPZip(buffer, options.projecoes)
        wkt = result.wkt
        detectedProjecaoId = result.projecaoId ?? detectedProjecaoId
        geoAreaHa = result.areaHa
        setAreaTotalHa(result.areaHa)
        if (result.projecaoId) setProjecaoId(result.projecaoId)
        setLocalWkt(wkt)
      }
      uploadedFileId = await fileService.upload(localFile)
      setFileId(uploadedFileId)
      setLocalFile(null)
    }

    return { uploadedFileId, geoAreaHa, geoProjecaoId: detectedProjecaoId, wkt }
  }

  /** Fase 2: envia geometria ao GeoAPI. Chamar após ter o entId.
   * Fire & forget: atualiza mapaUrl no estado local e na store quando a resposta chegar. */
  async function sendGeoIfNeeded(entId: number, wkt: string, geoProjecaoId?: number) {
    if (!wkt || !entId) return
    const { sendEnterpriseGeo } = await import('@services/enterpriseGeo.service')
    try {
      const url = await sendEnterpriseGeo(entId, wkt, geoProjecaoId ?? 4674)
      setMapaUrl(url)
      setGeoProcessed(true)
      const currentStep2 = useEmpreendimentoStore.getState().step2
      setStep2({ ...currentStep2, mapaUrl: url })
    } catch (err) {
      toast.warn(getApiError(err, 'Geometria não pôde ser enviada ao serviço de mapas. O mapa pode não estar disponível.'))
    }
  }

  function validate(forSave = false): boolean {
    const errs = validateDadosGerais(
      {
        properties: step1.properties,
        nome: name,
        situacaoId,
        shapefileInformado: !!localFile || !!fileId,
        horarioInicio,
        horarioFim,
        papelLogadoId: loggedParticipant?.roleId ?? 0,
        isProcurador: loggedIsProcurador,
        temOutorgante: grantorInParticipants,
        requerenteCount,
      },
      forSave,
    )
    setErrors(errs)
    Object.values(errs).forEach(msg => toast.warn(msg))
    return Object.keys(errs).length === 0
  }

  function buildStep2(geo?: { geoFileId?: string; geoAreaHa?: number; geoProjecaoId?: number }): EnterpriseStep2Input {
    const toInt = (v: string) => v ? (parseInt(v) || undefined) : undefined
    const toFloat = (v: string) => v ? (parseFloat(v) || undefined) : undefined
    return {
      name: name.trim(),
      situacaoEmpreendimentoId: situacaoId !== '' ? (situacaoId as number) : undefined,
      nrEmpregados: toInt(nrEmpregados),
      horarioInicio: horarioInicio || undefined,
      horarioFim: horarioFim || undefined,
      prazoImplantacaoMeses: toInt(prazoMeses),
      areaConstruidaM2: toFloat(areaConstruida),
      projecaoId: geo?.geoProjecaoId ?? (projecaoId !== '' ? (projecaoId as number) : undefined),
      shapefilePath: (geo?.geoFileId ?? fileId) || undefined,
      nmShapefile: localFileName || undefined,
      areaTotalHa: geo?.geoAreaHa ?? areaTotalHa,
      mapaUrl: mapaUrl || undefined,
      participants: participants
        .filter(p => p.roleId > 0)
        .map(p => ({
          personId: p.personId,
          personName: p.personName,
          document: p.document,
          roleId: p.roleId,
          isRequester: isRequerenteRole(p.roleId),
          isGrantor: p.isGrantor,
        })),
    }
  }

  async function handleSaveProgress() {
    if (!validate(true)) throw new Error('validation')
    if (!isDirty) { toast.info('Nenhuma alteração detectada.'); return }
    setSubmitting(true)
    try {
      const geo = await prepareGeoData()
      const data = buildStep2({ geoFileId: geo.uploadedFileId, geoAreaHa: geo.geoAreaHa, geoProjecaoId: geo.geoProjecaoId })
      setStep2(data)
      let entId = enterpriseId
      if (!entId) {
        const result = await enterpriseService.create({ step1, step2: data, finalize: false })
        setEnterpriseId(result.id)
        entId = result.id
      } else {
        await enterpriseService.saveStep(entId, { step: 2, step2: data, finalize: false })
      }
      await sendGeoIfNeeded(entId, geo.wkt, geo.geoProjecaoId)
      resetSnapshot()
      toast.success('Progresso salvo com sucesso!')
    } catch (err: unknown) {
      if ((err as Error)?.message !== 'validation') toast.error(getApiError(err, 'Erro ao salvar progresso.'))
      throw err
    } finally {
      setSubmitting(false)
    }
  }

  async function handleBack() {
    if (!validate(true)) return

    if (isDirty) {
      setSubmitting(true)
      try {
        const geo = await prepareGeoData()
        const data = buildStep2({ geoFileId: geo.uploadedFileId, geoAreaHa: geo.geoAreaHa, geoProjecaoId: geo.geoProjecaoId })
        setStep2(data)
        let entId = enterpriseId
        if (!entId) {
          const result = await enterpriseService.create({ step1, step2: data, finalize: false })
          setEnterpriseId(result.id)
          entId = result.id
        } else {
          await enterpriseService.saveStep(entId, { step: 2, step2: data, finalize: false })
        }
        resetSnapshot()
        toast.success('Progresso salvo com sucesso.')
        sendGeoIfNeeded(entId, geo.wkt, geo.geoProjecaoId)
      } catch (err) {
        toast.error(getApiError(err, 'Erro ao salvar dados ao voltar.'))
        setSubmitting(false)
        return
      } finally {
        setSubmitting(false)
      }
    }
    onBack()
  }

  async function handleNext() {
    if (!validate()) return

    if (isDirty) {
      setSubmitting(true)
      try {
        const geo = await prepareGeoData()
        const data = buildStep2({ geoFileId: geo.uploadedFileId, geoAreaHa: geo.geoAreaHa, geoProjecaoId: geo.geoProjecaoId })
        setStep2(data)
        let entId = enterpriseId
        if (!entId) {
          const result = await enterpriseService.create({ step1, step2: data, finalize: false })
          setEnterpriseId(result.id)
          entId = result.id
        } else {
          await enterpriseService.saveStep(entId, { step: 2, step2: data, finalize: false })
        }
        resetSnapshot()
        toast.success('Progresso salvo com sucesso.')
        sendGeoIfNeeded(entId, geo.wkt, geo.geoProjecaoId)
      } catch (err) {
        toast.error(getApiError(err, 'Erro ao salvar Dados Gerais.'))
        setSubmitting(false)
        return
      } finally {
        setSubmitting(false)
      }
    }

    onNext()
  }

  // ── Loading ─────────────────────────────────────────────────────────────────

  if (loadingInit) {
    return (
      <div className="flex items-center justify-center py-20 text-gray-500">
        <Loader2 className="w-6 h-6 animate-spin mr-2" />
        Carregando...
      </div>
    )
  }

  // ── Render ──────────────────────────────────────────────────────────────────

  return (
    <div className="p-6 space-y-8">
      <h2 className="text-base font-semibold text-gray-800">Dados Gerais do Empreendimento</h2>

      {(!step1.properties || step1.properties.length === 0) && (
        <div className="flex items-center gap-2 p-3 bg-amber-50 border border-amber-200 rounded-lg text-amber-700 text-sm">
          <AlertCircle className="w-4 h-4 shrink-0" />
          Nenhum imóvel foi adicionado. Retorne à etapa anterior e adicione ao menos um imóvel para poder salvar.
        </div>
      )}
      {errors.step1 && (
        <p className="text-xs text-red-500">{errors.step1}</p>
      )}

      {/* ── Informações Básicas ─────────────────────────────────────────────── */}
      <section className="space-y-4">
        <h3 className="text-sm font-semibold text-gray-700 border-b border-gray-200 pb-2">
          Informações Básicas
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

          {/* Nome */}
          <div className="sm:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Nome <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={name}
              onChange={e => { setName(e.target.value); setErrors(prev => ({ ...prev, name: '' })) }}
              maxLength={255}
              placeholder="Nome do empreendimento"
              className={`w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${errors.name ? 'border-red-400' : 'border-gray-300'}`}
            />
            {errors.name && <p className="text-xs text-red-500 mt-1">{errors.name}</p>}
          </div>

          {/* Situação */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Situação <span className="text-red-500">*</span>
            </label>
            <select
              value={situacaoId}
              onChange={e => { setSituacaoId(e.target.value ? Number(e.target.value) : ''); setErrors(prev => ({ ...prev, situacaoId: '' })) }}
              className={`w-full border rounded-lg px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 ${errors.situacaoId ? 'border-red-400' : 'border-gray-300'}`}
            >
              <option value="">Selecione...</option>
              {options?.situacoes.map(s => (
                <option key={s.id} value={s.id}>{s.name}</option>
              ))}
            </select>
            {errors.situacaoId && <p className="text-xs text-red-500 mt-1">{errors.situacaoId}</p>}
          </div>

          {/* Nº Empregados */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Nº de Empregados</label>
            <input
              type="number" min={0} step={1}
              value={nrEmpregados}
              onChange={e => setNrEmpregados(e.target.value)}
              placeholder="0"
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* Hora Inicial */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Hora Inicial</label>
            <input
              type="time"
              value={horarioInicio}
              onChange={e => { setHorarioInicio(e.target.value); setErrors(prev => ({ ...prev, horarioFim: '' })) }}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* Hora Final */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Hora Final</label>
            <input
              type="time"
              value={horarioFim}
              onChange={e => { setHorarioFim(e.target.value); setErrors(prev => ({ ...prev, horarioFim: '' })) }}
              className={`w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${errors.horarioFim ? 'border-red-400' : 'border-gray-300'}`}
            />
            {errors.horarioFim && <p className="text-xs text-red-500 mt-1">{errors.horarioFim}</p>}
          </div>

          {/* Prazo Implantação */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Prazo de Implantação (meses)</label>
            <input
              type="number" min={0} step={1}
              value={prazoMeses}
              onChange={e => setPrazoMeses(e.target.value)}
              placeholder="0"
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* Área Construída */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Área Construída (m²)</label>
            <input
              type="number" min={0} step={0.01}
              value={areaConstruida}
              onChange={e => setAreaConstruida(e.target.value)}
              placeholder="0,00"
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>
      </section>

      {/* ── Dados Geo ───────────────────────────────────────────────────────── */}
      <section className="space-y-4">
        <h3 className="text-sm font-semibold text-gray-700 border-b border-gray-200 pb-2">Dados Geo</h3>

        {/* Shapefile */}
        <ShapefileField
          label="Shapefile"
          required
          hint="Envie o shapefile da área do empreendimento em um único arquivo compactado no formato .zip, contendo obrigatoriamente, no mínimo, os arquivos .shp, .shx, .dbf e .prj."
          disabledWarning="Preencha o Nome e a Situação para habilitar o upload do shapefile."
          disabled={!canUploadShapefile}
          fileName={localFileName || localFile?.name || (fileId ? 'shapefile.zip' : undefined)}
          processing={processing}
          geoProcessed={geoProcessed}
          mapaUrl={mapaUrl}
          onFileSelect={handleShapefileSelect}
          onClear={handleClearShapefile}
          onProcess={handleProcess}
          error={geoError}
          fieldError={errors.shapefile}
        />

        {/* Sistema de Referência + Área Total */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Sistema de Referência</label>
            <div className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm bg-gray-50 text-gray-500 select-none">
              {projecaoId
                ? <span className="text-gray-900">{options?.projecoes.find(p => String(p.codigo) === String(projecaoId))?.name ?? '—'}</span>
                : '—'}
            </div>
            {!projecaoId && (
              <p className="text-xs text-amber-600 mt-1">Sistema de referência não identificado no .prj.</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Área Total do Empreendimento (ha)</label>
            <div className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm bg-gray-50 text-gray-500 select-none">
              {areaTotalHa !== null && areaTotalHa !== undefined
                ? <span className="text-gray-900">{areaTotalHa.toLocaleString('pt-BR', { maximumFractionDigits: 4 })} ha</span>
                : '—'}
            </div>
          </div>
        </div>
      </section>

      {/* ── Partícipes ──────────────────────────────────────────────────────── */}
      <section className="space-y-3">
        <h3 className="text-sm font-semibold text-gray-700 border-b border-gray-200 pb-2">Partícipes</h3>

        {/* Usuário logado */}
        {loggedParticipant && (
          <div className={`flex items-center gap-3 p-3 rounded-lg border ${errors.loggedRole ? 'border-red-300 bg-red-50' : 'border-blue-200 bg-blue-50'}`}>
            <UserCircle2 className="w-5 h-5 text-blue-600 shrink-0" />
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-gray-900 truncate">{loggedParticipant.personName}</p>
              {loggedParticipant.document && (
                <p className="text-xs text-gray-500">{maskCpfCnpj(loggedParticipant.document)}</p>
              )}
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <select
                value={loggedParticipant.roleId || ''}
                onChange={e => handleLoggedUserRoleChange(Number(e.target.value))}
                className={`border rounded-lg px-3 py-1.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 ${errors.loggedRole ? 'border-red-400' : 'border-gray-300'}`}
              >
                <option value="">Selecione...</option>
                {loggedUserRoles.map(r => (
                  <option key={r.id} value={r.id}>{r.name}</option>
                ))}
              </select>
              <span className="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded-full font-medium">Você</span>
            </div>
          </div>
        )}
        {errors.loggedRole && <p className="text-xs text-red-500">{errors.loggedRole}</p>}

        {showGrantorSelector && (
          <div className={`p-3 rounded-lg border space-y-2 ${errors.grantor ? 'border-red-300 bg-red-50' : 'border-amber-200 bg-amber-50'}`}>
            <label className="block text-sm font-medium text-gray-700">Selecione o outorgante:</label>
            {representedPersons.length === 0 ? (
              <p className="text-sm text-gray-500">Nenhum outorgante vinculado ao seu perfil.</p>
            ) : (
              <select
                value={selectedGrantorId}
                onChange={e => e.target.value && handleSelectGrantor(Number(e.target.value))}
                className={`w-full border rounded-lg px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 ${errors.grantor ? 'border-red-400' : 'border-gray-300'}`}
              >
                <option value="">Selecione o outorgante...</option>
                {availableGrantors.map(p => (
                  <option key={p.id} value={p.id}>
                    {p.name ?? p.companyName} — {p.cpf ? maskCpfCnpj(p.cpf) : p.cnpj ? maskCpfCnpj(p.cnpj) : ''}
                  </option>
                ))}
              </select>
            )}
            {errors.grantor && <p className="text-xs text-red-500">{errors.grantor}</p>}
          </div>
        )}

        {participants.filter(p => !p.isLoggedUser).map(p => {
          const canRemove = p.isGrantor || !(isRequerenteRole(p.roleId) && requerenteCount <= 1)
          return (
            <div key={p.key} className="flex items-center gap-3 p-3 rounded-lg border border-gray-200 bg-white">
              <UserCircle2 className="w-5 h-5 text-gray-400 shrink-0" />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-900 truncate">{p.personName}</p>
                {p.document && <p className="text-xs text-gray-500">{maskCpfCnpj(p.document)}</p>}
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <select
                  value={p.roleId || ''}
                  onChange={e => handleParticipantRoleChange(p.key, Number(e.target.value))}
                  className="border border-gray-300 rounded-lg px-2 py-1.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">Selecione...</option>
                  {options?.roles.map(r => (
                    <option key={r.id} value={r.id}>{r.name}</option>
                  ))}
                </select>
                {p.isGrantor && (
                  <span className="text-xs bg-amber-100 text-amber-700 px-2 py-1 rounded-full">Outorgante</span>
                )}
                {canRemove && (
                  <button
                    type="button"
                    onClick={() => handleRemove(p.key)}
                    className="text-red-400 hover:text-red-600 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          )
        })}

        {errors.participants && (
          <div className="flex items-center gap-2 text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            {errors.participants}
          </div>
        )}

        {/* Adicionar partícipe */}
        <div className="border border-dashed border-gray-300 rounded-lg p-4 space-y-3">
          <p className="text-sm font-medium text-gray-700">Adicionar Participante</p>
          <div className="flex items-center gap-2">
            <input
              type="text"
              value={addDocInput}
              onChange={e => { setAddDocInput(maskCpfCnpj(e.target.value)); setFoundPerson(null); setAddError('') }}
              placeholder="CPF ou CNPJ completo"
              maxLength={18}
              className="flex-1 border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <button
              type="button"
              onClick={handleSearchPerson}
              disabled={searchingPerson}
              className="px-6 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 flex items-center gap-2 text-sm transition-colors disabled:opacity-50"
            >
              {searchingPerson ? <Loader2 className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
              Buscar
            </button>
          </div>

          {foundPerson && (
            <div className="flex items-center gap-2 p-2 bg-green-50 border border-green-200 rounded-lg">
              <CheckCircle2 className="w-4 h-4 text-green-600 shrink-0" />
              <span className="text-sm text-gray-800 flex-1 truncate min-w-0">
                {foundPerson.name ?? foundPerson.companyName}
              </span>
              <select
                value={addRoleId}
                onChange={e => setAddRoleId(e.target.value ? Number(e.target.value) : '')}
                className="border border-gray-300 rounded-lg px-2 py-1.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 shrink-0"
              >
                <option value="">Papel...</option>
                {rolesForNewParticipant.map(r => (
                  <option key={r.id} value={r.id}>{r.name}</option>
                ))}
              </select>
              <button
                type="button"
                onClick={handleAddParticipant}
                disabled={!addRoleId}
                className="px-3 py-1.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center gap-1 text-sm transition-colors disabled:opacity-50 shrink-0"
              >
                <Plus className="w-3.5 h-3.5" />
                Adicionar
              </button>
              <button type="button" className="cursor-pointer shrink-0" onClick={() => { setFoundPerson(null); setAddDocInput(''); setAddRoleId('') }}>
                <X className="w-4 h-4 text-gray-400 hover:text-gray-600" />
              </button>
            </div>
          )}

          {addError && <p className="text-xs text-red-500">{addError}</p>}
        </div>
      </section>

      {/* ── Botões ──────────────────────────────────────────────────────────── */}
      <div className="flex justify-between pt-6 mt-6 border-t border-gray-200">
        <CancelButton onCancel={onCancel} disabled={submitting} />

        <div className="flex items-center gap-3">
          <SaveProgressButton
            onSave={handleSaveProgress}
            onNavigate={onCancel}
            disabled={name.trim().length === 0}
            loading={submitting}
            tooltipText="Informe o Nome do Empreendimento para habilitar o salvamento."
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
            disabled={submitting}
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


