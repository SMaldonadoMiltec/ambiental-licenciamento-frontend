import { useState } from 'react'
import { Outlet } from 'react-router-dom'
import { Header } from '@components/Header'
import { Sidebar } from '@components/Sidebar'

export default function MainLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false)

  return (
    <div className="min-h-screen flex flex-col">

      <Header sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} />

      <div className="flex-1 flex p-3 sm:p-6">
        <div className="dashboard-container flex gap-4 lg:gap-6 w-full mx-auto px-2 sm:px-4 lg:px-8">

          <Sidebar sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} />

          <div className="flex-1 flex flex-col min-w-0">
            <main className="flex-1">
              <Outlet />
            </main>
          </div>

        </div>
      </div>

    </div>
  )
}
