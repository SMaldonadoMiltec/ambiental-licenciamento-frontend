import { Tabs } from '@components/Tabs'
import { formatDate } from '@utils/format'
import { Field, EmptyState, MapViewButton, ShapeFileButton, type EtapaContentProps } from './types'

export default function EmpreendimentoContent({ review }: EtapaContentProps) {
  const { enterpriseSection, activities } = review
  if (!enterpriseSection)
    return (
      <div className="bg-white border border-gray-200 rounded-xl shadow-sm p-6">
        <EmptyState message="Nenhum empreendimento vinculado ao processo." />
      </div>
    )

  const shapes = [
    ...(enterpriseSection.shapefilePath
      ? [{ label: enterpriseSection.name ?? 'Empreendimento', tipo: 'Empreendimento' as const, path: enterpriseSection.shapefilePath, filename: `shape_empreendimento_${enterpriseSection.enterpriseId}.zip` }]
      : []),
    ...activities
      .filter((a) => a.shapefilePath)
      .map((a) => ({ label: a.name, tipo: 'Atividade' as const, path: a.shapefilePath!, filename: `shape_atividade_${a.activityTypeId}.zip` })),
  ]

  const tabs = [
    { key: 'geral', label: 'Dados Gerais' },
    { key: 'atividades', label: 'Atividades', badge: activities.length },
    { key: 'shapes', label: 'Shapes', badge: shapes.length },
  ]

  return (
    <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden">
      <Tabs tabs={tabs}>
        {(active) => (
          <div className="px-6 pb-6">
            {active === 'geral' && (
              <div>
                <div className="mb-4 flex items-center gap-2 flex-wrap">
                  {enterpriseSection.mapaUrl && <MapViewButton url={enterpriseSection.mapaUrl} />}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  <Field label="Nome" value={enterpriseSection.name} />
                  <Field label="Nº do Empreendimento" value={enterpriseSection.nrEmpreendimento} />
                  <Field label="Situação" value={enterpriseSection.situacaoEmpreendimento} />
                  <Field label="Requerente" value={enterpriseSection.requerenteNome} />
                  <Field label="Município" value={enterpriseSection.municipality} />
                  <Field label="Área Total (ha)" value={enterpriseSection.areaTotalHa?.toLocaleString('pt-BR') ?? null} />
                  <Field label="Área Construída (m²)" value={enterpriseSection.areaConstruidaM2?.toLocaleString('pt-BR') ?? null} />
                  <Field label="Sistema de Referência" value={enterpriseSection.projecaoName} />
                  <Field label="Data de Formalização" value={formatDate(review.dataFormalizacao)} />
                  <Field label="Responsável pela Formalização" value={review.responsavelFormacaoNome} />
                </div>
              </div>
            )}

            {active === 'atividades' && (
              activities.length === 0 ? (
                <EmptyState />
              ) : (
                <div className="space-y-3">
                  {activities.map((a) => (
                    <div key={a.activityTypeId} className="border border-gray-100 rounded-lg overflow-hidden">
                      <div className="px-4 py-2.5 bg-gray-50 border-b border-gray-100 flex items-center gap-2 flex-wrap">
                        {a.isPrimary && (
                          <span className="px-2 py-0.5 text-xs font-semibold bg-blue-100 text-blue-700 rounded-full shrink-0">
                            Primária
                          </span>
                        )}
                        <span className="text-sm font-semibold text-gray-800">{a.name}</span>
                        {a.mapaUrl && <div className="ml-auto"><MapViewButton url={a.mapaUrl} /></div>}
                      </div>
                      <div className="px-4 py-3 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
                        <Field label="Código" value={a.code} />
                        <Field label="Porte" value={a.porte} />
                        <Field label="Potencial Poluidor" value={a.potencialPoluidor} />
                        <Field
                          label="Quantidade"
                          value={
                            a.quantity !== null
                              ? `${a.quantity.toLocaleString('pt-BR')}${a.measurementUnit ? ` ${a.measurementUnit}` : ''}`
                              : null
                          }
                        />
                        <Field
                          label="Área Ocupada (ha)"
                          value={a.occupiedArea !== null ? a.occupiedArea.toLocaleString('pt-BR') : null}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )
            )}

            {active === 'shapes' && (
              shapes.length === 0 ? (
                <EmptyState message="Nenhum arquivo geográfico disponível." />
              ) : (
                <div className="space-y-1.5">
                  {shapes.map((s) => (
                    <div key={s.path} className="flex items-center gap-3 px-3 py-2 border border-gray-100 rounded-lg">
                      <span className="text-xs text-gray-400 shrink-0">{s.tipo}</span>
                      <span className="text-sm text-gray-700 flex-1 truncate">{s.label}</span>
                      <ShapeFileButton apiPath={`/file/${s.path}`} filename={s.filename} />
                    </div>
                  ))}
                </div>
              )
            )}
          </div>
        )}
      </Tabs>
    </div>
  )
}
