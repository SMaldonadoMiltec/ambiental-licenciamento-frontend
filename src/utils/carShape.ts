/**
 * Utilitários para geração e download de shapefiles CAR.
 *
 * Exporta:
 *  - downloadCarShapefile — busca áreas e recomposição do CAR, gera shapefiles
 *                           por camada e dispara o download do ZIP resultante.
 */

import * as shpwrite from 'shp-write'
import JSZip from 'jszip'
import { parse as parseWkt } from 'wellknown'
import type { GeoJSONGeometry } from 'wellknown'
import { api } from '@services/api'

// ─── Tipos internos ───────────────────────────────────────────────────────────

interface CarAreaItem {
  constante?: string
  tipo?: string
  classe?: number
  wkt?: string
  geometria?: string
  [key: string]: unknown
}

interface LayerFeature {
  type: 'Feature'
  geometry: GeoJSONGeometry
  properties: Record<string, unknown>
}

interface LayerFeatureCollection {
  type: 'FeatureCollection'
  features: LayerFeature[]
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function extractWkt(item: CarAreaItem): string | null {
  if (typeof item.wkt === 'string' && item.wkt) return item.wkt
  if (typeof item.geometria === 'string' && item.geometria) return item.geometria
  for (const val of Object.values(item)) {
    if (
      typeof val === 'string' &&
      /^(POLYGON|MULTIPOLYGON|LINESTRING|MULTILINESTRING|POINT|MULTIPOINT)\s*\(/i.test(val)
    ) {
      return val
    }
  }
  return null
}

function geomTypeSuffix(geomType: string): string {
  const t = geomType.toLowerCase()
  if (t.includes('polygon')) return 'POLIGONO-POLIGONO'
  if (t.includes('line')) return 'LINHA-LINHA'
  return 'PONTO-PONTO'
}

function sanitize(name: string): string {
  return name.replace(/\s+/g, '_').toUpperCase()
}

// ─── Download ─────────────────────────────────────────────────────────────────

// Conteúdo fixo do arquivo .fix presente em cada camada do shapefile CAR
const FIX_BYTES = new Uint8Array([
  0x01, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00,
  0x01, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00,
  0x00, 0x00, 0x00, 0x00, 0x01, 0x00, 0x00, 0x00,
  0x00,
])

export async function downloadCarShapefile(propertyId: number, carCode: string, situacao?: string | null): Promise<void> {
  const [areasData, recomposicaoData] = await Promise.all([
    api.get<CarAreaItem[]>(`/property/${propertyId}/car/areas`).then((r) => r.data),
    api
      .get<CarAreaItem[]>(`/property/${propertyId}/car/recomposicao`)
      .then((r) => r.data)
      .catch(() => [] as CarAreaItem[]),
  ])

  const layers: Record<string, LayerFeatureCollection> = {}

  for (const item of areasData) {
    const wkt = extractWkt(item)
    if (!wkt) continue
    const geom = parseWkt(wkt)
    if (!geom) continue
    const suffix = geomTypeSuffix(geom.type)
    const constante = sanitize(item.constante ?? 'AREA')
    const classe = item.classe !== null ? `_${item.classe}` : ''
    const layerName = `CAR-RO_${constante}${classe}-${suffix}`
    if (!layers[layerName]) layers[layerName] = { type: 'FeatureCollection', features: [] }
    layers[layerName].features.push({
      type: 'Feature',
      geometry: geom,
      properties: { constante: item.constante ?? null, classe: item.classe ?? null },
    })
  }

  for (const item of recomposicaoData) {
    const wkt = extractWkt(item)
    if (!wkt) continue
    const geom = parseWkt(wkt)
    if (!geom) continue
    const suffix = geomTypeSuffix(geom.type)
    const tipo = sanitize(item.tipo ?? 'RECOMPOSICAO')
    const layerName = `CAR-RO_${tipo}-${suffix}`
    if (!layers[layerName]) layers[layerName] = { type: 'FeatureCollection', features: [] }
    layers[layerName].features.push({
      type: 'Feature',
      geometry: geom,
      properties: { tipo: item.tipo ?? null },
    })
  }

  if (Object.keys(layers).length === 0) {
    throw new Error('Nenhuma geometria encontrada para este CAR.')
  }

  const masterZip = new JSZip()

  for (const [layerName, fc] of Object.entries(layers)) {
    // shp-write 0.3.x retorna uma string base64 de ZIP de forma síncrona
    const zipBase64 = shpwrite.zip(fc, {
      folder: '_shp',
      types: { polygon: layerName, polyline: layerName, point: layerName },
    }) as string

    const miniZip = await JSZip.loadAsync(zipBase64, { base64: true })

    for (const [, file] of Object.entries(miniZip.files)) {
      if (file.dir) continue
      const ext = file.name.split('.').pop()?.toLowerCase()
      if (!ext || !['shp', 'dbf', 'prj', 'shx'].includes(ext)) continue
      const content = await file.async('arraybuffer')
      masterZip.file(`${layerName}.${ext}`, content)
    }

    masterZip.file(`${layerName}.fix`, FIX_BYTES)
  }

  const blob = await masterZip.generateAsync({ type: 'blob', compression: 'DEFLATE' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  const situacaoSuffix = situacao ? `_${situacao.replace(/\s+/g, '_').toUpperCase()}` : ''
  a.download = `${carCode.replace(/[^a-zA-Z0-9\-_]/g, '_')}${situacaoSuffix}.zip`
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)
}
