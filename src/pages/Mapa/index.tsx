import { useEffect, useRef, useState } from 'react'
import { useParams } from 'react-router-dom'
import type { FeatureCollection, Polygon, MultiPolygon } from 'geojson'
import { MapContainer, TileLayer, GeoJSON, useMap } from 'react-leaflet'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { api } from '@services/api'
import { Loader2, AlertCircle } from 'lucide-react'

type WindowWithBuffer = Window & typeof globalThis & { Buffer?: unknown }

const iconProto = L.Icon.Default.prototype as unknown as Record<string, unknown>
delete iconProto._getIconUrl
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
})

function FitBounds({ geojson }: { geojson: FeatureCollection }) {
  const map = useMap()
  useEffect(() => {
    try {
      const layer = L.geoJSON(geojson as Parameters<typeof L.geoJSON>[0])
      const bounds = layer.getBounds()
      if (bounds.isValid()) map.fitBounds(bounds, { padding: [20, 20] })
    } catch (_e) { void _e }
  }, [geojson, map])
  return null
}

function ringAreaM2(coords: number[][]): number {
  const R = 6371008.8
  const n = coords.length
  if (n < 3) return 0
  let area = 0
  for (let i = 0; i < n; i++) {
    const [lon1, lat1] = coords[i]
    const [lon2, lat2] = coords[(i + 1) % n]
    const dLon = ((lon2 - lon1) * Math.PI) / 180
    area += dLon * (2 + Math.sin((lat1 * Math.PI) / 180) + Math.sin((lat2 * Math.PI) / 180))
  }
  return Math.abs((area * R * R) / 2)
}

function calcAreaHa(fc: FeatureCollection): number {
  let totalM2 = 0
  for (const feature of fc.features) {
    const geom = feature.geometry
    if (!geom) continue
    if (geom.type === 'Polygon') totalM2 += ringAreaM2((geom as Polygon).coordinates[0] as number[][])
    else if (geom.type === 'MultiPolygon') for (const poly of (geom as MultiPolygon).coordinates) totalM2 += ringAreaM2(poly[0] as number[][])
  }
  return totalM2 / 10000
}

export default function MapaPage() {
  const { fileId } = useParams<{ fileId: string }>()
  const [geojson, setGeojson] = useState<FeatureCollection | null>(null)
  const [areaHa, setAreaHa] = useState<number | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const loadedRef = useRef<string | null>(null)

  useEffect(() => {
    if (!fileId || loadedRef.current === fileId) return
    loadedRef.current = fileId
    setLoading(true)
    api.get<ArrayBuffer>(`/File/${fileId}`, { responseType: 'arraybuffer' })
      .then(async (res) => {
        const win = window as WindowWithBuffer
        if (!win.Buffer) {
          const { Buffer: NodeBuffer } = await import('buffer')
          win.Buffer = NodeBuffer
        }
        const shp = (await import('shpjs')).default
        const result = await shp(res.data)
        let fc: FeatureCollection
        if (Array.isArray(result)) {
          fc = { type: 'FeatureCollection', features: result.flatMap((r) => (r as FeatureCollection).features) }
        } else {
          fc = result as FeatureCollection
        }
        setGeojson(fc)
        const ha = calcAreaHa(fc)
        if (ha > 0) setAreaHa(Math.round(ha * 10000) / 10000)
      })
      .catch((err: unknown) => setError(err instanceof Error ? err.message : String(err)))
      .finally(() => setLoading(false))
  }, [fileId])

  if (loading) return (
    <div className="flex items-center justify-center h-screen gap-2 text-gray-500">
      <Loader2 className="w-5 h-5 animate-spin" />
      Carregando mapa...
    </div>
  )

  if (error) return (
    <div className="flex items-center justify-center h-screen gap-2 text-red-600">
      <AlertCircle className="w-5 h-5" />
      {error}
    </div>
  )

  if (!geojson) return null

  return (
    <div className="flex flex-col h-screen">
      <div className="flex items-center justify-between px-4 py-2 bg-white border-b border-gray-200 shrink-0">
        <h1 className="text-sm font-semibold text-gray-800">Mapa do Empreendimento</h1>
        {areaHa !== null && (
          <span className="text-sm text-gray-600">
            Área Total: <strong>{areaHa.toLocaleString('pt-BR', { minimumFractionDigits: 4 })} ha</strong>
          </span>
        )}
      </div>
      <div className="flex-1">
        <MapContainer center={[-15.8, -47.9]} zoom={5} style={{ height: '100%', width: '100%' }} scrollWheelZoom>
          <TileLayer
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          />
          <GeoJSON
            data={geojson as Parameters<typeof GeoJSON>[0]['data']}
            style={{ color: '#2563eb', weight: 2, opacity: 0.9, fillColor: '#3b82f6', fillOpacity: 0.2 }}
          />
          <FitBounds geojson={geojson} />
        </MapContainer>
      </div>
    </div>
  )
}
