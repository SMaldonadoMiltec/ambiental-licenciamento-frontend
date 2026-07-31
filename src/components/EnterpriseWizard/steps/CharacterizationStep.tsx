import { useState, useEffect, useMemo } from 'react'
import { ArrowLeft, CheckCircle, Loader2, AlertCircle } from 'lucide-react'
import { useEmpreendimentoStore } from '@stores/empreendimento.store'
import { characterizationOptionsService } from '@services/characterizationOptions.service'
import { enterpriseService } from '@services/enterprise.service'
import type { CharacterizationOptions } from '@services/characterizationOptions.service'
import type { EnterpriseActivityDto } from '@interfaces/pages/enterprise.interface'
import DynamicCharacterizationSection from '@components/Caracterizacao/DynamicCharacterizationSection'
import { defaultCombustiveis, type CombustiveisData } from '@components/Caracterizacao/CombustiveisForm'
import { defaultResiduos, type ResiduosData } from '@components/Caracterizacao/ResiduosForm'

function normalizarNome(nome: string): string {
  return nome.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').trim()
}

interface CharacterizationStepProps {
  onBack: () => void
  onSuccess: () => void
}

export function CharacterizationStep({ onBack, onSuccess }: CharacterizationStepProps) {
  const { enterpriseId } = useEmpreendimentoStore()
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [opcoes, setOpcoes] = useState<CharacterizationOptions | null>(null)
  const [atividades, setAtividades] = useState<EnterpriseActivityDto[]>([])

  const [respostas, setRespostas] = useState<Record<number, string>>({})
  const [combustiveis, setCombustiveis] = useState<CombustiveisData>(defaultCombustiveis())
  const [residuos, setResiduos] = useState<ResiduosData>(defaultResiduos())

  const secoesVisiveis = useMemo(() => {
    if (!opcoes?.quadrosPorGrupo?.length) return null

    const gruposAtivos = new Set(
      atividades.map((a) => a.activityGroupId).filter((id): id is number => id !== null && id !== undefined)
    )
    if (gruposAtivos.size === 0) return null

    const nomesNecessarios = new Set<string>()
    for (const grupo of opcoes.quadrosPorGrupo) {
      if (gruposAtivos.has(grupo.grupoAtividadeId)) {
        grupo.quadros.forEach((q) => nomesNecessarios.add(normalizarNome(q.nome)))
      }
    }

    return nomesNecessarios.size === 0 ? null : nomesNecessarios
  }, [atividades, opcoes])

  const mostrarSecao = (nomeSecao: string) => {
    if (!secoesVisiveis) return true
    return secoesVisiveis.has(normalizarNome(nomeSecao))
  }

  useEffect(() => {
    loadData()
  }, [enterpriseId]) // eslint-disable-line react-hooks/exhaustive-deps

  const loadData = async () => {
    try {
      setLoading(true)
      setError(null)
      const [opcoesData, enterpriseData] = await Promise.all([
        characterizationOptionsService.getAll(),
        enterpriseId ? enterpriseService.getById(enterpriseId) : Promise.resolve(null),
      ])
      setOpcoes(opcoesData)

      if (enterpriseData) {
        setAtividades(enterpriseData.activities)
        const c = enterpriseData.caracterizacao
        if (c) {
          const r: Record<number, string> = {}
          for (const [k, v] of Object.entries(c.respostas ?? {})) {
            if (v !== null && v !== undefined) r[Number(k)] = v
          }
          setRespostas(r)

          setCombustiveis(
            (c.combustiveis ?? []).map((cb) => ({
              combustivelId: cb.combustivelId,
              equipamentoConsumidor: cb.equipamentoConsumidor,
              quantidade: cb.quantidade,
              unidadeMedidaId: cb.unidadeMedidaId,
              tipoFonteId: cb.tipoFonteId,
            }))
          )

          const res = c.residuos ?? []
          setResiduos({
            rssItems: res
              .filter((r) => (r.tipoCategoriaSaudeResiduoId ?? 0) > 0)
              .map((r) => ({
                quantidade: r.quantidade,
                destinoCategoriaResiduoId: r.destinoCategoriaResiduoId ?? 0,
                tipoCategoriaSaudeResiduoId: r.tipoCategoriaSaudeResiduoId ?? 0,
                nmComponentes: r.nmComponentes ?? '',
                origemResiduoId: r.origemResiduoId ?? 0,
                destinoFinalResiduoId: r.destinoFinalResiduoId ?? 0,
                tratamentoResiduoId: r.tratamentoResiduoId ?? 0,
                tipoCategoriaInfoResiduoId: r.tipoCategoriaInfoResiduoId ?? 0,
                quantidadeDiaria: r.quantidadeDiaria ?? 0,
              })),
            infoItems: res
              .filter((r) => (r.tipoCategoriaSaudeResiduoId ?? 0) === 0)
              .map((r) => ({
                quantidade: r.quantidade,
                destinoCategoriaResiduoId: r.destinoCategoriaResiduoId ?? 0,
                tipoCategoriaSaudeResiduoId: r.tipoCategoriaSaudeResiduoId ?? 0,
                nmComponentes: r.nmComponentes ?? '',
                origemResiduoId: r.origemResiduoId ?? 0,
                destinoFinalResiduoId: r.destinoFinalResiduoId ?? 0,
                tratamentoResiduoId: r.tratamentoResiduoId ?? 0,
                tipoCategoriaInfoResiduoId: r.tipoCategoriaInfoResiduoId ?? 0,
                quantidadeDiaria: r.quantidadeDiaria ?? 0,
              })),
          })
        }
      }
    } catch {
      setError('Erro ao carregar opções de caracterização.')
    } finally {
      setLoading(false)
    }
  }

  const handleFinalize = async () => {
    if (!enterpriseId) {
      setError('ID do empreendimento não encontrado.')
      return
    }

    const errors: string[] = []

    if (opcoes) {
      for (const secao of opcoes.secoes) {
        if (!mostrarSecao(secao.nome)) continue
        for (const q of secao.questoes) {
          if (!q.obrigatorio) continue
          if (q.tipo === 'table_combustivel' || q.tipo === 'table_residuo') continue
          const parentOk = !q.paiId || String(respostas[q.paiId] ?? '') === String(q.valorPai ?? '')
          if (!parentOk) continue
          const val = respostas[q.id]
          if (!val || val.trim() === '') {
            errors.push(`${secao.nome}: "${q.label}" é obrigatório`)
          }
        }
      }
    }

    if (errors.length > 0) {
      setError(errors.join('\n'))
      window.scrollTo({ top: 0, behavior: 'smooth' })
      return
    }

    try {
      setSaving(true)
      setError(null)

      const payload = {
        step: 5,
        step5: {
          caracterizacao: {
            respostas,
            combustiveis,
            residuos: [...residuos.rssItems, ...residuos.infoItems],
          },
        },
        finalize: true,
      }

      await enterpriseService.saveStep(enterpriseId, payload)
      onSuccess()
    } catch {
      setError('Erro ao salvar caracterização.')
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center p-12">
        <Loader2 className="w-8 h-8 text-green-600 animate-spin" />
        <span className="ml-3 text-gray-600">Carregando opções...</span>
      </div>
    )
  }

  if (!opcoes) {
    return (
      <div className="p-6">
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-medium text-red-800">Erro ao carregar dados</p>
            <p className="text-sm text-red-700 mt-1">{error || 'Não foi possível carregar as opções de caracterização.'}</p>
            <button onClick={loadData} className="mt-2 text-sm text-red-600 hover:text-red-800 underline">
              Tentar novamente
            </button>
          </div>
        </div>
        <div className="flex justify-end pt-6 mt-6 border-t border-gray-200">
          <button
            type="button"
            onClick={onBack}
            className="px-6 py-2 text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50 flex items-center gap-2 transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            Anterior
          </button>
        </div>
      </div>
    )
  }

  const secoesParaExibir = opcoes.secoes.filter((s) => mostrarSecao(s.nome))

  return (
    <div className="p-6">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-900">Caracterização Ambiental do Empreendimento</h2>
        <p className="text-sm text-gray-500 mt-1">Preencha as informações ambientais do empreendimento conforme as seções aplicáveis.</p>
      </div>

      {error && (
        <div className="mb-6 bg-red-50 border border-red-200 rounded-lg p-4 flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
          <div className="flex-1">
            <p className="text-sm font-medium text-red-800">Erros de validação</p>
            <div className="text-sm text-red-700 mt-1 whitespace-pre-line">{error}</div>
          </div>
          <button onClick={() => setError(null)} className="text-red-400 hover:text-red-600">×</button>
        </div>
      )}

      <div className="space-y-8">
        {secoesParaExibir.map((secao) => (
          <section key={secao.id} className="bg-white border border-gray-200 rounded-lg p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4 border-b border-gray-200 pb-2">
              {secao.nome}
            </h3>
            <DynamicCharacterizationSection
              questoes={secao.questoes}
              respostas={respostas}
              onChange={setRespostas}
              disabled={saving}
              combustiveis={combustiveis}
              onCombustiveisChange={setCombustiveis}
              residuos={residuos}
              onResiduosChange={setResiduos}
              opcoes={opcoes}
            />
          </section>
        ))}
      </div>

      <div className="flex justify-end gap-3 pt-6 mt-8 border-t border-gray-200">
        <button
          type="button"
          onClick={onBack}
          disabled={saving}
          className="px-6 py-2 text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50 flex items-center gap-2 transition-colors disabled:opacity-50 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          Anterior
        </button>
        <button
          type="button"
          onClick={handleFinalize}
          disabled={saving}
          className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center gap-2 transition-colors disabled:opacity-50"
        >
          {saving ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              Salvando...
            </>
          ) : (
            <>
              <CheckCircle className="w-4 h-4" />
              Finalizar
            </>
          )}
        </button>
      </div>
    </div>
  )
}
