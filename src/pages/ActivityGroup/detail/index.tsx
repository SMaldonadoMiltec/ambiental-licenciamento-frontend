import { useNavigate } from 'react-router-dom'
import { ArrowLeft, Layers } from 'lucide-react'
import { activityGroupService } from '@services/activityGroup.service'
import { useDetailItem } from '@hooks/useDetailItem'
import { ROUTES } from '@constants/routes'
import type { ActivityGroupResponse } from '@interfaces/pages/activityGroup.interface'

export default function ActivityGroupDetail() {
  const navigate = useNavigate()
  const { item, loading } = useDetailItem<ActivityGroupResponse>(
    activityGroupService.getById,
    ROUTES.ADMINISTRACAO.GRUPO_ATIVIDADES.LIST,
  )

  return (
    <div className="content-area p-3 sm:p-4 lg:p-6 space-y-4">
      <button
        onClick={() => navigate(ROUTES.ADMINISTRACAO.GRUPO_ATIVIDADES.LIST)}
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
          <div className="bg-gray-50 border-b border-gray-200 border-l-[3px] border-l-green-700 rounded-tl-xl px-6 py-4 flex items-center gap-3">
            <div className="w-9 h-9 bg-white border border-gray-200 rounded-lg flex items-center justify-center shrink-0">
              <Layers className="w-5 h-5 text-green-700" />
            </div>
            <div>
              <p className="text-base font-bold text-gray-800">Visualizar Grupo de Atividade</p>
              <p className="text-xs text-gray-400">Visualização do registro</p>
            </div>
          </div>

          <div className="px-6 py-6 space-y-5">
            <div>
              <p className="text-xs font-medium text-gray-400 uppercase tracking-wide mb-1">Nome</p>
              <p className="text-gray-800 font-medium">{item.name}</p>
            </div>

            <div>
              <p className="text-xs font-medium text-gray-400 uppercase tracking-wide mb-1">Descrição</p>
              {item.description
                ? <p className="text-gray-700 whitespace-pre-wrap">{item.description}</p>
                : <p className="text-gray-400 italic text-sm">Não informado</p>
              }
            </div>

            <div>
              <p className="text-xs font-medium text-gray-400 uppercase tracking-wide mb-2">Grupo de Formulário</p>
              {item.formGroups.length === 0 ? (
                <p className="text-gray-400 italic text-sm">Nenhum grupo de formulário vinculado</p>
              ) : (
                <ul className="space-y-1">
                  {item.formGroups.map((fg) => (
                    <li key={fg.id} className="flex items-center gap-2 text-sm text-gray-700">
                      <span className="w-1.5 h-1.5 rounded-full bg-green-500 shrink-0" />
                      {fg.name}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      ) : null}
    </div>
  )
}
