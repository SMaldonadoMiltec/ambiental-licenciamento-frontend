const COLOR_MAP: Record<string, string> = {
  'Incompleto':         'bg-orange-100 text-orange-800 border-orange-300',
  'Aguardando Análise': 'bg-yellow-100 text-yellow-800 border-yellow-300',
  'Em Análise':         'bg-blue-100   text-blue-800   border-blue-300',
  'Pendente':           'bg-amber-100  text-amber-800  border-amber-300',
  'Em Retificação':     'bg-violet-100 text-violet-800 border-violet-300',
  'Retificado':         'bg-teal-100   text-teal-800   border-teal-300',
  'Concluído':          'bg-green-100  text-green-800  border-green-300',
  'Arquivado':          'bg-gray-100   text-gray-500   border-gray-300',
}

const DEFAULT_CLASS = 'bg-gray-100 text-gray-500 border-gray-300'

interface Props {
  situacaoNome: string | null | undefined
  className?: string
}

export function SituacaoBadge({ situacaoNome, className }: Props) {
  const cls = (situacaoNome && COLOR_MAP[situacaoNome]) ?? DEFAULT_CLASS
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 text-xs font-medium rounded-full border ${cls} ${className ?? ''}`}
    >
      {situacaoNome ?? '—'}
    </span>
  )
}
