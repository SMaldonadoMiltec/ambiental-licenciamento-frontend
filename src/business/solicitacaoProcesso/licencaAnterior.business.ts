import type { LicencaAnteriorForm } from '@stores/inscricao.store'

export interface LicencaAnteriorErrors {
  numeroLicenca?: string
}

export function validateLicencaAnterior(data: LicencaAnteriorForm): LicencaAnteriorErrors {
  if (!data.possui) return {}

  const errors: LicencaAnteriorErrors = {}

  if (!data.numeroLicenca?.trim()) {
    errors.numeroLicenca = 'Número da Licença é obrigatório.'
  }

  return errors
}

export function isLicencaAnteriorValid(data: LicencaAnteriorForm): boolean {
  return Object.keys(validateLicencaAnterior(data)).length === 0
}
