import { useNavigate } from 'react-router-dom'
import { ArrowLeft, FileText } from 'lucide-react'
import { determinanteService } from '@services/determinante.service'
import { useDetailItem } from '@hooks/useDetailItem'
import { ROUTES } from '@constants/routes'
import { formatDateTime } from '@utils/format'
import type { DeterminanteResponse } from '@interfaces/pages/determinante.interface'

export default function DeterminanteDetail() {
  const navigate = useNavigate()
  const { item, loading } = useDetailItem<DeterminanteResponse>(
    determinanteService.getById,
    ROUTES.ADMINISTRACAO.DETERMINANTES.LIST,
  )

  return (
    <div className="content-area p-3 sm:p-4 lg:p-6 space-y-4">
      <button
        onClick={() => navigate(ROUTES.ADMINISTRACAO.DETERMINANTES.LIST)}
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
          <div className="bg-gray-50 border-b border-gray-200 border-l-[3px] border-l-green-700 rounded-tl-xl px-6 py-4 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 bg-white border border-gray-200 rounded-lg flex items-center justify-center shrink-0">
                <FileText className="w-5 h-5 text-green-700" />
              </div>
              <div>
                <p className="text-base font-bold text-gray-800">Determinante #{item.id}</p>
                <p className="text-xs text-gray-400">Visualização do registro</p>
              </div>
            </div>
            <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${!item.isBlocked ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
              }`}>
              {!item.isBlocked ? 'Ativo' : 'Bloqueado'}
            </span>
          </div>

          {/* Corpo */}
          <div className="px-6 py-6 space-y-5">
            <div>
              <p className="text-xs font-medium text-gray-400 uppercase tracking-wide mb-2">Descrição</p>
              <div
                className="text-gray-800 prose max-w-none"
                dangerouslySetInnerHTML={{ __html: item.description }}
              />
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
