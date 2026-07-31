import { useState, useEffect } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { useAuthStore } from '@stores/auth.store'
import { usePermissionStore } from '@stores/permission.store'
import { authService } from '@services/auth.service'
import { ROUTES } from '@constants/routes'
import { maskCpfCnpj } from '@utils/format'
import { decodeJwtPayload } from '@utils/jwt'

export default function Login() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const { login } = useAuthStore()
  const { loadPermissions } = usePermissionStore()

  const [loginValue, setLoginValue] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [isLegacyRedirect, setIsLegacyRedirect] = useState(false)

  // Login via redirecionamento do sistema Ambiental.
  // O backend recebe o documento, gera o token e redireciona para /login?token=...&nome=...&userId=...
  useEffect(() => {
    const token = searchParams.get('token')
    const nome = searchParams.get('nome')
    const userId = searchParams.get('userId')

    if (!token || !nome || !userId) return

    setIsLegacyRedirect(true)
    setLoading(true)
    ;(async () => {
      try {
        const payload = decodeJwtPayload(token)
        login(token, {
          id: Number(userId),
          nome: decodeURIComponent(nome),
          email: (payload.email as string) ?? '',
          login: (payload.login as string) ?? '',
        })
        await loadPermissions()
        navigate(ROUTES.DASHBOARD, { replace: true })
      } catch {
        setError('Falha ao processar o acesso via redirecionamento. Faça login manualmente.')
        setIsLegacyRedirect(false)
        setLoading(false)
      }
    })()
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setLoading(true)
    try {
      const { token, usuario } = await authService.login(loginValue.replace(/\D/g, ''), password)
      login(token, usuario)
      await loadPermissions()
      navigate(ROUTES.DASHBOARD, { replace: true })
    } catch {
      setError('Login ou senha inválidos.')
    } finally {
      setLoading(false)
    }
  }

  if (isLegacyRedirect) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="bg-white/95 backdrop-blur-sm rounded-2xl shadow-xl w-full max-w-sm mx-4 p-8 text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Licenciamento Ambiental</h1>
          {error ? (
            <p className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2">{error}</p>
          ) : (
            <div className="flex flex-col items-center gap-3">
              <span className="w-8 h-8 border-4 border-green-700 border-t-transparent rounded-full animate-spin" />
              <p className="text-sm text-gray-500">Autenticando via sistema Ambiental...</p>
            </div>
          )}
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="bg-white/95 backdrop-blur-sm rounded-2xl shadow-xl w-full max-w-sm mx-4 p-8">
        <div className="mb-8 text-center">
          <h1 className="text-2xl font-bold text-gray-900">Licenciamento Ambiental</h1>
          <p className="mt-1 text-sm text-gray-500">Acesse com seu CPF/CNPJ e senha</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">CPF / CNPJ</label>
            <input
              type="text"
              required
              autoFocus
              className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
              placeholder="Digite seu CPF ou CNPJ"
              value={loginValue}
              onChange={(e) => setLoginValue(maskCpfCnpj(e.target.value))}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Senha</label>
            <input
              type="password"
              required
              className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
              placeholder="Digite sua senha"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          {error && (
            <p className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2">{error}</p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-green-700 hover:bg-green-800 disabled:bg-green-400 text-white font-semibold rounded-lg py-2.5 text-sm transition-colors flex items-center justify-center gap-2"
          >
            {loading && <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />}
            {loading ? 'Entrando...' : 'Entrar'}
          </button>
        </form>
      </div>
    </div>
  )
}
