import { Link } from 'react-router-dom'

export default function NotFound() {
  return (
    <div className="content-area p-3 sm:p-4 lg:p-6 rounded-lg flex flex-col items-center justify-center py-20">
      <p className="text-8xl font-bold text-green-600">404</p>
      <h1 className="mt-4 text-xl font-bold text-gray-900">Página não encontrada</h1>
      <p className="mt-2 text-sm text-gray-500">A rota que você acessou não existe.</p>
      <Link
        to="/"
        className="mt-6 px-4 py-2 bg-green-600 text-white text-sm rounded-lg hover:bg-green-700 transition-colors"
      >
        Voltar ao Painel
      </Link>
    </div>
  )
}
