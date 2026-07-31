import { Loader2 } from 'lucide-react'
import { useCharacterizationOptions } from '@hooks/useCharacterizationOptions'
import type { EnterpriseCaracterizacaoDto } from '@interfaces/pages/enterprise.interface'
import { Tabs } from '@components/Tabs'
import { Field, EmptyState, type EtapaContentProps } from './types'

function formatResposta(v: string | null | undefined): string {
  if (!v) return '—'
  if (v === 'True') return 'Sim'
  if (v === 'False') return 'Não'
  return v
}

export default function CaracterizacaoContent({ review }: EtapaContentProps) {
  const { opcoes, loading } = useCharacterizationOptions()
  const car: EnterpriseCaracterizacaoDto | null = review.caracterizacao

  if (!car)
    return (
      <div className="bg-white border border-gray-200 rounded-xl shadow-sm p-6">
        <EmptyState />
      </div>
    )

  if (loading)
    return (
      <div className="bg-white border border-gray-200 rounded-xl shadow-sm p-6 flex items-center justify-center">
        <Loader2 className="w-5 h-5 animate-spin text-blue-500" />
      </div>
    )

  const resolve = (list: { id: number; nome: string }[], id?: number | null) =>
    id ? (list.find((o) => o.id === id)?.nome ?? String(id)) : '—'

  const combustiveis = car.combustiveis ?? []
  const residuos = car.residuos ?? []

  const sectionsWithData = (opcoes?.secoes ?? [])
    .slice()
    .sort((a, b) => a.ordem - b.ordem)
    .filter((secao) => {
      const hasRegular = secao.questoes.some(
        (q) =>
          q.tipo !== 'table_combustivel' &&
          q.tipo !== 'table_residuo' &&
          car.respostas?.[q.id] !== null &&
          car.respostas[q.id] !== '',
      )
      const hasCombustivel =
        secao.questoes.some((q) => q.tipo === 'table_combustivel') && combustiveis.length > 0
      const hasResiduo =
        secao.questoes.some((q) => q.tipo === 'table_residuo') && residuos.length > 0
      return hasRegular || hasCombustivel || hasResiduo
    })

  if (sectionsWithData.length === 0)
    return (
      <div className="bg-white border border-gray-200 rounded-xl shadow-sm p-6">
        <EmptyState message="Nenhuma informação de caracterização preenchida." />
      </div>
    )

  const tabs = sectionsWithData.map((s) => ({ key: String(s.id), label: s.nome }))

  return (
    <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden">
      <Tabs tabs={tabs}>
        {(active) => {
          const secao = sectionsWithData.find((s) => String(s.id) === active)
          if (!secao) return null

          const regularQuestoes = secao.questoes
            .filter(
              (q) =>
                q.tipo !== 'table_combustivel' &&
                q.tipo !== 'table_residuo' &&
                car.respostas?.[q.id] !== null &&
                car.respostas[q.id] !== '',
            )
            .sort((a, b) => a.ordem - b.ordem)

          const hasCombustivel = secao.questoes.some((q) => q.tipo === 'table_combustivel')
          const hasResiduo = secao.questoes.some((q) => q.tipo === 'table_residuo')

          return (
            <div className="px-6 pb-6 space-y-5">
              {regularQuestoes.length > 0 && (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {regularQuestoes.map((q) => (
                    <Field key={q.id} label={q.label} value={formatResposta(car.respostas[q.id])} />
                  ))}
                </div>
              )}

              {hasCombustivel && combustiveis.length > 0 && (
                <div>
                  <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">
                    Combustíveis ({combustiveis.length})
                  </p>
                  <div className="space-y-2">
                    {combustiveis.map((c, i) => (
                      <div key={i} className="border border-gray-100 rounded-lg px-4 py-3 grid grid-cols-2 sm:grid-cols-3 gap-3">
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

              {hasResiduo && residuos.length > 0 && (
                <div>
                  <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">
                    Resíduos ({residuos.length})
                  </p>
                  <div className="space-y-2">
                    {residuos.map((r, i) => (
                      <div key={i} className="border border-gray-100 rounded-lg px-4 py-3 grid grid-cols-2 sm:grid-cols-3 gap-3">
                        <Field label="Quantidade" value={r.quantidade} />
                        <Field label="Quantidade Diária" value={r.quantidadeDiaria} />
                        <Field label="Componentes" value={r.nmComponentes} />
                        <Field label="Destino Categoria" value={resolve(opcoes.destinosCategoria, r.destinoCategoriaResiduoId)} />
                        <Field label="Tipo Categoria Saúde" value={resolve(opcoes.tiposCategoriasSaude, r.tipoCategoriaSaudeResiduoId)} />
                        <Field label="Origem" value={resolve(opcoes.origens, r.origemResiduoId)} />
                        <Field label="Destino Final" value={resolve(opcoes.destinosFinais, r.destinoFinalResiduoId)} />
                        <Field label="Tratamento" value={resolve(opcoes.tratamentos, r.tratamentoResiduoId)} />
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )
        }}
      </Tabs>
    </div>
  )
}
