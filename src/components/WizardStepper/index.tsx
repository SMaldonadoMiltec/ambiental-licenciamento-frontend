import { CheckCircle, Circle } from 'lucide-react'

export interface WizardStepDef<K extends string = string> {
  key: K
  label: string
  icon: React.ComponentType<{ className?: string }>
}

export interface WizardStepperProps<K extends string = string> {
  steps: WizardStepDef<K>[]
  currentStep: K
  onStepClick?: (step: K) => void
}

type StepStatus = 'completed' | 'current' | 'upcoming'

function getStatus(stepIndex: number, currentIndex: number): StepStatus {
  if (stepIndex < currentIndex) return 'completed'
  if (stepIndex === currentIndex) return 'current'
  return 'upcoming'
}

const circleClass: Record<StepStatus, string> = {
  completed: 'bg-green-600 text-white border-green-600',
  current: 'bg-blue-600 text-white border-blue-600',
  upcoming: 'bg-white text-gray-600 border-gray-300',
}

const textClass: Record<StepStatus, string> = {
  completed: 'text-green-600',
  current: 'text-blue-600 font-semibold',
  upcoming: 'text-gray-600',
}

export function WizardStepper<K extends string = string>({
  steps,
  currentStep,
  onStepClick,
}: WizardStepperProps<K>) {
  const currentIndex = steps.findIndex((s) => s.key === currentStep)

  return (
    <div className="bg-white border-b border-gray-200 px-2 sm:px-4 lg:px-6 py-3 sm:py-4">
      <nav aria-label="Progress">
        <div
          className="overflow-x-auto"
          style={{ scrollbarWidth: 'thin', scrollbarColor: '#cbd5e1 #f1f5f9' }}
        >
          <ol className="flex items-center justify-center gap-1 sm:gap-2 min-w-max mx-auto">
            {steps.map((step, idx) => {
              const status = getStatus(idx, currentIndex)
              const canClick = status === 'completed' && !!onStepClick
              const StepIcon = step.icon

              return (
                <li key={step.key} className="flex items-center gap-1 sm:gap-2">
                  {idx > 0 && (
                    <span
                      className={`text-base sm:text-xl leading-none transition-colors duration-300 ${
                        idx <= currentIndex ? 'text-green-800' : 'text-gray-300'
                      }`}
                    >
                      ➤
                    </span>
                  )}

                  <div
                    className={`flex items-center gap-1 sm:gap-2 ${
                      canClick
                        ? 'cursor-pointer'
                        : status === 'upcoming'
                          ? 'cursor-not-allowed opacity-50'
                          : 'cursor-default'
                    }`}
                    onClick={() => canClick && onStepClick!(step.key)}
                  >
                    <div
                      className={`w-7 h-7 sm:w-8 sm:h-8 rounded-full border-2 flex items-center justify-center shrink-0 transition-colors duration-300 ${circleClass[status]}`}
                    >
                      {status === 'completed' ? (
                        <CheckCircle className="w-4 h-4 sm:w-5 sm:h-5" />
                      ) : status === 'current' ? (
                        <StepIcon className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                      ) : (
                        <Circle className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                      )}
                    </div>

                    <p className={`text-xs sm:text-sm font-medium whitespace-nowrap ${textClass[status]}`}>
                      {step.label}
                    </p>
                  </div>
                </li>
              )
            })}
          </ol>
        </div>
      </nav>
    </div>
  )
}
