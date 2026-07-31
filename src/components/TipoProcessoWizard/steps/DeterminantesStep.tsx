import { useEffect, useState } from 'react'
import { useTipoProcessoStore } from '@stores/tipoProcesso.store'
import { StepNav } from '@components/AtividadeWizard/StepNav'
import { RelatedItemSection } from '@components/AtividadeWizard/RelatedItemSection'
import { tipoProcessoService } from '@services/tipoProcesso.service'
import type { DocumentOption, DeterminantOption } from '@services/tipoProcesso.service'

interface DeterminantesStepProps {
  isFirst: boolean
  isLast: boolean
  onNext: () => void
  onBack: () => void
  onCancel: () => void
  saving: boolean
}

export function DeterminantesStep({
  isFirst,
  isLast,
  onNext,
  onBack,
  onCancel,
  saving,
}: DeterminantesStepProps) {
  const { selectedDocs, setSelectedDocs, selectedDets, setSelectedDets } = useTipoProcessoStore()

  const [allDocOptions, setAllDocOptions] = useState<DocumentOption[]>([])
  const [allDetOptions, setAllDetOptions] = useState<DeterminantOption[]>([])

  useEffect(() => {
    tipoProcessoService.searchDocuments(undefined, 1, 1000)
      .then((res) => setAllDocOptions(res.data))
      .catch(() => {})
    tipoProcessoService.searchDeterminants(undefined, 1, 1000)
      .then((res) => setAllDetOptions(res.data))
      .catch(() => {})
  }, [])

  const documents = selectedDocs
    .filter((d) => !d.isStudy)
    .map((d) => ({ id: d.id, name: d.name, required: d.required, isPreloaded: false }))

  const studyTypes = selectedDocs
    .filter((d) => d.isStudy)
    .map((d) => ({ id: d.id, name: d.name, required: d.required, isPreloaded: false }))

  const determinants = selectedDets
    .map((d) => ({ id: d.id, name: d.title, required: d.required, isPreloaded: false }))

  const availableDocs = allDocOptions
    .filter((d) => !d.isStudy && !selectedDocs.some((s) => s.id === d.id))
    .map((d) => ({ id: d.id, name: d.name }))

  const availableStudies = allDocOptions
    .filter((d) => d.isStudy && !selectedDocs.some((s) => s.id === d.id))
    .map((d) => ({ id: d.id, name: d.name }))

  const availableDets = allDetOptions
    .filter((d) => !selectedDets.some((s) => s.id === d.id))
    .map((d) => ({ id: d.id, name: d.title }))

  function addDoc(item: { id: number; name: string }) {
    setSelectedDocs([...selectedDocs, { id: item.id, name: item.name, required: false, isStudy: false }])
  }

  function addStudy(item: { id: number; name: string }) {
    setSelectedDocs([...selectedDocs, { id: item.id, name: item.name, required: false, isStudy: true }])
  }

  function addDet(item: { id: number; name: string }) {
    setSelectedDets([...selectedDets, { id: item.id, title: item.name, required: false }])
  }

  function removeDoc(id: number) {
    setSelectedDocs(selectedDocs.filter((d) => d.id !== id))
  }

  function toggleDocRequired(id: number) {
    setSelectedDocs(selectedDocs.map((d) => (d.id === id ? { ...d, required: !d.required } : d)))
  }

  function removeDet(id: number) {
    setSelectedDets(selectedDets.filter((d) => d.id !== id))
  }

  function toggleDetRequired(id: number) {
    setSelectedDets(selectedDets.map((d) => (d.id === id ? { ...d, required: !d.required } : d)))
  }

  return (
    <div className="flex flex-col flex-1 min-h-0">
      <div className="flex-1 overflow-y-auto p-4 sm:p-6">
        <p className="text-sm text-gray-500 mb-6">
          Configure os documentos, tipos de estudo e determinantes associados a este tipo de processo.
        </p>
        <div className="border border-slate-200 rounded-xl overflow-hidden bg-white shadow-md">
          <div className="flex flex-col divide-y divide-slate-200 xl:grid xl:grid-cols-3 xl:divide-y-0 xl:divide-x">
            <RelatedItemSection
              title="Documentos"
              color="blue"
              items={documents}
              options={availableDocs}
              onAdd={addDoc}
              onRemove={removeDoc}
              onToggleRequired={toggleDocRequired}
            />
            <RelatedItemSection
              title="Tipos de Estudo"
              color="emerald"
              items={studyTypes}
              options={availableStudies}
              onAdd={addStudy}
              onRemove={removeDoc}
              onToggleRequired={toggleDocRequired}
            />
            <RelatedItemSection
              title="Determinante"
              color="amber"
              showRequired={false}
              items={determinants}
              options={availableDets}
              onAdd={addDet}
              onRemove={removeDet}
              onToggleRequired={toggleDetRequired}
            />
          </div>
        </div>
      </div>
      <StepNav
        isFirst={isFirst}
        isLast={isLast}
        saving={saving}
        onCancel={onCancel}
        onBack={onBack}
        onNext={onNext}
      />
    </div>
  )
}
