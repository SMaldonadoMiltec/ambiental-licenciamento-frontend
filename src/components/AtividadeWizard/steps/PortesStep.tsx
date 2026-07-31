import { toast } from 'react-toastify'
import { Trash2 } from 'lucide-react'
import { useAtividadeStore } from '@stores/atividade.store'
import { StepNav } from '@components/AtividadeWizard/StepNav'
import type { EnterpriseSizeResponse } from '@interfaces/pages/porteEmpreendimento.interface'

interface PortesStepProps {
  isFirst: boolean
  isLast: boolean
  onNext: () => void
  onBack: () => void
  onCancel: () => void
  enterpriseSizes: EnterpriseSizeResponse[]
}

const inputClass =
  'w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-300'
const labelClass = 'block text-sm font-medium text-gray-700 mb-1'

export function PortesStep({
  isFirst,
  isLast,
  onNext,
  onBack,
  onCancel,
  enterpriseSizes,
}: PortesStepProps) {
  const { sizes, setSizes, genKey } = useAtividadeStore()

  const usedSizeIds = sizes.map((s) => s.enterpriseSizeId)

  function handleNext() {
    for (const s of sizes) {
      if (!s.enterpriseSizeId) {
        toast.error('Selecione o porte do empreendimento em todos os itens.')
        return
      }
      if (s.rangeStart !== null && s.rangeEnd !== null && s.rangeEnd <= s.rangeStart) {
        toast.error('A faixa final deve ser maior que a faixa inicial.')
        return
      }
    }
    const completeSizes = sizes.filter((s) => s.rangeStart !== null && s.rangeEnd !== null)
    for (let i = 0; i < completeSizes.length; i++) {
      for (let j = i + 1; j < completeSizes.length; j++) {
        const a = completeSizes[i]
        const b = completeSizes[j]
        if (a.rangeStart! <= b.rangeEnd! && b.rangeStart! <= a.rangeEnd!) {
          toast.error('A faixa informada já está contemplada em outro porte desta atividade. Ajuste os valores de Faixa Inicial e Faixa Final para continuar.')
          return
        }
      }
    }
    onNext()
  }

  function addSize() {
    const available = enterpriseSizes.filter((e) => !usedSizeIds.includes(e.id))
    if (available.length === 0) return
    setSizes((prev) => [
      ...prev,
      { _key: genKey(), enterpriseSizeId: available[0].id, rangeStart: null, rangeEnd: null },
    ])
  }

  function removeSize(key: number) {
    setSizes((prev) => prev.filter((s) => s._key !== key))
  }

  function updateSizeEnterprise(key: number, sizeId: number) {
    setSizes((prev) => prev.map((s) => (s._key === key ? { ...s, enterpriseSizeId: sizeId } : s)))
  }

  function updateSizeRange(key: number, field: 'rangeStart' | 'rangeEnd', value: string) {
    const parsed = value === '' ? null : Number(value)
    setSizes((prev) => {
      const updated = prev.map((s) => (s._key === key ? { ...s, [field]: parsed } : s))
      return [...updated].sort((a, b) => {
        const aStart = a.rangeStart ?? Infinity
        const bStart = b.rangeStart ?? Infinity
        return aStart - bStart
      })
    })
  }

  return (
    <div className="flex flex-col flex-1 min-h-0">
      <div className="flex-1 overflow-y-auto p-6 space-y-4">
        <p className="text-sm text-gray-500">Configure os portes e faixas desta atividade.</p>

        <div className="flex items-center gap-2 rounded-lg border border-blue-200 bg-blue-50 px-3 py-2 text-xs text-blue-700">
          <span className="shrink-0">ℹ️</span>
          <span>
            Se os campos <strong>Faixa Inicial</strong> ou <strong>Faixa Final</strong> não forem preenchidos,
            o sistema atribuirá automaticamente os valores mínimo e máximo padrão.
          </span>
        </div>

        <div className="space-y-3">
          {sizes.map((s) => {
            const availableForRow = enterpriseSizes.filter(
              (e) => !usedSizeIds.includes(e.id) || e.id === s.enterpriseSizeId,
            )
            return (
              <div
                key={s._key}
                className="border border-slate-200 rounded-lg p-4 bg-slate-50 grid grid-cols-1 sm:grid-cols-[2fr_1fr_1fr_auto] gap-3 items-end"
              >
                <div>
                  <label className={labelClass}>Porte do Empreendimento</label>
                  <select
                    value={s.enterpriseSizeId}
                    onChange={(e) => updateSizeEnterprise(s._key, Number(e.target.value))}
                    className={inputClass}
                  >
                    <option value={0}>Selecione o porte</option>
                    {availableForRow.map((e) => (
                      <option key={e.id} value={e.id}>{e.name}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className={labelClass}>Faixa Inicial</label>
                  <input
                    type="number"
                    min={0}
                    step={0.0001}
                    value={s.rangeStart ?? ''}
                    onChange={(e) => updateSizeRange(s._key, 'rangeStart', e.target.value)}
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className={labelClass}>Faixa Final</label>
                  <input
                    type="number"
                    min={0}
                    step={0.0001}
                    value={s.rangeEnd ?? ''}
                    onChange={(e) => updateSizeRange(s._key, 'rangeEnd', e.target.value)}
                    className={inputClass}
                  />
                </div>

                <div>
                  <button
                    onClick={() => removeSize(s._key)}
                    className="p-2 text-red-500 hover:text-red-700 cursor-pointer"
                    title="Remover porte"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )
          })}
        </div>

        {enterpriseSizes.length > usedSizeIds.length && (
          <div className="flex justify-end">
            <button
              onClick={addSize}
              className="flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-green-700 border border-green-600 rounded-lg hover:bg-green-50 transition-colors cursor-pointer"
            >
              + Adicionar Porte
            </button>
          </div>
        )}
      </div>

      <StepNav
        isFirst={isFirst}
        isLast={isLast}
        onCancel={onCancel}
        onBack={onBack}
        onNext={handleNext}
      />
    </div>
  )
}
