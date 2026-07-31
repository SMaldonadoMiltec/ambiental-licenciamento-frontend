import { STATUS_DOCUMENTO } from '@services/solicitacaoProcesso.service'
import type { DocumentoFormalizacao } from '@services/solicitacaoProcesso.service'

export function getSituacaoEfetiva(doc: DocumentoFormalizacao, docStatuses: Record<number, string>): string {
  return docStatuses[doc.id] ?? doc.situacaoNome
}

export function contarDocumentosPorSituacao(
  allDocs: DocumentoFormalizacao[],
  docStatuses: Record<number, string>,
) {
  const accepted = allDocs.filter((d) => getSituacaoEfetiva(d, docStatuses) === STATUS_DOCUMENTO.ACEITO).length
  const refused = allDocs.filter((d) => getSituacaoEfetiva(d, docStatuses) === STATUS_DOCUMENTO.RECUSADO).length
  return { accepted, refused, pending: allDocs.length - accepted - refused }
}

export function canFormalizarProcesso(
  allDocs: DocumentoFormalizacao[],
  docStatuses: Record<number, string>,
): boolean {
  return allDocs.length > 0 && allDocs.every((d) => getSituacaoEfetiva(d, docStatuses) === STATUS_DOCUMENTO.ACEITO)
}

export function validarRecusarTodos(
  allDocs: DocumentoFormalizacao[],
  docStatuses: Record<number, string>,
  motivos: Record<number, string>,
): string | null {
  const naoRecusados = allDocs.filter((d) => getSituacaoEfetiva(d, docStatuses) !== STATUS_DOCUMENTO.RECUSADO)
  const semMotivo = naoRecusados.filter((d) => !motivos[d.id]?.trim())
  if (semMotivo.length > 0)
    return 'Preencha o motivo de recusa para todos os documentos antes de recusar todos.'
  return null
}

export function getDocsParaRecusar(
  allDocs: DocumentoFormalizacao[],
  docStatuses: Record<number, string>,
  motivos: Record<number, string>,
) {
  return allDocs
    .filter((d) => getSituacaoEfetiva(d, docStatuses) !== STATUS_DOCUMENTO.RECUSADO)
    .map((d) => ({ id: d.id, motivoRecusa: motivos[d.id].trim() }))
}
