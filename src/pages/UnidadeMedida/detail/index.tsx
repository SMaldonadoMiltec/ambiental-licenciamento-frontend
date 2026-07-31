import { useNavigate } from 'react-router-dom'
import { ArrowLeft, Ruler } from 'lucide-react'
import { unidadeMedidaService } from '@services/unidadeMedida.service'
import { useDetailItem } from '@hooks/useDetailItem'
import { ROUTES } from '@constants/routes'
import { formatDateTime } from '@utils/format'
import type { MeasurementUnitResponse } from '@interfaces/pages/unidadeMedida.interface'

export default function UnidadeMedidaDetail() {
  const navigate = useNavigate()
  const { item, loading } = useDetailItem<MeasurementUnitResponse>(
    unidadeMedidaService.getById,
    ROUTES.ADMINISTRACAO.UNIDADE_MEDIDA.LIST,
  )

  return (
    <div className="content-area p-3 sm:p-4 lg:p-6 space-y-4">
      <button
        onClick={() => navigate(ROUTES.ADMINISTRACAO.UNIDADE_MEDIDA.LIST)}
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
        <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden">
          {/* Cabeçalho */}
          <div className="bg-gray-50 border-b border-gray-200 border-l-[3px] border-l-green-700 rounded-tl-xl px-6 py-4 flex items-center gap-3">
            <div className="w-9 h-9 bg-white border border-gray-200 rounded-lg flex items-center justify-center shrink-0">
              <Ruler className="w-5 h-5 text-green-700" />
            </div>
            <div>
              <p className="text-base font-bold text-gray-800">{item.name}</p>
              <p className="text-xs text-gray-400">Unidade de Medida</p>
            </div>
          </div>

          {/* Corpo */}
          <div className="px-6 py-6 space-y-5">
            <div>
              <p className="text-xs font-medium text-gray-400 uppercase tracking-wide mb-2">Nome</p>
              <p className="text-gray-800">{item.name}</p>
            </div>
            <div>
              <p className="text-xs font-medium text-gray-400 uppercase tracking-wide mb-2">Tipo de Unidade de Medida</p>
              <p className="text-gray-800">
                {item.tipoSimbolo && item.tipoNome
                  ? `${item.tipoSimbolo} – ${item.tipoNome}`
                  : item.tipoNome ?? '—'}
              </p>
            </div>
          </div>

          {/* Rodapé */}
          <div className="px-6 py-4 bg-gray-50 border-t border-gray-100 flex flex-wrap gap-6">
            <div>
              <p className="text-xs text-gray-400">Criado em</p>
              <p className="text-sm text-gray-500">{formatDateTime(item.createdAt)}</p>
            </div>
            {item.updatedAt && (
              <div>
                <p className="text-xs text-gray-400">Atualizado em</p>
                <p className="text-sm text-gray-500">{formatDateTime(item.updatedAt)}</p>
              </div>
            )}
          </div>
        </div>
      ) : null}
    </div>
  )
}
