import { useEffect, useRef, useState } from 'react'
import type { FeatureCollection, Polygon, MultiPolygon, Position } from 'geojson'
import { api } from '@services/api'
import { sendEnterpriseGeo, sendActivityGeo, sendPropertyGeo } from '@services/enterpriseGeo.service'
import { Loader2, AlertCircle } from 'lucide-react'

type WindowWithBuffer = Window & typeof globalThis & { Buffer?: unknown }

function ringAreaM2(coords: number[][]): number {
  const R = 6371008.8
  const n = coords.length
  if (n < 3) return 0
  let area = 0
  for (let i = 0; i < n; i++) {
    const [lon1, lat1] = coords[i]
    const [lon2, lat2] = coords[(i + 1) % n]
    const dLon = ((lon2 - lon1) * Math.PI) / 180
    const lat1r = (lat1 * Math.PI) / 180
    const lat2r = (lat2 * Math.PI) / 180
    area += dLon * (2 + Math.sin(lat1r) + Math.sin(lat2r))
  }
  return Math.abs((area * R * R) / 2)
}

function calcAreaHa(fc: FeatureCollection): number {
  let totalM2 = 0
  for (const feature of fc.features) {
    const geom = feature.geometry
    if (!geom) continue
    if (geom.type === 'Polygon') {
      totalM2 += ringAreaM2((geom as Polygon).coordinates[0] as number[][])
    } else if (geom.type === 'MultiPolygon') {
      for (const poly of (geom as MultiPolygon).coordinates) totalM2 += ringAreaM2(poly[0] as number[][])
    }
  }
  return totalM2 / 10000
}

interface ShapefileMapProps {
  fileId: string
  onAreaCalculated?: (hectares: number) => void
  hideMap?: boolean
  enterpriseId?: number
  propertyId?: number
  epsg?: number
  onGeoSent?: (mapaUrl: string) => void
  onWktCalculated?: (wkt: string, epsg: number) => void
  activityId?: number
  activityName?: string
}

function ringToWkt(coords: Position[]): string {
  return coords.map(([x, y]) => `${x} ${y}`).join(', ')
}

function featureCollectionToWkt(fc: FeatureCollection): string {
  const polygons: string[] = []
  for (const f of fc.features) {
    const g = f.geometry
    if (!g) continue
    if (g.type === 'Polygon') {
      const rings = (g as Polygon).coordinates.map((r) => `(${ringToWkt(r as Position[])})`).join(', ')
      polygons.push(`(${rings})`)
    } else if (g.type === 'MultiPolygon') {
      for (const poly of (g as MultiPolygon).coordinates) {
        const rings = poly.map((r) => `(${ringToWkt(r as Position[])})`).join(', ')
        polygons.push(`(${rings})`)
      }
    }
  }
  if (polygons.length === 0) return ''
  if (polygons.length === 1) return `POLYGON${polygons[0]}`
  return `MULTIPOLYGON(${polygons.join(', ')})`
}

export function ShapefileMap({ fileId, onAreaCalculated, hideMap, enterpriseId, propertyId, epsg = 4674, onGeoSent, onWktCalculated, activityId, activityName }: ShapefileMapProps) {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const loadedId = useRef<string | null>(null)
  const loadedEnterpriseId = useRef<number | undefined>(undefined)
  const loadedPropertyId = useRef<number | undefined>(undefined)

  useEffect(() => {
    const alreadyLoaded = loadedId.current === fileId && loadedEnterpriseId.current === enterpriseId && loadedPropertyId.current === propertyId
    if (!fileId || alreadyLoaded) return
    loadedId.current = fileId
    loadedEnterpriseId.current = enterpriseId
    loadedPropertyId.current = propertyId
    setLoading(true)
    setError(null)

    api.get<ArrayBuffer>(`/File/${fileId}`, { responseType: 'arraybuffer' })
      .then(async (res) => {
        const buffer = res.data
        const win = window as WindowWithBuffer
        if (!win.Buffer) {
          const { Buffer: NodeBuffer } = await import('buffer')
          win.Buffer = NodeBuffer
        }
        const shp = (await import('shpjs')).default
        const result = await shp(buffer)
        let fc: FeatureCollection
        if (Array.isArray(result)) {
          fc = { type: 'FeatureCollection', features: result.flatMap((r) => (r as FeatureCollection).features) }
        } else {
          fc = result as FeatureCollection
        }
        if (onAreaCalculated) {
          const ha = calcAreaHa(fc)
          if (ha > 0) onAreaCalculated(Math.round(ha * 10000) / 10000)
        }
        const wkt = featureCollectionToWkt(fc)
        if (wkt) {
          onWktCalculated?.(wkt, epsg)
          if (propertyId) {
            const mapaUrl = await sendPropertyGeo(propertyId, wkt, epsg)
            onGeoSent?.(mapaUrl)
          } else if (enterpriseId) {
            let mapaUrl: string
            if (activityId && activityName) {
              mapaUrl = await sendActivityGeo(enterpriseId, activityId, activityName, wkt, epsg)
            } else {
              mapaUrl = await sendEnterpriseGeo(enterpriseId, wkt, epsg)
            }
            onGeoSent?.(mapaUrl)
          }
        }
      })
      .catch((err: unknown) => {
        const msg = err instanceof Error ? err.message : String(err)
        setError('Não foi possível carregar o shapefile: ' + msg)
      })
      .finally(() => setLoading(false))
  }, [fileId, onAreaCalculated, enterpriseId, propertyId, epsg, onGeoSent, activityId, activityName, onWktCalculated])

  if (hideMap) {
    if (error) {
      return (
        <div className="flex items-center gap-2 mt-2 py-3 px-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
          <AlertCircle className="w-4 h-4 shrink-0" />
          {error}
        </div>
      )
    }
    return null
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center gap-2 py-8 text-gray-500 text-sm">
        <Loader2 className="w-4 h-4 animate-spin" />
        Carregando mapa...
      </div>
    )
  }

  if (error) {
    return (
      <div className="flex items-center gap-2 py-4 px-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
        <AlertCircle className="w-4 h-4 shrink-0" />
        {error}
      </div>
    )
  }

  return null
}

