import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft, Building2, ChevronDown, ChevronUp, FileText, Map as MapIcon } from 'lucide-react'
import { enterpriseService } from '@services/enterprise.service'
import { useDetailItem } from '@hooks/useDetailItem'
import { ROUTES } from '@constants/routes'
import type { EnterpriseDetail, EnterpriseHistoryListItem, EnterpriseCaracterizacaoDto, EnterpriseBlockchainDto } from '@interfaces/pages/enterprise.interface'
import { useCharacterizationOptions } from '@hooks/useCharacterizationOptions'
import { formatDateTime } from '@utils/format'
import type { PagedResult } from '@interfaces/pagination.interface'
import { BlockchainRecordsTable } from '@components/BlockchainRecordsTable'

function Field({ label, value }: { label: string; value?: string | number | boolean | null }) {
    const display = value === null || value === undefined || value === '' ? '-' : typeof value === 'boolean' ? (value ? 'Sim' : 'Não') : String(value)
    return (
        <div>
            <p className="text-xs font-medium text-gray-400 uppercase tracking-wide mb-1">{label}</p>
            <p className="text-sm text-gray-800">{display}</p>
        </div>
    )
}

function CollapsibleSection({ title, badge, children }: { title: string; badge?: number | string; children: React.ReactNode }) {
    const [open, setOpen] = useState(true)
    return (
        <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden">
            <button type="button" onClick={() => setOpen(o => !o)} className="w-full flex items-center justify-between px-6 py-4 bg-gray-50 border-b border-gray-200 hover:bg-gray-100 transition-colors text-left">
                <span className="text-sm font-semibold text-gray-700">
                    {title}{badge !== undefined ? ` (${badge})` : ''}
                </span>
                {open ? <ChevronUp className="w-4 h-4 text-gray-400" /> : <ChevronDown className="w-4 h-4 text-gray-400" />}
            </button>
            {open && <div className="px-6 py-5">{children}</div>}
        </div>
    )
}

function formatResposta(value: string | null | undefined): string {
    if (!value) return '-'
    if (value === 'True') return 'Sim'
    if (value === 'False') return 'Não'
    return value
}

function CaracterizacaoSection({ car }: { car?: EnterpriseCaracterizacaoDto }) {
    const { opcoes } = useCharacterizationOptions()

    if (!car) return <p className="text-sm text-gray-400">Nenhuma caracterização registrada.</p>

    const resolve = (list: { id: number; nome: string }[], id?: number | null) =>
        id ? (list.find((o) => o.id === id)?.nome ?? String(id)) : '-'

    const respostas = car.respostas ?? {}
    const combustiveis = car.combustiveis ?? []
    const residuos = car.residuos ?? []

    const labelMap: Record<number, string> = {}
    for (const secao of opcoes?.secoes ?? []) {
        for (const q of secao.questoes) labelMap[q.id] = q.label
    }

  const respostaEntries = Object.entries(respostas)
    .filter(([, v]) => v !== null && v !== undefined && v !== '')
    .map(([k, v]) => ({ id: Number(k), label: labelMap[Number(k)] ?? `Questão ${k}`, value: v! }))

    if (respostaEntries.length === 0 && combustiveis.length === 0 && residuos.length === 0)
        return <p className="text-sm text-gray-400">Nenhuma informação de caracterização preenchida.</p>

    return (
        <div className="space-y-4">
            {respostaEntries.length > 0 && (
                <div className="border border-gray-100 rounded-lg overflow-hidden">
                    <div className="px-4 py-2 bg-gray-50 border-b border-gray-100"><p className="text-xs font-semibold text-gray-600 uppercase tracking-wide">Dados Gerais</p></div>
                    <div className="px-4 py-3 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                        {respostaEntries.map(({ id, label, value }) => (
                            <Field key={id} label={label} value={formatResposta(value)} />
                        ))}
                    </div>
                </div>
            )}
            {combustiveis.length > 0 && (
                <div className="border border-gray-100 rounded-lg overflow-hidden">
                    <div className="px-4 py-2 bg-gray-50 border-b border-gray-100"><p className="text-xs font-semibold text-gray-600 uppercase tracking-wide">Combustíveis ({combustiveis.length})</p></div>
                    <div className="px-4 py-3 space-y-2">
                        {combustiveis.map((c, i) => (
                            <div key={i} className="border border-gray-100 rounded-lg px-3 py-2 grid grid-cols-2 sm:grid-cols-3 gap-2">
                                <Field label="Combustível" value={resolve(opcoes.combustiveis, c.combustivelId)} />
                                <Field label="Equipamento Consumidor" value={c.equipamentoConsumidor} />
                                <Field label="Quantidade" value={c.quantidade} />
                                <Field label="Unidade de Medida" value={resolve(opcoes.unidadesMedida, c.unidadeMedidaId)} />
                                <Field label="Tipo de Fonte" value={resolve(opcoes.tiposFonte, c.tipoFonteId)} />
                            </div>
                        ))}
                    </div>
                </div>
            )}
            {residuos.length > 0 && (
                <div className="border border-gray-100 rounded-lg overflow-hidden">
                    <div className="px-4 py-2 bg-gray-50 border-b border-gray-100"><p className="text-xs font-semibold text-gray-600 uppercase tracking-wide">Resíduos ({residuos.length})</p></div>
                    <div className="px-4 py-3 space-y-2">
                        {residuos.map((r, i) => (
                            <div key={i} className="border border-gray-100 rounded-lg px-3 py-2 grid grid-cols-2 sm:grid-cols-3 gap-2">
                                <Field label="Quantidade" value={r.quantidade} />
                                <Field label="Quantidade Diária" value={r.quantidadeDiaria} />
                                <Field label="Componentes" value={r.nmComponentes} />
                                <Field label="Destino Categoria" value={resolve(opcoes.destinosCategoria, r.destinoCategoriaResiduoId)} />
                                <Field label="Tipo Categoria Saude" value={resolve(opcoes.tiposCategoriasSaude, r.tipoCategoriaSaudeResiduoId)} />
                                <Field label="Origem" value={resolve(opcoes.origens, r.origemResiduoId)} />
                                <Field label="Destino Final" value={resolve(opcoes.destinosFinais, r.destinoFinalResiduoId)} />
                                <Field label="Tratamento" value={resolve(opcoes.tratamentos, r.tratamentoResiduoId)} />
                                <Field label="Tipo Categoria Info" value={resolve(opcoes.tiposCategoriasInfo, r.tipoCategoriaInfoResiduoId)} />
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    )
}

function tryParseJson(v: string | null | undefined): Record<string, unknown> | unknown[] | null {
    if (!v) return null
    try {
        const p = JSON.parse(v)
        if (typeof p === 'object' && p !== null) return p as Record<string, unknown> | unknown[]
        return null
    } catch { return null }
}

function toStr(v: unknown): string {
    if (v === null || v === undefined) return ''
    if (typeof v === 'boolean') return v ? 'Sim' : 'Não'
    if (typeof v === 'object') return JSON.stringify(v)
    return String(v)
}

type DiffRow = { field: string; before: string; after: string }

function stripMatchingLines(before: string, after: string): { before: string; after: string } {
    const beforeLines = before.split('\n')
    const afterLines = after.split('\n')
    const len = Math.max(beforeLines.length, afterLines.length)
    const outBefore: string[] = []
    const outAfter: string[] = []
    for (let i = 0; i < len; i++) {
        const b = beforeLines[i]; const a = afterLines[i]
        if (b === a) continue
        if (b !== undefined) outBefore.push(b)
        if (a !== undefined) outAfter.push(a)
    }
    return { before: outBefore.join('\n') || '-', after: outAfter.join('\n') || '-' }
}

function diffObjects(prefix: string, b: Record<string, unknown>, a: Record<string, unknown>): DiffRow[] {
    const rows: DiffRow[] = []
    const keys = new Set([...Object.keys(b), ...Object.keys(a)])
    for (const k of keys) {
        if (k === 'id') continue
        const bv = b[k]; const av = a[k]
        if (JSON.stringify(bv) === JSON.stringify(av)) continue
        const label = `${prefix} › ${k.replace(/_/g, ' ')}`
        if (Array.isArray(bv) || Array.isArray(av)) {
            rows.push(...diffArrayItems(label, (Array.isArray(bv) ? bv : []) as Record<string, unknown>[], (Array.isArray(av) ? av : []) as Record<string, unknown>[]))
        } else if (typeof bv === 'object' && bv !== null && typeof av === 'object' && av !== null) {
            rows.push(...diffObjects(label, bv as Record<string, unknown>, av as Record<string, unknown>))
        } else {
            rows.push({ field: label, before: toStr(bv) || '-', after: toStr(av) || '-' })
        }
    }
    return rows
}

function diffArrayItems(prefix: string, b: Record<string, unknown>[], a: Record<string, unknown>[]): DiffRow[] {
    const rows: DiffRow[] = []
    const len = Math.max(b.length, a.length)
    for (let i = 0; i < len; i++) {
        const bi = b[i]; const ai = a[i]
        const lbl = `${prefix} [${i + 1}]`
        if (!bi) {
            rows.push({ field: `${lbl} (adicionado)`, before: '-', after: Object.entries(ai).filter(([k]) => k !== 'id').map(([k, v]) => `${k.replace(/_/g, ' ')}: ${toStr(v)}`).join(', ') })
        } else if (!ai) {
            rows.push({ field: `${lbl} (removido)`, before: Object.entries(bi).filter(([k]) => k !== 'id').map(([k, v]) => `${k.replace(/_/g, ' ')}: ${toStr(v)}`).join(', '), after: '-' })
        } else {
            rows.push(...diffObjects(lbl, bi, ai))
        }
    }
    return rows
}

function expandDiff(field: string, before: string | null | undefined, after: string | null | undefined): DiffRow[] {
    const pb = tryParseJson(before); const pa = tryParseJson(after)
    if (pb && pa) {
        if (!Array.isArray(pb) && !Array.isArray(pa)) {
            const rows = diffObjects(field, pb as Record<string, unknown>, pa as Record<string, unknown>)
            return rows.length > 0 ? rows : [{ field, before: before || '-', after: after || '-' }]
        }
        if (Array.isArray(pb) && Array.isArray(pa)) {
            const rows = diffArrayItems(field, pb as Record<string, unknown>[], pa as Record<string, unknown>[])
            return rows.length > 0 ? rows : [{ field, before: `${pb.length} item(s)`, after: `${pa.length} item(s)` }]
        }
    }
    return [{ field, before: before || '-', after: after || '-' }]
}

function HistoryFieldRows({ rows }: { rows: DiffRow[] }) {
    return (
        <>
            {rows.map((r, i) => (
                <tr key={i} className="border-b border-gray-100 last:border-0">
                    <td className="py-2 pr-4 text-xs font-medium text-gray-600 align-top w-1/4">{r.field}</td>
                    <td className="py-2 pr-4 text-xs text-red-600 align-top w-[37.5%] break-all whitespace-pre-line">{r.before}</td>
                    <td className="py-2 text-xs text-green-700 align-top w-[37.5%] break-all whitespace-pre-line">{r.after}</td>
                </tr>
            ))}
        </>
    )
}

function HistoryItem({ item }: { item: EnterpriseHistoryListItem }) {
    const [open, setOpen] = useState(false)
    const [onlyDiffs, setOnlyDiffs] = useState(false)
    const allRows = item.fields.flatMap(f => expandDiff(f.field, f.before, f.after))
    const rowsToShow = onlyDiffs
        ? allRows.map(r => ({ ...r, ...stripMatchingLines(r.before, r.after) })).filter(r => r.before !== r.after)
        : allRows

    return (
        <div className="border border-gray-200 rounded-lg overflow-hidden">
            <div className="flex items-center justify-between px-4 py-3 hover:bg-gray-50 transition-colors">
                <div className="flex items-center gap-3 min-w-0">
                    <span className="shrink-0 px-2 py-0.5 text-xs font-medium bg-blue-100 text-blue-800 rounded-full">{item.action}</span>
                    <div className="min-w-0">
                        <p className="text-sm text-gray-700 truncate">{item.summary || '-'}</p>
                        <p className="text-xs text-gray-400 mt-0.5">{item.userName} · {formatDateTime(item.createdAt)}</p>
                    </div>
                </div>
                <button
                    type="button"
                    onClick={() => setOpen(o => !o)}
                    className="shrink-0 ml-4 flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-gray-600 border border-gray-200 rounded-lg hover:bg-gray-100 transition-colors"
                >
                    Detalhes
                    {open ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                </button>
            </div>
            {open && (
                <div className="border-t border-gray-100 bg-gray-50">
                    {item.fields.length > 0 ? (
                        <>
                            <div className="flex items-center justify-between px-4 py-2 border-b border-gray-100">
                                <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Campos alterados</p>
                                <label className="flex items-center gap-2 text-xs text-gray-600 cursor-pointer select-none">
                                    <input
                                        type="checkbox"
                                        checked={onlyDiffs}
                                        onChange={e => setOnlyDiffs(e.target.checked)}
                                        className="w-3.5 h-3.5 rounded border-gray-300 text-green-600"
                                    />
                                    Apenas alterações
                                </label>
                            </div>
                            <div className="px-4 py-3 overflow-x-auto">
                                <table className="w-full text-sm">
                                    <thead>
                                        <tr className="text-xs text-gray-500 uppercase border-b border-gray-200">
                                            <th className="text-left pb-2 pr-4 w-1/4">Campo</th>
                                            <th className="text-left pb-2 pr-4 w-[37.5%]">Valor Anterior</th>
                                            <th className="text-left pb-2 w-[37.5%]">Valor Posterior</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        <HistoryFieldRows rows={rowsToShow} />
                                    </tbody>
                                </table>
                                {rowsToShow.length === 0 && (
                                    <p className="text-xs text-gray-400 py-3 text-center">Nenhum campo alterado.</p>
                                )}
                            </div>
                        </>
                    ) : (
                        <p className="text-xs text-gray-400 px-4 py-3 text-center">Sem detalhes disponíveis.</p>
                    )}
                </div>
            )}
        </div>
    )
}

function HistoryTab({ enterpriseId }: { enterpriseId: number }) {
    const [page, setPage] = useState(1)
    const [result, setResult] = useState<PagedResult<EnterpriseHistoryListItem> | null>(null)
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setLoading(true)
        enterpriseService.getHistory(enterpriseId, page, 10)
            .then(setResult)
            .finally(() => setLoading(false))
    }, [enterpriseId, page])

    if (loading) return <div className="flex items-center justify-center py-12"><span className="w-6 h-6 border-2 border-green-500 border-t-transparent rounded-full animate-spin" /></div>
    if (!result || result.data.length === 0) return <p className="text-sm text-gray-500 py-6 text-center">Nenhum histórico registrado.</p>

    return (
        <div className="space-y-3">
            {result.data.map((h) => <HistoryItem key={h.id} item={h} />)}
            {result.totalPages > 1 && (
                <div className="flex items-center justify-center gap-2 pt-2">
                    <button disabled={page <= 1} onClick={() => setPage(p => p - 1)} className="px-3 py-1.5 text-xs border rounded disabled:opacity-40 hover:bg-gray-50 transition-colors">Anterior</button>
                    <span className="text-xs text-gray-500">Página {page} de {result.totalPages}</span>
                    <button disabled={page >= result.totalPages} onClick={() => setPage(p => p + 1)} className="px-3 py-1.5 text-xs border rounded disabled:opacity-40 hover:bg-gray-50 transition-colors">Próxima</button>
                </div>
            )}
        </div>
    )
}

function BlockchainTab({ records }: { records: EnterpriseBlockchainDto[] }) {
    return <BlockchainRecordsTable records={records} />
}

type TabType = 'info' | 'history' | 'blockchain'

export default function EnterpriseDetailPage() {
    const navigate = useNavigate()
    const [tab, setTab] = useState<TabType>('info')
    const { item, loading } = useDetailItem<EnterpriseDetail>(enterpriseService.getById, ROUTES.LICENCIAMENTO.EMPREENDIMENTOS.LIST)
    const situacaoColor = (s: string) =>
        s === 'Completo' ? 'bg-green-100 text-green-800' : s === 'Em Processo' ? 'bg-blue-100 text-blue-800' : 'bg-yellow-100 text-yellow-800'

    const tabs: { key: TabType; label: string }[] = [
        { key: 'info', label: 'Informações' },
        { key: 'history', label: 'Histórico' },
        { key: 'blockchain', label: 'Blockchain' },
    ]

    return (
        <div className="content-area p-3 sm:p-4 lg:p-6 space-y-4">
            <button onClick={() => navigate(ROUTES.LICENCIAMENTO.EMPREENDIMENTOS.LIST)} className="flex items-center gap-1.5 text-sm text-gray-600 hover:text-gray-900 transition-colors cursor-pointer">
                <ArrowLeft className="w-4 h-4" />Voltar
            </button>

            {loading ? (
                <div className="flex items-center justify-center py-20">
                    <span className="w-6 h-6 border-2 border-green-500 border-t-transparent rounded-full animate-spin" />
                </div>
            ) : item ? (
                <div className="space-y-4">
                    <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden">
                        <div className="px-6 py-2.5 bg-gray-50 border-b border-gray-200">
                            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Visualizar Empreendimento</p>
                        </div>
                        <div className="px-6 py-4 flex items-center justify-between border-b border-gray-200 border-l-[3px] border-l-green-700">
                            <div className="flex items-center gap-3">
                                <div className="w-9 h-9 bg-white border border-gray-200 rounded-lg flex items-center justify-center shrink-0">
                                    <Building2 className="w-5 h-5 text-green-700" />
                                </div>
                                <div>
                                    <p className="text-base font-bold text-gray-800">{item.name}</p>
                                    <p className="text-xs text-gray-400">{item.nrEmpreendimento ?? 'Sem número'}</p>
                                </div>
                            </div>
                            <span className={`px-3 py-1 rounded-full text-xs font-medium ${situacaoColor(item.situacaoCadastro)}`}>{item.situacaoCadastro}</span>
                        </div>
                        <div className="flex border-b border-gray-200">
                            {tabs.map(t => (
                                <button
                                    key={t.key}
                                    type="button"
                                    onClick={() => setTab(t.key)}
                                    className={`px-6 py-3 text-sm font-medium transition-colors ${tab === t.key ? 'text-green-700 border-b-2 border-green-700' : 'text-gray-500 hover:text-gray-700'}`}
                                >
                                    {t.label}
                                </button>
                            ))}
                        </div>
                    </div>

                    {tab === 'info' && (
                        <>
                            <CollapsibleSection title="Imóvel" badge={item.properties.length}>
                                {item.properties.length === 0 ? (
                                    <p className="text-sm text-gray-400">Nenhum imóvel vinculado.</p>
                                ) : (
                                    <div className="overflow-x-auto">
                                        <table className="w-full text-sm">
                                            <thead>
                                                <tr className="border-b border-gray-100">
                                                    <th className="text-left text-xs font-medium text-gray-500 uppercase pb-2 pr-4">Imóvel</th>
                                                    <th className="text-left text-xs font-medium text-gray-500 uppercase pb-2 pr-4">Tipo</th>
                                                    <th className="text-left text-xs font-medium text-gray-500 uppercase pb-2">Documento do Proprietário</th>
                                                </tr>
                                            </thead>
                                            <tbody className="divide-y divide-gray-50">
                                                {item.properties.map((p) => (
                                                    <tr key={p.id}>
                                                        <td className="py-2 pr-4 text-gray-700">{p.propertyName}</td>
                                                        <td className="py-2 pr-4 text-gray-700">{p.propertyType ?? '-'}</td>
                                                        <td className="py-2 text-gray-700">{p.ownerDocument ?? '-'}</td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                )}
                            </CollapsibleSection>

                            <CollapsibleSection title="Dados Gerais">
                                <div className="space-y-5">
                                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                                        <Field label="Número" value={item.nrEmpreendimento} />
                                        <Field label="Nome" value={item.name} />
                                        <Field label="Situação" value={item.situacaoEmpreendimentoName} />
                                        <Field label="Situação Cadastro" value={item.situacaoCadastro} />
                                        <Field label="Nº de Empregados" value={item.nrEmpregados} />
                                        <Field label="Horário Início" value={item.horarioInicio} />
                                        <Field label="Horário Fim" value={item.horarioFim} />
                                        <Field label="Prazo de Implantação (meses)" value={item.prazoImplantacaoMeses} />
                                        <Field label="Área Construída (m²)" value={item.areaConstruidaM2} />
                                    </div>
                                    {item.participants.length > 0 && (
                                        <div className="border border-gray-100 rounded-lg overflow-hidden">
                                            <div className="px-4 py-2 bg-gray-50 border-b border-gray-100">
                                                <p className="text-xs font-semibold text-gray-600 uppercase tracking-wide">Partícipes ({item.participants.length})</p>
                                            </div>
                                            <div className="px-4 py-3 overflow-x-auto">
                                                <table className="w-full text-sm">
                                                    <thead>
                                                        <tr className="border-b border-gray-100">
                                                            <th className="text-left text-xs font-medium text-gray-500 uppercase pb-2 pr-4">Pessoa</th>
                                                            <th className="text-left text-xs font-medium text-gray-500 uppercase pb-2">Papel</th>
                                                        </tr>
                                                    </thead>
                                                    <tbody className="divide-y divide-gray-50">
                                                        {item.participants.map((p) => (
                                                            <tr key={p.id}>
                                                                <td className="py-2 pr-4 text-gray-700">{p.personName}</td>
                                                                <td className="py-2 text-gray-700">{p.roleName}</td>
                                                            </tr>
                                                        ))}
                                                    </tbody>
                                                </table>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </CollapsibleSection>

                            <CollapsibleSection title="Atividades" badge={item.activities.length}>
                                {item.activities.length === 0 ? (
                                    <p className="text-sm text-gray-400">Nenhuma atividade vinculada.</p>
                                ) : (
                                    <div className="space-y-3">
                                        {item.activities.map((a) => (
                                            <div key={a.id} className="border border-gray-200 rounded-lg overflow-hidden">
                                                <div className="flex items-center justify-between px-4 py-2 bg-gray-50 border-b border-gray-100">
                                                    <div className="flex items-center gap-2">
                                                        {a.isPrimary && <span className="px-2 py-0.5 text-xs font-semibold bg-green-100 text-green-700 rounded-full">Primária</span>}
                                                        <span className="text-sm font-medium text-gray-800">{a.activityName}</span>
                                                        {a.code && <span className="text-xs text-gray-400">({a.code})</span>}
                                                    </div>
                                                    {(a.shapefilePath || a.mapaUrl) && (
                                                        <div className="flex items-center gap-2">
                                                            {a.shapefilePath && <div className="flex items-center gap-1 text-xs text-green-600"><FileText className="w-3.5 h-3.5" />Shapefile</div>}
                                                            {a.mapaUrl && (
                                                                <button type="button" onClick={() => window.open(a.mapaUrl!, '_blank')} className="flex items-center gap-1 px-2 py-1 text-xs bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors"><MapIcon className="w-3 h-3" />Ver Mapa</button>
                                                            )}
                                                        </div>
                                                    )}
                                                </div>
                                                <div className="px-4 py-3 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
                                                    <Field label="Pot. Poluidor" value={a.pollutionPotential} />
                                                    <Field label="Unidade" value={a.measurementUnit} />
                                                    <Field label="Quantidade" value={a.quantity} />
                                                    <Field label="Área Ocupada (ha)" value={a.occupiedArea} />
                                                    <Field label="Sist. Referência" value={a.referenceSystemName} />
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </CollapsibleSection>

                            <CollapsibleSection title="Consultas Geo">
                                <div className="space-y-5">
                                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                                        <Field label="Sistema de Referência" value={item.projecaoName} />
                                        <Field label="Área Total (ha)" value={item.areaTotalHa !== null && item.areaTotalHa !== undefined ? Number(item.areaTotalHa).toFixed(4) : null} />
                                    </div>
                                    <div className="flex flex-wrap items-center gap-3">
                                        {item.shapefilePath
                                            ? <div className="flex items-center gap-2 px-3 py-2 border border-green-200 bg-green-50 rounded-lg"><FileText className="w-4 h-4 text-green-600 shrink-0" /><span className="text-sm text-gray-700">Shapefile carregado</span></div>
                                            : <span className="text-sm text-gray-400">Shapefile não enviado</span>}
                                        {item.mapaUrl && (
                                            <button type="button" onClick={() => window.open(item.mapaUrl!, '_blank')} className="flex items-center gap-1.5 px-3 py-2 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"><MapIcon className="w-4 h-4" />Ver Mapa</button>
                                        )}
                                    </div>
                                    {item.regularizationDocuments.length > 0 && (
                                        <div className="border border-gray-100 rounded-lg overflow-hidden">
                                            <div className="px-4 py-2 bg-gray-50 border-b border-gray-100">
                                                <p className="text-xs font-semibold text-gray-600 uppercase tracking-wide">Documentos de Regularização ({item.regularizationDocuments.length})</p>
                                            </div>
                                            <div className="px-4 py-3 space-y-2">
                                                {item.regularizationDocuments.map((d) => (
                                                    <div key={d.id} className="flex items-center gap-2 border border-gray-100 rounded-lg px-3 py-2">
                                                        <FileText className="w-4 h-4 text-gray-400 shrink-0" />
                                                        <span className="text-sm text-gray-700">{d.layerName || d.originalFileName || '-'}</span>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    )}
                                    {item.regularizationDocuments.length === 0 && (
                                        <p className="text-sm text-gray-400">Nenhum documento de regularização anexado.</p>
                                    )}
                                </div>
                            </CollapsibleSection>

                            <CollapsibleSection title="Caracterização">
                                <CaracterizacaoSection car={item.caracterizacao} />
                            </CollapsibleSection>
                        </>
                    )}

                    {tab === 'history' && (
                        <div className="bg-white border border-gray-200 rounded-xl shadow-sm px-6 py-5">
                            <p className="text-sm font-semibold text-gray-700 mb-4">Histórico de Alterações</p>
                            <HistoryTab enterpriseId={item.id} />
                        </div>
                    )}

                    {tab === 'blockchain' && (
                        <div className="bg-white border border-gray-200 rounded-xl shadow-sm px-6 py-5">
                            <p className="text-sm font-semibold text-gray-700 mb-4">Registros Blockchain</p>
                            <BlockchainTab records={item.blockchainRecords} />
                        </div>
                    )}
                </div>
            ) : null}
        </div>
    )
}
