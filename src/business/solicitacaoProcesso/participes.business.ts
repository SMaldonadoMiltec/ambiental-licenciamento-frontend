import type { Participe } from '@stores/inscricao.store'

export function isDocumentoCompleto(doc: string): boolean {
  const clean = doc.replace(/\D/g, '')
  return clean.length === 11 || clean.length === 14
}

export function isDuplicateParticipe(existing: Participe[], candidate: Participe): boolean {
  return existing.some(
    (p) => p.personId === candidate.personId && p.roleId === candidate.roleId,
  )
}

export function hasRequerente(participes: Participe[]): boolean {
  return participes.some((p) => p.roleId === 1)
}
