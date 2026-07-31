import type { ReactNode } from 'react'
import { WizardStepper } from '@components/WizardStepper'
import type { WizardStepDef } from '@components/WizardStepper'

export interface WizardNavProps {
  onNext: () => void
  onBack: () => void
  isFirst: boolean
  isLast: boolean
}

export interface WizardStepConfig<K extends string = string> extends WizardStepDef<K> {
  render: (nav: WizardNavProps) => ReactNode
}

export interface WizardProps<K extends string = string> {
  steps: WizardStepConfig<K>[]
  currentStep: K
  onStepChange: (step: K) => void
  header?: ReactNode
  footer?: ReactNode
  contentClassName?: string
}

export function Wizard<K extends string = string>({
  steps,
  currentStep,
  onStepChange,
  header,
  footer,
  contentClassName = 'min-h-150',
}: WizardProps<K>) {
  const idx = steps.findIndex((s) => s.key === currentStep)
  const isFirst = idx === 0
  const isLast = idx === steps.length - 1

  function goNext() {
    if (!isLast) onStepChange(steps[idx + 1].key)
  }

  function goBack() {
    if (!isFirst) onStepChange(steps[idx - 1].key)
  }

  const stepperDefs: WizardStepDef<K>[] = steps.map(({ key, label, icon }) => ({ key, label, icon }))
  const activeStep = steps[idx]

  return (
    <div className="space-y-6">
      {header && (
        <div className="flex flex-col xl:flex-row items-start xl:items-center justify-between gap-3">
          {header}
        </div>
      )}

      <WizardStepper
        steps={stepperDefs}
        currentStep={currentStep}
        onStepClick={(step) => {
          const targetIdx = steps.findIndex((s) => s.key === step)
          if (targetIdx < idx) onStepChange(step)
        }}
      />

      <div className={`bg-white rounded-lg shadow-sm border border-gray-200 flex flex-col ${contentClassName}`}>
        {activeStep?.render({ onNext: goNext, onBack: goBack, isFirst, isLast })}
      </div>

      {footer}
    </div>
  )
}
