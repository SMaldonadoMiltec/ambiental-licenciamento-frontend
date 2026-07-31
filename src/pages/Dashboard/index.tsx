export default function Dashboard() {
  return (
    <div className="content-area p-3 sm:p-4 lg:p-6 rounded-lg">
      <div className="page-header mb-6">
        Licenciamento Ambiental
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <div className="stat-card p-4 rounded-xl">
          <p className="text-sm text-gray-500">Total de Processos</p>
          <p className="text-2xl font-bold text-gray-900 mt-1">0</p>
        </div>
        <div className="stat-card p-4 rounded-xl">
          <p className="text-sm text-gray-500">Em Andamento</p>
          <p className="text-2xl font-bold text-gray-900 mt-1">0</p>
        </div>
        <div className="stat-card p-4 rounded-xl">
          <p className="text-sm text-gray-500">Concluídos</p>
          <p className="text-2xl font-bold text-gray-900 mt-1">0</p>
        </div>
      </div>

      <p className="text-sm text-gray-400 text-center py-8">
        Nenhum registro adicionado.
      </p>
    </div>
  )
}
