import { useState, type ReactNode } from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import treeIcon from '@assets/svg/tree_icon_menu.svg'
import arrowIcon from '@assets/svg/arrow.svg'
import { usePermissionStore } from '@stores/permission.store'
import type { MenuNode } from '@services/permission.service'
import type { SidebarProps } from '@interfaces/components/sidebar.interface'
import { MENU_ROUTES } from '@constants/menuRoutes'

const navClass = ({ isActive }: { isActive: boolean }) =>
  `nav-item flex items-center gap-3 px-3 py-3 rounded-lg text-sm transition-colors ${isActive ? 'active font-medium text-gray-700' : 'text-gray-600'}`

const subNavClass = ({ isActive }: { isActive: boolean }) =>
  `nav-item flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors ${isActive ? 'active font-medium text-green-700 bg-green-50' : 'text-gray-600 hover:bg-gray-50'}`

// Um nó é ativo se sua rota (folha) ou a de algum descendente (grupo) corresponde à URL atual.
function isNodeActive(node: MenuNode, pathname: string): boolean {
  if (node.children.length === 0) {
    const route = node.path ? MENU_ROUTES[node.path] : undefined
    return !!route && pathname.startsWith(route)
  }
  return node.children.some((child) => isNodeActive(child, pathname))
}

function collectActiveGroupIds(nodes: MenuNode[], pathname: string, activeIds: Set<number>) {
  for (const node of nodes) {
    if (node.children.length > 0) {
      collectActiveGroupIds(node.children, pathname, activeIds)
      if (isNodeActive(node, pathname)) activeIds.add(node.id)
    }
  }
}

export function Sidebar({ sidebarOpen, setSidebarOpen }: SidebarProps) {
  const location = useLocation()
  const menu = usePermissionStore((s) => s.menu)

  const [openGroups, setOpenGroups] = useState<Set<number>>(() => {
    const activeIds = new Set<number>()
    collectActiveGroupIds(menu, location.pathname, activeIds)
    return activeIds
  })

  const toggleGroup = (id: number) =>
    setOpenGroups((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })

  const renderNode = (node: MenuNode, depth: number): ReactNode => {
    if (node.children.length === 0) {
      const route = node.path ? MENU_ROUTES[node.path] : undefined
      if (!route) return null

      return (
        <NavLink key={node.id} to={route} className={depth === 0 ? navClass : subNavClass}>
          <img src={treeIcon} className="w-4 h-4" alt="" />
          {node.name}
        </NavLink>
      )
    }

    const children = node.children
      .map((child) => renderNode(child, depth + 1))
      .filter(Boolean)

    if (children.length === 0) return null

    const isOpen = openGroups.has(node.id)
    const isActive = isNodeActive(node, location.pathname)

    return (
      <div key={node.id} className="rounded-lg">
        <button
          onClick={() => toggleGroup(node.id)}
          className={`nav-item w-full flex items-center gap-3 px-3 py-3 text-sm font-semibold rounded-lg transition-colors cursor-pointer ${isActive ? 'active text-green-700 bg-green-100' : 'text-gray-700 hover:bg-green-50'}`}
        >
          <img src={arrowIcon} className={`w-4 h-4 transition-transform duration-200 ${isOpen ? 'rotate-90' : ''}`} alt="" />
          {node.name}
        </button>
        {isOpen && <div className="px-2 py-1.5 space-y-0.5">{children}</div>}
      </div>
    )
  }

  return (
    <>
      {sidebarOpen && <div className="lg:hidden fixed inset-0 bg-black/50 z-40" onClick={() => setSidebarOpen(false)} />}

      <div className={`sidebar-nav shadow-lg shrink-0 w-72 sm:w-80 ${sidebarOpen ? 'sidebar-open' : ''}`}>
        <div className="flex flex-col h-[calc(100vh-80px)] sticky top-4">

          <div className="flex items-center px-6 py-4 border-b border-gray-200">
            <div className="flex items-center gap-3">
              <p className="text-sm font-semibold text-gray-800">Sistema</p>
              <span className="px-2 py-0.5 text-xs font-medium bg-green-100 text-green-700 rounded">v1.0.1</span>
            </div>
          </div>

          <nav className="flex-1 px-4 py-6 space-y-1 overflow-y-auto">
            {menu.map((node) => renderNode(node, 0))}
          </nav>

        </div>
      </div>
    </>
  )
}
