import { useState } from 'react'
import { Globe, Lock, Loader2, ArrowUpDown } from 'lucide-react'
import { formatDateTime } from '@utils/format'
import type { TramitacaoHistorico } from '@services/tramitar.service'

interface Props {
  tramitacoes: TramitacaoHistorico[]
  loading: boolean
}

export function TramitacaoHistoricoList({ tramitacoes, loading }: Props) {
  const [ordem, setOrdem] = useState<'asc' | 'desc'>('desc')

  if (loading) {
    return (
      <div className="flex items-center gap-2 text-sm text-gray-400">
        <Loader2 className="w-4 h-4 animate-spin" /> Carregando...
      </div>
    )
  }

  if (tramitacoes.length === 0) {
    return <p className="text-sm text-gray-400">Nenhuma tramitação registrada.</p>
  }

  const lista = ordem === 'desc' ? [...tramitacoes].reverse() : tramitacoes

  return (
    <div>
      <div className="flex justify-end mb-3">
        <button
          type="button"
          onClick={() => setOrdem((o) => (o === 'desc' ? 'asc' : 'desc'))}
          className="inline-flex items-center gap-1.5 text-xs text-gray-500 hover:text-gray-700 px-2.5 py-1.5 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
        >
          <ArrowUpDown className="w-3 h-3" />
          {ordem === 'desc' ? 'Mais recente primeiro' : 'Mais antigo primeiro'}
        </button>
      </div>

      <div className="space-y-4">
        {lista.map((t, i) => {
          const isActive = t.dataSaida === null

          return (
            <div key={t.id} className="relative pl-10">
              {/* Pulse ring do item ativo */}
              {isActive && (
                <div className="absolute left-2.5 top-3 w-3 h-3 rounded-full bg-purple-400 animate-ping opacity-40" />
              )}

              {/* Círculo indicador */}
              <div className={`absolute left-2.5 top-3 w-3 h-3 rounded-full border-2 transition-colors ${
                isActive
                  ? 'border-purple-500 bg-purple-500'
                  : 'border-gray-300 bg-white'
              }`} />

              {/* Linha conectora para o próximo item — left-[15.5px] centraliza o 1px na metade do círculo (centro em 16px) */}
              {i < lista.length - 1 && (
                <div className={`absolute left-[15.5px] top-6 w-px -bottom-4 ${
                  isActive ? 'bg-gray-200' : 'bg-purple-200'
                }`} />
              )}

              {/* Card */}
              <div className={`border rounded-lg overflow-hidden ${
                isActive ? 'border-purple-200' : 'border-gray-200'
              }`}>
                <div className={`px-4 py-2.5 border-b flex items-center gap-2 ${
                  isActive ? 'bg-purple-50 border-purple-100' : 'bg-gray-50 border-gray-100'
                }`}>
                  <span className="text-xs font-semibold text-gray-400">#{i + 1}</span>
                  {isActive && (
                    <span className="inline-flex items-center text-xs text-purple-700 bg-purple-100 px-2 py-0.5 rounded-full font-medium">
                      Em andamento
                    </span>
                  )}
                  <div className="ml-auto flex items-center gap-2">
                    {t.publico ? (
                      <span className="inline-flex items-center gap-1 text-xs text-green-700 bg-green-50 px-2 py-0.5 rounded-full">
                        <Globe className="w-3 h-3" /> Público
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-xs text-gray-500 bg-gray-100 px-2 py-0.5 rounded-full">
                        <Lock className="w-3 h-3" /> Interno
                      </span>
                    )}
                    <span className="text-xs text-gray-400">{formatDateTime(t.dataEntrada)}</span>
                  </div>
                </div>

                <div className="px-4 py-3 flex items-start gap-3 text-sm">
                  <div className="flex-1 space-y-1">
                    <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-2">Origem</p>
                    <p className="text-gray-700">{t.etapaOrigemNome ?? '—'}</p>
                    <p className="text-gray-500 text-xs">{t.setorOrigemNome ?? '—'}</p>
                    {t.responsavelOrigemNome && <p className="text-gray-500 text-xs">{t.responsavelOrigemNome}</p>}
                  </div>
                  <div className="shrink-0 self-center text-gray-300 text-lg select-none">→</div>
                  <div className="flex-1 space-y-1">
                    <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-2">Destino</p>
                    <p className="text-purple-700 font-medium">{t.etapaDestinoNome ?? '—'}</p>
                    <p className="text-gray-500 text-xs">{t.setorDestinoNome ?? '—'}</p>
                    {t.responsavelDestinoNome
                      ? <p className="text-gray-500 text-xs">{t.responsavelDestinoNome}</p>
                      : <p className="text-gray-400 text-xs italic">Pauta Geral</p>
                    }
                  </div>
                </div>

                {t.comentario && (
                  <div className="mx-4 mb-4 bg-gray-50 rounded-lg px-3 py-2.5">
                    <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-widest mb-1">Parecer</p>
                    <p className="text-sm text-gray-700 whitespace-pre-wrap leading-relaxed">{t.comentario}</p>
                  </div>
                )}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
