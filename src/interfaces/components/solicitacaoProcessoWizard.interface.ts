import type { RequiredDocument } from '@services/processRequest.service'

// ── Shared Step Props ─────────────────────────────────────────────────────────

export interface WizardStepProps {
  onNext: () => void
  onBack: () => void
  onCancel: () => void
}

// ── Documentos Step ───────────────────────────────────────────────────────────

export interface ParticipantGroup {
  personId: number | null
  personName: string | null
  docs: RequiredDocument[]
}

export interface RowCallbacks {
  uploading: string | null
  stagedFiles: Map<string, { doc: RequiredDocument; file: File }>
  onStage: (doc: RequiredDocument, file: File) => void
  onUnstage: (doc: RequiredDocument) => void
  onDelete: (doc: RequiredDocument) => void
  onDownload: (doc: RequiredDocument) => void
}
