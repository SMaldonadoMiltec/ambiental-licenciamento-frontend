import { Tabs } from '@components/Tabs'
import { Field, EmptyState, MapViewButton, ShapeFileButton, CarShapeBtn, type EtapaContentProps } from './types'

export default function ImovelContent({ review }: EtapaContentProps) {
  const { properties } = review

  if (properties.length === 0)
    return (
      <div className="bg-white border border-gray-200 rounded-xl shadow-sm p-6">
        <EmptyState message="Nenhum imóvel vinculado ao processo." />
      </div>
    )

  const tabs = properties.map((p) => ({
    key: String(p.propertyId),
    label: p.name ?? `Imóvel ${p.propertyId}`,
  }))

  return (
    <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden">
      <Tabs tabs={tabs}>
        {(active) => {
          const p = properties.find((p) => String(p.propertyId) === active)
          if (!p) return null
          const isRural = p.propertyType === 'Rural'

          return (
            <div className="px-6 pb-6">
              <div className="mb-4 flex items-center gap-2 flex-wrap">
                {p.propertyType && (
                  <span className="text-xs px-2 py-0.5 bg-green-100 text-green-700 rounded-full font-medium">
                    {p.propertyType}
                  </span>
                )}
                <div className="ml-auto flex items-center gap-2">
                  {isRural && (
                    <CarShapeBtn propertyId={p.propertyId} carCode={p.carCode ?? ''} situacao={p.situacao} />
                  )}
                  {!isRural && p.shapefilePath && (
                    <ShapeFileButton
                      apiPath={`/file/${p.shapefilePath}`}
                      filename={`shape_imovel_${p.propertyId}.zip`}
                    />
                  )}
                  {p.mapaUrl && <MapViewButton url={p.mapaUrl} />}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                <Field label="Município" value={p.municipality} />
                <Field label="UF" value={p.uf} />
                <Field label="Área Total (ha)" value={p.totalArea !== null ? p.totalArea?.toLocaleString('pt-BR') : null} />
                <Field label="Endereço" value={p.address} />
                {isRural ? (
                  <>
                    <Field label="Código CAR" value={p.carCode} />
                    <Field label="Situação CAR" value={p.situacao} />
                    <Field label="NIRF" value={p.nirf} />
                    <Field label="Nome do Proprietário" value={p.ownerName} />
                    <Field label="Doc. do Proprietário" value={p.ownerDocument} />
                  </>
                ) : (
                  <>
                    <Field label="Nome do Proprietário" value={p.ownerName} />
                    <Field label="Doc. do Proprietário" value={p.ownerDocument} />
                  </>
                )}
              </div>

              {isRural && p.areas && p.areas.length > 0 && (
                <div className="mt-5 border border-gray-100 rounded-lg overflow-hidden">
                  <div className="px-4 py-2 bg-gray-50 border-b border-gray-100">
                    <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Tabela de Áreas</p>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-xs">
                      <thead>
                        <tr className="bg-gray-50 border-b border-gray-100">
                          <th className="text-left px-4 py-2 font-semibold text-gray-500">Grupo</th>
                          <th className="text-left px-4 py-2 font-semibold text-gray-500">Classe</th>
                          <th className="text-right px-4 py-2 font-semibold text-gray-500">Área (ha)</th>
                        </tr>
                      </thead>
                      <tbody>
                        {p.areas.map((a, i) => (
                          <tr key={i} className="border-b border-gray-50 last:border-0">
                            <td className="px-4 py-2 text-gray-600">{a.groupName}</td>
                            <td className="px-4 py-2 text-gray-800">{a.className}</td>
                            <td className="px-4 py-2 text-right font-mono text-gray-800">
                              {a.area.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 4 })}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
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
