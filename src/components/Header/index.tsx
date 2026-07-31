import { Menu, X, LogOut, Bell, User } from 'lucide-react'
import iconHome from '@assets/svg/icon_home.svg'
import type { HeaderProps } from '@interfaces/components/header.interface'
import { useAuthStore } from '@stores/auth.store'

export function Header({ sidebarOpen, setSidebarOpen }: HeaderProps) {
  const { usuario, logout } = useAuthStore()

  const handleLogout = () => {
    logout()
    window.close()
    window.location.href = import.meta.env.VITE_PORTAL_URL
  }

  return (
    <header className="dark-header shrink-0">
      <div className="px-4 sm:px-6 py-4 flex justify-between items-center">

        <div className="flex items-center gap-4">
          <button
            className="lg:hidden p-2 text-white"
            onClick={() => setSidebarOpen(!sidebarOpen)}
            aria-label="Abrir menu"
          >
            {sidebarOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>

          <img src={`${import.meta.env.BASE_URL}logo.png`} alt="Licenciamento Ambiental" className="h-10 object-contain" />

          <a
            href="#dashboard"
            className="flex items-center gap-1.5 px-3 py-1.5 text-sm text-gray-300 hover:text-white transition-colors"
          >
            <img src={iconHome} alt="" className="w-5 h-5" />
            <span>Painel</span>
          </a>
        </div>

        <div className="flex items-center gap-3">
          <button className="p-2 text-gray-400 hover:text-white transition-colors">
            <Bell className="w-5 h-5" />
          </button>
          <div className="flex items-center gap-2 text-gray-300">
            <User className="w-5 h-5" />
            <span className="hidden sm:block text-sm">{usuario?.nome ?? 'Usuário'}</span>
          </div>
          <button
            onClick={handleLogout}
            className="flex items-center gap-1 px-3 py-1.5 text-sm text-gray-300 hover:text-white transition-colors"
          >
            <LogOut className="w-4 h-4" />
            <span className="hidden sm:block">Sair</span>
          </button>
        </div>

      </div>
    </header>
  )
}

