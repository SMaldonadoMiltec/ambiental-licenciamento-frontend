import { RouterProvider } from 'react-router-dom'
import { ToastContainer } from 'react-toastify'
import { router } from './router'
import { useAuthStore } from '@stores/auth.store'
import './index.css'

// Processa redirecionamento do sistema Ambiental antes do React montar.
// O backend gera o JWT e redireciona para /?token=...&nome=...&userId=...
// Ao chamar login() aqui, o ProtectedRoute já vê isAuthenticated=true no primeiro render.
;(function processLegacyRedirect() {
  const params = new URLSearchParams(window.location.search)
  const token = params.get('token')
  const nome = params.get('nome')
  const userId = params.get('userId')
  if (!token || !nome || !userId) return
  try {
    const payload = JSON.parse(atob(token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')))
    useAuthStore.getState().login(token, {
      id: Number(userId),
      nome: decodeURIComponent(nome),
      email: payload.email ?? '',
      login: payload.login ?? '',
    })
    window.history.replaceState({}, '', window.location.pathname)
  } catch {
    // token inválido — usuário verá a tela de login normalmente
  }
})()

export default function App() {
  return (
    <>
      <RouterProvider router={router} />
      <ToastContainer position="top-right" autoClose={4000} hideProgressBar={false} closeOnClick pauseOnHover />
    </>
  )
}
