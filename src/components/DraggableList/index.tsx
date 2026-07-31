import { useRef, useState, useCallback } from 'react'
import { createPortal } from 'react-dom'
import type { ReactNode } from 'react'

interface DraggableListProps<T> {
  items: T[]
  onChange: (items: T[]) => void
  renderItem: (item: T, index: number, isDragging: boolean) => ReactNode
  keyExtractor: (item: T) => string | number
}

interface DragState {
  index: number
  overIndex: number
  startY: number
  offsetY: number
  currentY: number
  itemHeight: number
  itemTop: number
  itemLeft: number
  itemWidth: number
}

const GAP = 8

export function DraggableList<T>({
  items,
  onChange,
  renderItem,
  keyExtractor,
}: DraggableListProps<T>) {
  const [dragState, setDragState] = useState<DragState | null>(null)
  const [dropping, setDropping] = useState(false)
  const itemRefs = useRef<(HTMLLIElement | null)[]>([])

  const handlePointerDown = useCallback(
    (e: React.PointerEvent<HTMLLIElement>, index: number) => {
      if (e.button !== 0) return
      e.preventDefault()
      const li = itemRefs.current[index]
      if (!li) return
      const rect = li.getBoundingClientRect()
      setDropping(false)
      setDragState({
        index,
        overIndex: index,
        startY: e.clientY,
        offsetY: e.clientY - rect.top,
        currentY: e.clientY,
        itemHeight: rect.height,
        itemTop: rect.top,
        itemLeft: rect.left,
        itemWidth: rect.width,
      })
      li.setPointerCapture(e.pointerId)
    },
    [],
  )

  const handlePointerMove = useCallback(
    (e: React.PointerEvent<HTMLLIElement>, index: number) => {
      if (!dragState || dragState.index !== index) return
      const delta = e.clientY - dragState.startY
      const step = dragState.itemHeight + GAP
      const newOver = Math.max(
        0,
        Math.min(items.length - 1, dragState.index + Math.round(delta / step)),
      )
      setDragState((prev) =>
        prev ? { ...prev, currentY: e.clientY, overIndex: newOver } : null,
      )
    },
    [dragState, items.length],
  )

  const handlePointerUp = useCallback(
    (index: number) => {
      if (!dragState || dragState.index !== index) return

      if (dragState.overIndex !== dragState.index) {
        const reordered = [...items]
        const [moved] = reordered.splice(dragState.index, 1)
        reordered.splice(dragState.overIndex, 0, moved)
        onChange(reordered)
      }

      setDropping(true)
      setTimeout(() => {
        setDragState(null)
        setDropping(false)
      }, 180)
    },
    [dragState, items, onChange],
  )

  function getShift(index: number): string {
    if (!dragState) return 'none'
    const { index: dragIdx, overIndex, itemHeight } = dragState
    if (index === dragIdx) return 'none'
    const step = itemHeight + GAP
    if (dragIdx < overIndex && index > dragIdx && index <= overIndex)
      return `translateY(-${step}px)`
    if (dragIdx > overIndex && index >= overIndex && index < dragIdx)
      return `translateY(${step}px)`
    return 'none'
  }

  const ghostTop = dragState ? dragState.currentY - dragState.offsetY : 0

  return (
    <>
      <ul className="space-y-2 relative select-none">
        {items.map((item, index) => {
          const id = keyExtractor(item)
          const isDragging = dragState?.index === index

          return (
            <li
              key={id}
              ref={(el) => { itemRefs.current[index] = el }}
              onPointerDown={(e) => handlePointerDown(e, index)}
              onPointerMove={(e) => handlePointerMove(e, index)}
              onPointerUp={() => handlePointerUp(index)}
              onPointerCancel={() => { setDragState(null); setDropping(false) }}
              style={{
                transform: getShift(index),
                transition: isDragging
                  ? 'none'
                  : 'transform 200ms cubic-bezier(0.2, 0, 0, 1)',
                opacity: isDragging ? 0 : 1,
                touchAction: 'none',
                cursor: isDragging ? 'grabbing' : 'grab',
              }}
            >
              {renderItem(item, index, isDragging)}
            </li>
          )
        })}
      </ul>

      {dragState && createPortal(
        <div
          aria-hidden
          style={{
            position: 'fixed',
            top: ghostTop,
            left: dragState.itemLeft,
            width: dragState.itemWidth,
            pointerEvents: 'none',
            zIndex: 9999,
            transform: dropping ? 'scale(1)' : 'scale(1.03)',
            opacity: dropping ? 0 : 1,
            boxShadow: dropping
              ? '0 2px 8px rgba(0,0,0,0.08)'
              : '0 12px 40px rgba(0,0,0,0.15)',
            borderRadius: '0.5rem',
            transition: dropping
              ? 'opacity 180ms ease-in, transform 180ms ease-in, box-shadow 180ms ease-in'
              : 'box-shadow 120ms',
          }}
        >
          {renderItem(items[dragState.index], dragState.index, false)}
        </div>,
        document.body,
      )}
    </>
  )
}
