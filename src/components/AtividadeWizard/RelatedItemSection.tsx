import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { ChevronDown, Trash2 } from 'lucide-react'
import { stripHtml } from '@utils/format'
import type { RelatedItemRow } from '@stores/atividade.store'

const MENU_MAX_HEIGHT = 240

interface RelatedItemSectionProps {
    title: string
    color?: 'blue' | 'emerald' | 'amber'
    showRequired?: boolean
    items: RelatedItemRow[]
    options: { id: number; name: string }[]
    onAdd: (item: { id: number; name: string }) => void
    onRemove: (id: number) => void
    onToggleRequired?: (id: number) => void
}

const colorAccent: Record<string, string> = {
    blue: 'border-t-[3px] border-t-blue-500',
    emerald: 'border-t-[3px] border-t-emerald-500',
    amber: 'border-t-[3px] border-t-amber-500',
}

export function RelatedItemSection({
    title,
    color = 'blue',
    showRequired = true,
    items,
    options,
    onAdd,
    onRemove,
    onToggleRequired,
}: RelatedItemSectionProps) {
    const preloadedItems = items.filter((i) => i.isPreloaded)
    const userItems = items.filter((i) => !i.isPreloaded)

    const [isOpen, setIsOpen] = useState(false)
    const triggerRef = useRef<HTMLButtonElement>(null)
    const menuRef = useRef<HTMLUListElement>(null)
    const disabled = options.length === 0

    function updateMenuPosition() {
        const rect = triggerRef.current?.getBoundingClientRect()
        const menu = menuRef.current
        if (!rect || !menu) return
        const spaceBelow = window.innerHeight - rect.bottom
        const openUpward = spaceBelow < MENU_MAX_HEIGHT && rect.top > spaceBelow
        const top = openUpward ? rect.top - Math.min(MENU_MAX_HEIGHT, rect.top - 4) - 4 : rect.bottom + 4
        menu.style.top = `${top}px`
        menu.style.left = `${rect.left}px`
        menu.style.width = `${rect.width}px`
    }

    useLayoutEffect(() => {
        if (isOpen) updateMenuPosition()
    }, [isOpen])

    useEffect(() => {
        if (!isOpen) return
        function handleClickOutside(e: MouseEvent) {
            if (
                triggerRef.current && !triggerRef.current.contains(e.target as Node) &&
                menuRef.current && !menuRef.current.contains(e.target as Node)
            ) {
                setIsOpen(false)
            }
        }
        function handleEscape(e: KeyboardEvent) {
            if (e.key === 'Escape') setIsOpen(false)
        }
        function handleReposition() {
            updateMenuPosition()
        }
        document.addEventListener('mousedown', handleClickOutside)
        document.addEventListener('keydown', handleEscape)
        window.addEventListener('resize', handleReposition)
        window.addEventListener('scroll', handleReposition, true)
        return () => {
            document.removeEventListener('mousedown', handleClickOutside)
            document.removeEventListener('keydown', handleEscape)
            window.removeEventListener('resize', handleReposition)
            window.removeEventListener('scroll', handleReposition, true)
        }
    }, [isOpen])

    function handleSelect(opt: { id: number; name: string }) {
        onAdd(opt)
        setIsOpen(false)
    }

    return (
        <div className="flex flex-col">
            <div className={`px-4 py-3 border-b border-slate-200 bg-slate-100 ${colorAccent[color]}`}>
                <p className="text-xs font-bold text-slate-600 uppercase tracking-widest">{title}</p>
            </div>

            {preloadedItems.length > 0 && (
                <>
                    <div className="flex items-center px-4 py-1.5 border-b border-slate-200 bg-slate-50">
                        <span className="flex-1 text-xs font-semibold text-blue-800">📌 Pré-configurados (não editável)</span>
                        {showRequired && <span className="w-20 text-center text-xs font-semibold text-blue-800">Obrigatório</span>}
                        <span className="w-5" />
                    </div>
                    <div className="divide-y divide-slate-100 bg-slate-50/50">
                        {preloadedItems.map((item) => (
                            <div key={`pre-${item.id}`} className="flex items-center px-4 py-2.5">
                                <span className="flex-1 text-sm text-gray-700 truncate pr-2" title={stripHtml(item.name)}>
                                    {stripHtml(item.name)}
                                </span>
                                {showRequired && (
                                    item.required
                                        ? <span className="shrink-0 w-20 text-center px-1.5 py-0.5 text-xs bg-red-50 text-red-600 border border-red-200 rounded">*</span>
                                        : <span className="shrink-0 w-20 text-center text-xs text-gray-400">—</span>
                                )}
                                <span className="w-5" />
                            </div>
                        ))}
                    </div>
                </>
            )}

            {userItems.length > 0 && (
                <>
                    <div className="flex items-center px-4 py-1.5 border-b border-slate-200 bg-slate-50">
                        <span className="flex-1 text-xs font-medium text-slate-400">Nome</span>
                        {showRequired && <span className="w-20 text-center text-xs font-medium text-slate-400">Obrigatório</span>}
                        <span className="w-5" />
                    </div>
                    <div className="divide-y divide-slate-100">
                        {userItems.map((item) => (
                            <div key={item.id} className="flex items-center px-4 py-2.5 hover:bg-slate-50 transition-colors">
                                <span className="flex-1 text-sm text-gray-700 truncate pr-2" title={stripHtml(item.name)}>
                                    {stripHtml(item.name)}
                                </span>
                                {showRequired && (
                                    <div className="w-20 flex justify-center shrink-0">
                                        <input
                                            type="checkbox"
                                            checked={item.required}
                                            onChange={() => onToggleRequired?.(item.id)}
                                            className="w-3.5 h-3.5 accent-green-600 cursor-pointer"
                                        />
                                    </div>
                                )}
                                <button
                                    onClick={() => onRemove(item.id)}
                                    className="w-5 flex justify-end text-gray-300 hover:text-red-500 transition-colors cursor-pointer shrink-0"
                                >
                                    <Trash2 className="w-3.5 h-3.5" />
                                </button>
                            </div>
                        ))}
                    </div>
                </>
            )}

            {preloadedItems.length === 0 && userItems.length === 0 && (
                <div className="flex items-center px-4 py-1.5 border-b border-slate-200 bg-slate-50">
                    <span className="flex-1 text-xs font-medium text-slate-400">Nome</span>
                    {showRequired && <span className="w-20 text-center text-xs font-medium text-slate-400">Obrigatório</span>}
                    <span className="w-5" />
                </div>
            )}

            <div
                className={`flex-1 divide-y divide-slate-100 ${preloadedItems.length === 0 && userItems.length === 0 ? 'min-h-[5rem]' : ''
                    }`}
            >
                {preloadedItems.length === 0 && userItems.length === 0 && (
                    <p className="text-sm text-gray-400 px-4 py-5 italic">Nenhum item adicionado.</p>
                )}
            </div>

            <div className="border-t border-slate-200 px-4 py-3 bg-slate-50">
                <button
                    ref={triggerRef}
                    type="button"
                    role="combobox"
                    aria-haspopup="listbox"
                    aria-expanded={isOpen}
                    disabled={disabled}
                    onClick={() => setIsOpen((v) => !v)}
                    className="w-full flex items-center justify-between gap-2 px-2 py-1.5 text-sm border border-slate-200 rounded focus:outline-none focus:ring-1 focus:ring-green-300 bg-white disabled:bg-gray-50 disabled:text-gray-400 disabled:cursor-not-allowed cursor-pointer"
                >
                    <span className="flex-1 min-w-0 truncate text-left text-gray-500">
                        {disabled ? '—' : 'Adicionar...'}
                    </span>
                    <ChevronDown className="w-3.5 h-3.5 shrink-0 text-gray-400" />
                </button>

                {isOpen && !disabled && createPortal(
                    <ul
                        ref={menuRef}
                        role="listbox"
                        className="fixed z-50 max-h-60 overflow-y-auto border border-slate-200 rounded bg-white shadow-lg"
                    >
                        {options.map((o) => (
                            <li key={o.id} role="option" aria-selected={false}>
                                <button
                                    type="button"
                                    title={stripHtml(o.name)}
                                    onClick={() => handleSelect(o)}
                                    className="w-full px-2 py-1.5 text-sm text-left text-gray-700 truncate hover:bg-green-50 focus:outline-none focus:bg-green-50 cursor-pointer"
                                >
                                    {stripHtml(o.name)}
                                </button>
                            </li>
                        ))}
                    </ul>,
                    document.body
                )}
            </div>
        </div>
    )
}
