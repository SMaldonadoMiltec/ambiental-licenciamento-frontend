import { ExternalLink, Shield } from 'lucide-react'
import { formatDateTime } from '@utils/format'
import type { EnterpriseBlockchainDto } from '@interfaces/pages/enterprise.interface'

interface Props {
  records: EnterpriseBlockchainDto[]
}

export function BlockchainRecordsTable({ records }: Props) {
  if (records.length === 0) {
    return <p className="text-sm text-gray-500 py-6 text-center">Nenhum registro blockchain vinculado.</p>
  }
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-gray-200">
            <th className="text-left text-xs font-medium text-gray-500 uppercase pb-3 pr-4">Data do Registro</th>
            <th className="text-left text-xs font-medium text-gray-500 uppercase pb-3 pr-4">Hash Blockchain</th>
            <th className="text-left text-xs font-medium text-gray-500 uppercase pb-3 pr-4">ID Miltec</th>
            <th className="text-left text-xs font-medium text-gray-500 uppercase pb-3 pr-4">Status</th>
            <th className="text-left text-xs font-medium text-gray-500 uppercase pb-3">Ação</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100">
          {records.map((b) => (
            <tr key={b.id}>
              <td className="py-3 pr-4 text-gray-700 text-xs">
                {formatDateTime(b.registeredAt)}
              </td>
              <td className="py-3 pr-4 text-gray-700 font-mono text-xs max-w-[240px] truncate" title={b.hash ?? undefined}>
                {b.hash ?? '-'}
              </td>
              <td className="py-3 pr-4 text-gray-700 text-xs font-mono">
                {b.miltecId ?? '-'}
              </td>
              <td className="py-3 pr-4">
                {b.isCurrent
                  ? <span className="flex items-center gap-1 text-green-700 text-xs font-medium"><Shield className="w-3.5 h-3.5" />Atual</span>
                  : <span className="text-gray-400 text-xs">Anterior</span>}
              </td>
              <td className="py-3">
                {b.miltecId
                  ? <a href={`http://continuus.miltecti.com.br/block/${b.hash}`} target="_blank" rel="noreferrer" className="flex items-center gap-1 text-xs text-blue-600 hover:underline"><ExternalLink className="w-3.5 h-3.5" />Ver no Blockchain</a>
                  : <span className="text-gray-400 text-xs">-</span>}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
