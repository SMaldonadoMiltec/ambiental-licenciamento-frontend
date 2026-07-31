import { STATUS_DOCUMENTO } from '@services/solicitacaoProcesso.service'
import type { DocumentoFormalizacao, GrupoDocumentoFormalizacao } from '@services/solicitacaoProcesso.service'

export function isDocumentoDone(doc: DocumentoFormalizacao): boolean {
  return doc.cdMinio !== null && doc.situacaoNome !== STATUS_DOCUMENTO.RECUSADO
}

export function validarSubmissaoRetificacao(grupos: GrupoDocumentoFormalizacao[]): string | null {
  const qtd = grupos
    .flatMap((g) => g.documentos)
    .filter((d) => d.situacaoNome === STATUS_DOCUMENTO.RECUSADO).length
  if (qtd > 0)
    return `Há ${qtd} documento${qtd > 1 ? 's' : ''} recusado${qtd > 1 ? 's' : ''} que precisam ser substituídos antes de submeter.`
  return null
}
