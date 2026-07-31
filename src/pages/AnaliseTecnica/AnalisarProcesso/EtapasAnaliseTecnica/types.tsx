import { useState, useEffect, startTransition } from 'react'
import { ChevronDown, ChevronUp, Download, Loader2, Map as MapIcon } from 'lucide-react'
import { toast } from 'react-toastify'
import { api } from '@services/api'
import { getApiError } from '@utils/error'
import { downloadCarShapefile } from '@utils/carShape'
import type { ReviewResponse } from '@services/processRequest.service'

export interface EtapaContentProps {
  review: ReviewResponse
  processoId: number
}

export function Field({ label, value }: { label: string; value?: string | number | null }) {
  const display = value === null || value === undefined || value === '' ? '—' : String(value)
  return (
    <div>
      <p className="text-xs font-medium text-gray-400 uppercase tracking-wide mb-1">{label}</p>
      <p className="text-sm text-gray-800">{display}</p>
    </div>
  )
}

export function EmptyState({ message = 'Não há informações cadastradas para esta seção.' }: { message?: string }) {
  return <p className="text-sm text-gray-400 italic">{message}</p>
}

export function CollapsibleSection({
  title,
  defaultOpen = true,
  expandSignal,
  children,
}: {
  title: string
  defaultOpen?: boolean
  expandSignal?: { open: boolean }
  children: React.ReactNode
}) {
  const [open, setOpen] = useState(defaultOpen)
  useEffect(() => {
    if (expandSignal !== undefined) startTransition(() => setOpen(expandSignal.open))
  }, [expandSignal])
  return (
    <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="w-full flex items-center justify-between px-6 py-4 bg-gray-50 border-b border-gray-200 hover:bg-gray-100 transition-colors text-left"
      >
        <span className="text-sm font-semibold text-gray-700">{title}</span>
        {open ? <ChevronUp className="w-4 h-4 text-gray-400" /> : <ChevronDown className="w-4 h-4 text-gray-400" />}
      </button>
      {open && <div className="px-6 py-5">{children}</div>}
    </div>
  )
}

export function MapViewButton({ url }: { url: string }) {
  return (
    <button
      type="button"
      onClick={() => window.open(url, '_blank')}
      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
    >
      <MapIcon className="w-3.5 h-3.5" /> Ver Mapa
    </button>
  )
}

export function ShapeFileButton({ apiPath, filename }: { apiPath: string; filename: string }) {
  const [loading, setLoading] = useState(false)
  async function handle() {
    setLoading(true)
    try {
      const res = await api.get(apiPath, { responseType: 'blob' })
      const url = URL.createObjectURL(res.data)
      const a = document.createElement('a')
      a.href = url
      a.download = filename
      a.click()
      URL.revokeObjectURL(url)
    } catch {
      toast.error('O arquivo não está disponível para visualização ou download.')
    } finally {
      setLoading(false)
    }
  }
  return (
    <button
      type="button"
      onClick={handle}
      disabled={loading}
      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50"
    >
      {loading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Download className="w-3.5 h-3.5" />}
      Shape
    </button>
  )
}

export function CarShapeBtn({
  propertyId,
  carCode,
  situacao,
}: {
  propertyId: number
  carCode: string
  situacao?: string | null
}) {
  const [loading, setLoading] = useState(false)
  async function handle() {
    setLoading(true)
    try {
      await downloadCarShapefile(propertyId, carCode, situacao)
    } catch (err) {
      toast.error(getApiError(err, 'O arquivo não está disponível para visualização ou download.'))
    } finally {
      setLoading(false)
    }
  }
  return (
    <button
      type="button"
      onClick={handle}
      disabled={loading}
      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50"
    >
      {loading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Download className="w-3.5 h-3.5" />}
      Shape CAR
    </button>
  )
}
