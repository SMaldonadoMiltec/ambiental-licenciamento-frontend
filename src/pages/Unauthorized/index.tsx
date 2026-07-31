import { useNavigate } from 'react-router-dom'

export default function Unauthorized() {
  const navigate = useNavigate()

  return (
    <div className="min-h-screen flex flex-col items-center justify-center">
      <div className="bg-white/90 backdrop-blur-sm rounded-2xl px-12 py-10 flex flex-col items-center shadow-lg">
        <p className="text-8xl font-bold text-red-500">403</p>
        <h1 className="mt-4 text-xl font-bold text-gray-900">Acesso não autorizado</h1>
        <p className="mt-2 text-sm text-gray-500">Você não tem permissão para acessar este sistema.</p>
        <div className="mt-6 flex gap-3">
          <button
            onClick={() => navigate(-1)}
            className="px-5 py-2 bg-gray-200 hover:bg-gray-300 text-gray-800 text-sm font-semibold rounded-lg transition-colors"
          >
            Voltar
          </button>
          <button
            onClick={() => { window.location.href = import.meta.env.VITE_PORTAL_URL }}
            className="px-5 py-2 bg-green-700 hover:bg-green-800 text-white text-sm font-semibold rounded-lg transition-colors"
          >
            Ir para o portal
          </button>
        </div>
      </div>
    </div>
  )
}
