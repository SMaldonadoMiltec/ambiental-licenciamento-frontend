import { HelpCircle } from 'lucide-react'
import type { QuestionStructure, CharacterizationOptions } from '@services/characterizationOptions.service'
import CombustiveisForm, { type CombustiveisData } from '@components/Caracterizacao/CombustiveisForm'
import ResiduosForm, { type ResiduosData } from '@components/Caracterizacao/ResiduosForm'

const inp = 'w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500'

function Tooltip({ text }: { text: string }) {
  return (
    <span className="relative group ml-1 inline-flex align-middle">
      <HelpCircle className="w-4 h-4 text-gray-400 cursor-help" />
      <span className="hidden group-hover:block absolute left-full top-0 ml-2 z-10 w-40 p-2 bg-gray-800 text-white text-xs rounded shadow-lg">{text}</span>
    </span>
  )
}

interface Props {
  questoes: QuestionStructure[]
  respostas: Record<number, string>
  onChange: (next: Record<number, string>) => void
  disabled?: boolean
  combustiveis: CombustiveisData
  onCombustiveisChange: (v: CombustiveisData) => void
  residuos: ResiduosData
  onResiduosChange: (v: ResiduosData) => void
  opcoes: CharacterizationOptions
}

function isVisible(q: QuestionStructure, respostas: Record<number, string>): boolean {
  if (!q.paiId) return true
  return String(respostas[q.paiId] ?? '') === String(q.valorPai ?? '')
}

function clearChildren(parentId: number, questoes: QuestionStructure[], respostas: Record<number, string>): Record<number, string> {
  const next = { ...respostas }
  questoes.forEach((q) => {
    if (q.paiId === parentId) {
      delete next[q.id]
    }
  })
  return next
}

export default function DynamicCharacterizationSection({
  questoes,
  respostas,
  onChange,
  disabled,
  combustiveis,
  onCombustiveisChange,
  residuos,
  onResiduosChange,
  opcoes,
}: Props) {
  const setResposta = (id: number, value: string) => {
    let next = { ...respostas, [id]: value }
    const q = questoes.find((q) => q.id === id)
    if (q?.tipo === 'radio') {
      next = clearChildren(id, questoes, next)
    }
    onChange(next)
  }

  const rendered = new Set<number>()

  return (
    <div className="space-y-4">
      {questoes.map((q) => {
        if (rendered.has(q.id)) return null
        if (!isVisible(q, respostas)) return null

        if (q.tipo === 'table_combustivel') {
          return (
            <div key={q.id}>
              <CombustiveisForm
                value={combustiveis}
                onChange={onCombustiveisChange}
                disabled={disabled}
                opcoes={opcoes}
              />
            </div>
          )
        }

        if (q.tipo === 'table_residuo') {
          return (
            <div key={q.id}>
              <ResiduosForm
                value={residuos}
                onChange={onResiduosChange}
                disabled={disabled}
                opcoes={opcoes}
              />
            </div>
          )
        }

        if (q.tipo === 'checkbox' && q.grupoLabel) {
          const group = questoes.filter(
            (x) => x.tipo === 'checkbox' && x.grupoLabel === q.grupoLabel
          )
          group.forEach((x) => rendered.add(x.id))
          return (
            <div key={q.grupoLabel}>
              <p className="text-sm font-medium text-gray-700 mb-2">{q.grupoLabel}</p>
              <div className="flex flex-wrap gap-4">
                {group.map((cb) => (
                  <label key={cb.id} className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={respostas[cb.id] === 'True'}
                      onChange={(e) => setResposta(cb.id, e.target.checked ? 'True' : 'False')}
                      disabled={disabled}
                      className="w-4 h-4 text-green-600 rounded"
                    />
                    <span className="text-sm">{cb.label}</span>
                  </label>
                ))}
              </div>
            </div>
          )
        }

        rendered.add(q.id)
        const isChild = !!q.paiId

        return (
          <div
            key={q.id}
            className={isChild ? 'ml-6 pl-4 border-l-2 border-green-200' : undefined}
          >
            {q.tipo === 'radio' && (
              <div>
                <p className="text-sm font-medium text-gray-700 mb-2">
                  {q.label}
                  {q.obrigatorio && <span className="text-red-500 ml-1">*</span>}
                </p>
                <div className="flex gap-6">
                  {(['True', 'False'] as const).map((v) => (
                    <label key={v} className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="radio"
                        name={`q_${q.id}`}
                        value={v}
                        checked={respostas[q.id] === v}
                        onChange={() => setResposta(q.id, v)}
                        disabled={disabled}
                        className="w-4 h-4 text-green-600"
                      />
                      <span className="text-sm">{v === 'True' ? 'Sim' : 'Não'}</span>
                    </label>
                  ))}
                </div>
              </div>
            )}

            {q.tipo === 'checkbox' && !q.grupoLabel && (
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={respostas[q.id] === 'True'}
                  onChange={(e) => setResposta(q.id, e.target.checked ? 'True' : 'False')}
                  disabled={disabled}
                  className="w-4 h-4 text-green-600 rounded"
                />
                <span className="text-sm font-medium text-gray-700">
                  {q.label}
                  {q.obrigatorio && <span className="text-red-500 ml-1">*</span>}
                </span>
              </label>
            )}

            {q.tipo === 'number' && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  {q.label}
                  {q.obrigatorio && <span className="text-red-500 ml-1">*</span>}
                  {q.ajuda && <Tooltip text={q.ajuda} />}
                </label>
                <input
                  type="number"
                  step={q.casasDecimais ? Math.pow(10, -q.casasDecimais) : 1}
                  min="0"
                  value={respostas[q.id] ?? ''}
                  onChange={(e) => setResposta(q.id, e.target.value)}
                  disabled={disabled}
                  className={inp}
                />
              </div>
            )}

            {q.tipo === 'text' && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  {q.label}
                  {q.obrigatorio && <span className="text-red-500 ml-1">*</span>}
                </label>
                <input
                  type="text"
                  value={respostas[q.id] ?? ''}
                  onChange={(e) => setResposta(q.id, e.target.value)}
                  disabled={disabled}
                  className={inp}
                />
              </div>
            )}

            {q.tipo === 'textarea' && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  {q.label}
                  {q.obrigatorio && <span className="text-red-500 ml-1">*</span>}
                </label>
                <textarea
                  rows={4}
                  value={respostas[q.id] ?? ''}
                  onChange={(e) => setResposta(q.id, e.target.value)}
                  disabled={disabled}
                  className={inp}
                />
              </div>
            )}
          </div>
        )
      })}
    </div>
  )
}
