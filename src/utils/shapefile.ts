/**
 * Utilitários para processamento de shapefiles (.zip).
 *
 * Exporta:
 *  - detectProjecaoFromPrj  — detecta o sistema de referência a partir do conteúdo do .prj
 *  - processSHPZip          — processa um buffer de .zip e retorna área (ha), projeçãoId e WKT
 */

export interface ProjecaoOption {
  id: number
  name: string
  codigo?: string
}

export interface SHPZipResult {
  areaHa: number
  projecaoId?: number
  wkt: string
}

// ─── Cálculo de área ──────────────────────────────────────────────────────────

function ringAreaM2(coords: number[][]): number {
  if (coords.length < 3) return 0
  // Detecta se as coordenadas são geográficas (graus) ou projetadas (metros, ex: UTM)
  const isGeographic = Math.abs(coords[0][0]) <= 180 && Math.abs(coords[0][1]) <= 90
  if (isGeographic) {
    // Fórmula de excesso esférico para lon/lat em graus
    const R = 6371008.8
    const n = coords.length
    let area = 0
    for (let i = 0; i < n; i++) {
      const [lon1, lat1] = coords[i]
      const [lon2, lat2] = coords[(i + 1) % n]
      const dLon = ((lon2 - lon1) * Math.PI) / 180
      area += dLon * (2 + Math.sin((lat1 * Math.PI) / 180) + Math.sin((lat2 * Math.PI) / 180))
    }
    return Math.abs((area * R * R) / 2)
  } else {
    // Fórmula de Gauss (shoelace) para coordenadas projetadas em metros (ex: UTM)
    const n = coords.length
    let area = 0
    for (let i = 0; i < n; i++) {
      const [x1, y1] = coords[i]
      const [x2, y2] = coords[(i + 1) % n]
      area += x1 * y2 - x2 * y1
    }
    return Math.abs(area / 2)
  }
}

// ─── Detecção de projeção ─────────────────────────────────────────────────────

/**
 * Detecta o id da projeção a partir do conteúdo WKT de um arquivo .prj.
 *
 * Estratégia (ordem de prioridade):
 * 1. AUTHORITY["EPSG","XXXX"] no WKT → busca pelo campo `codigo` do banco
 * 2. Nome exato do banco contido no WKT
 * 3. Heurística estrutural: GEOGCS vs PROJCS + zona UTM
 *
 * Retorna null se nenhuma correspondência for encontrada nas projeções disponíveis.
 */
export function detectProjecaoFromPrj(
  prjWkt: string,
  projecoes: ProjecaoOption[],
): number | null {
  if (!prjWkt) return null

  const upper = prjWkt.toUpperCase()

  // Busca por codigo EPSG (usa String() para tolerância com number vs string)
  const byEpsg = (code: string) => {
    const proj = projecoes.find(p => String(p.codigo) === code)
    return proj?.codigo ? parseInt(proj.codigo, 10) : null
  }

  // Busca por trecho do nome (case-insensitive)
  const byNameContains = (keyword: string) => {
    const proj = projecoes.find(p => p.name.toUpperCase().includes(keyword.toUpperCase()))
    return proj?.codigo ? parseInt(proj.codigo, 10) : null
  }

  // 1. AUTHORITY["EPSG","XXXX"]
  const epsgMatch = prjWkt.match(/AUTHORITY\["EPSG","(\d+)"\]/i)
  if (epsgMatch) {
    const codigo = byEpsg(epsgMatch[1])
    if (codigo) return codigo
  }

  // 2. Nome exato do banco no WKT
  const byName = projecoes.find(p => upper.includes(p.name.toUpperCase()))
  if (byName?.codigo) return parseInt(byName.codigo, 10)

  // 3. Heurística estrutural
  const isGeographic = upper.startsWith('GEOGCS')

  if (upper.includes('SIRGAS')) {
    if (isGeographic) {
      return byEpsg('4674') ?? byNameContains('SIRGAS 2000') ?? byNameContains('SIRGAS')
    }
    const zoneMatch = prjWkt.match(/(?:zone[_\s]*)(\d{2})[Ss]?/i)
    if (zoneMatch) {
      const zone = zoneMatch[1]
      if (zone === '19') return byEpsg('31979') ?? byNameContains('19')
      if (zone === '20') return byEpsg('31980') ?? byNameContains('20')
      if (zone === '21') return byEpsg('31981') ?? byNameContains('21')
      if (zone === '22') return byEpsg('31982') ?? byNameContains('22')
    }
    return byEpsg('4674') ?? byNameContains('SIRGAS 2000') ?? byNameContains('SIRGAS')
  }

  if (upper.includes('WGS') && (upper.includes('84') || upper.includes('WGS84'))) {
    return byEpsg('4326') ?? byNameContains('WGS')
  }

  return null
}

// ─── Processamento do ZIP ─────────────────────────────────────────────────────

/**
 * Processa um buffer de arquivo .zip contendo um shapefile.
 *
 * Valida presença dos arquivos obrigatórios (.shp, .shx, .dbf, .prj),
 * calcula a área total em hectares, detecta a projeção e gera o WKT da geometria.
 *
 * @throws Error se o zip for inválido ou faltar arquivo obrigatório
 */
export async function processSHPZip(
  buffer: ArrayBuffer,
  projecoes: ProjecaoOption[],
): Promise<SHPZipResult> {
  const win = window as Window & typeof globalThis & { Buffer?: unknown }
  if (!win.Buffer) {
    const { Buffer: NodeBuffer } = await import('buffer')
    win.Buffer = NodeBuffer
  }

  const shp = (await import('shpjs')).default
  const { unzip } = await import('fflate')

  // Extrai arquivos do zip e valida presença dos 4 essenciais (RN23)
  let prjContent = ''
  await new Promise<void>((resolve, reject) => {
    unzip(new Uint8Array(buffer), (err, files) => {
      if (err) { reject(new Error('Não foi possível extrair o arquivo .zip.')); return }
      const keys = Object.keys(files).map(k => k.toLowerCase())
      const required = ['.shp', '.shx', '.dbf', '.prj']
      const missing = required.filter(ext => !keys.some(k => k.endsWith(ext)))
      if (missing.length > 0) {
        reject(new Error(`Arquivo(s) obrigatório(s) ausente(s) no .zip: ${missing.join(', ')}`))
        return
      }
      const entry = Object.entries(files).find(([k]) => k.toLowerCase().endsWith('.prj'))
      if (entry) prjContent = new TextDecoder().decode(entry[1])
      resolve()
    })
  })

  // Processa shapefile
  type FC = { type: string; features: unknown[] }
  const raw = await shp(buffer)
  const features: unknown[] = Array.isArray(raw)
    ? raw.flatMap((r) => (r as FC).features)
    : (raw as FC).features

  type Geom = { type: string; coordinates: unknown }

  // Calcula área total em m²
  let totalM2 = 0
  for (const f of features) {
    const geom = (f as { geometry?: Geom }).geometry
    if (!geom) continue
    if (geom.type === 'Polygon') totalM2 += ringAreaM2((geom.coordinates as number[][][])[0])
    else if (geom.type === 'MultiPolygon')
      for (const poly of geom.coordinates as number[][][][]) totalM2 += ringAreaM2(poly[0])
  }

  // Gera WKT
  function ringToWkt(c: number[][]): string { return c.map(([x, y]) => `${x} ${y}`).join(', ') }
  const polys: string[] = []
  for (const f of features) {
    const geom = (f as { geometry?: Geom }).geometry
    if (!geom) continue
    if (geom.type === 'Polygon') {
      const rings = (geom.coordinates as number[][][]).map((r) => `(${ringToWkt(r)})`).join(', ')
      polys.push(`(${rings})`)
    } else if (geom.type === 'MultiPolygon') {
      for (const poly of geom.coordinates as number[][][][]) {
        polys.push(`(${poly.map((r) => `(${ringToWkt(r)})`).join(', ')})`)
      }
    }
  }
  const wkt = polys.length === 0 ? '' : polys.length === 1 ? `POLYGON${polys[0]}` : `MULTIPOLYGON(${polys.join(', ')})`

  const areaHa = Math.round((totalM2 / 10000) * 10000) / 10000
  const projecaoId = detectProjecaoFromPrj(prjContent, projecoes) ?? undefined
  return { areaHa, projecaoId, wkt }
}
