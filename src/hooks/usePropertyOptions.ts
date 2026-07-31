import { useEffect, useState } from 'react'
import { propertyService, type PropertyOptions, type MunicipalityItem } from '@services/property.service'

export function usePropertyOptions() {
  const [options, setOptions] = useState<PropertyOptions | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    propertyService.getOptions()
      .then(setOptions)
      .catch(() => setOptions(null))
      .finally(() => setLoading(false))
  }, [])

  return { options, loading }
}

export function useMunicipalities(stateId?: number) {
  const [municipalities, setMunicipalities] = useState<MunicipalityItem[]>([])
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    let cancelled = false
    if (!stateId) {
      const t = setTimeout(() => { if (!cancelled) setMunicipalities([]) }, 0)
      return () => { cancelled = true; clearTimeout(t) }
    }
    const t = setTimeout(async () => {
      if (cancelled) return
      setLoading(true)
      try {
        const data = await propertyService.getMunicipalities(stateId)
        if (!cancelled) setMunicipalities(data)
      } catch {
        if (!cancelled) setMunicipalities([])
      } finally {
        if (!cancelled) setLoading(false)
      }
    }, 0)
    return () => { cancelled = true; clearTimeout(t) }
  }, [stateId])

  return { municipalities, loading }
}
