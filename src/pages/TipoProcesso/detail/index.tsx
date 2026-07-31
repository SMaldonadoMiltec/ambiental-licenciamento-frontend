import { useNavigate } from 'react-router-dom'
import { ArrowLeft, FileText } from 'lucide-react'
import { tipoProcessoService } from '@services/tipoProcesso.service'
import { useDetailItem } from '@hooks/useDetailItem'
import { ROUTES } from '@constants/routes'
import { stripHtml } from '@utils/format'
import type { TipoProcessoDetail } from '@services/tipoProcesso.service'

export default function TipoProcessoDetail() {
  const navigate = useNavigate()
  const { item, loading } = useDetailItem<TipoProcessoDetail>(
    tipoProcessoService.getById,
    ROUTES.ADMINISTRACAO.TIPO_PROCESSO.LIST,
  )

  const field = (label: string, value: string | number | null | undefined) =>
    value !== null && value !== undefined && value !== '' ? (
      <div>
        <p className="text-xs font-medium text-gray-400 uppercase tracking-wide mb-1">{label}</p>
        <p className="text-sm text-gray-800">{value}</p>
      </div>
    ) : null

  return (
    <div className="content-area p-3 sm:p-4 lg:p-6 space-y-4">
      <button
        onClick={() => navigate(ROUTES.ADMINISTRACAO.TIPO_PROCESSO.LIST)}
        className="flex items-center gap-1.5 text-sm text-gray-600 hover:text-gray-900 transition-colors cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" />
        Voltar
      </button>

      {loading ? (
        <div className="flex items-center justify-center py-20">
          <span className="w-6 h-6 border-2 border-green-500 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : item ? (
        <div className="space-y-4">
          {/* Cabeçalho */}
          <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden">
            <div className="bg-gray-50 border-b border-gray-200 border-l-[3px] border-l-green-700 rounded-tl-xl px-6 py-4 flex items-center gap-3">
              <div className="w-9 h-9 bg-white border border-gray-200 rounded-lg flex items-center justify-center shrink-0">
                <FileText className="w-5 h-5 text-green-700" />
              </div>
              <div>
                <p className="text-base font-bold text-gray-800">Visualizar Tipo de Processo</p>
                <p className="text-xs text-gray-400">{item.acronym} — {item.name}</p>
              </div>
            </div>

            {/* Dados Gerais */}
            <div className="px-6 py-6">
              <p className="text-sm font-semibold text-gray-700 mb-4">Dados Gerais</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {field('Categoria do Processo', item.category)}
                {field('Sigla', item.acronym)}
                {field('Nome', item.name)}
                {field('Descrição', item.description)}
                {field('Validade da licença emitida', item.validityPeriod !== null && item.validityPeriod !== undefined ? `${item.validityPeriod} ${item.timeUnit ?? ''}` : null)}
                {field('Prazo Cumprimento Final (dias)', item.complianceDeadlineDays)}
                {field('Prazo Confirmação Email (dias)', item.emailConfirmationDeadlineDays)}
                {field('Limite de Ofícios Pendentes', item.pendingOfficesLimit)}
                {field('Fluxo', item.workflowName)}
              </div>
            </div>
          </div>

          {/* Dependências */}
          <div className="bg-white border border-gray-200 rounded-xl shadow-sm px-6 py-5">
            <p className="text-sm font-semibold text-gray-700 mb-3">Dependências</p>
            {item.dependencies.length === 0 ? (
              <p className="text-sm text-gray-400">Nenhuma dependência configurada.</p>
            ) : (
              <ul className="space-y-1">
                {item.dependencies.map((d) => (
                  <li key={d.id} className="text-sm text-gray-700">{d.display}</li>
                ))}
              </ul>
            )}
          </div>

          {/* Documentação Necessária */}
          <div className="bg-white border border-gray-200 rounded-xl shadow-sm px-6 py-5">
            <p className="text-sm font-semibold text-gray-700 mb-3">Documentação Necessária</p>
            {item.documents.length === 0 ? (
              <p className="text-sm text-gray-400">Nenhum documento vinculado.</p>
            ) : (
              <div className="border border-gray-200 rounded-lg divide-y divide-gray-100">
                {item.documents.map((d, i) => (
                  <div key={d.id} className={`flex items-center justify-between px-4 py-2.5 gap-4 ${i % 2 === 1 ? 'bg-gray-50' : ''}`}>
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="text-sm text-gray-700">{d.name}</span>
                      {d.isStudy && (
                        <span className="shrink-0 px-1.5 py-0.5 text-xs font-medium bg-blue-900 text-white rounded">Estudo</span>
                      )}
                    </div>
                    {d.required && (
                      <span className="shrink-0 px-2 py-0.5 text-xs font-medium bg-red-50 text-red-700 border border-red-200 rounded">Obrigatório</span>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Determinantes */}
          <div className="bg-white border border-gray-200 rounded-xl shadow-sm px-6 py-5">
            <p className="text-sm font-semibold text-gray-700 mb-3">Determinantes</p>
            {item.determinants.length === 0 ? (
              <p className="text-sm text-gray-400">Nenhum determinante vinculado.</p>
            ) : (
              <div className="border border-gray-200 rounded-lg divide-y divide-gray-100">
                {item.determinants.map((d, i) => (
                  <div key={d.id} className={`px-4 py-2.5 ${i % 2 === 1 ? 'bg-gray-50' : ''}`}>
                    <span className="text-sm text-gray-700">{stripHtml(d.title)}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      ) : null}
    </div>
  )
}
