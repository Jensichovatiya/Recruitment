import * as React from 'react'
import { cn } from '@/lib/utils'
import { Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { ScrollArea } from '@/components/ui/scroll-area'

export interface KanbanItem {
  id: string
  [key: string]: unknown
}

export interface KanbanColumn<T extends KanbanItem> {
  id: string
  title: string
  color?: string
  items: T[]
  metadata?: Record<string, unknown>
}

export interface KanbanProps<T extends KanbanItem> {
  columns: KanbanColumn<T>[]
  renderCard: (item: T, column: KanbanColumn<T>) => React.ReactNode
  onMove?: (itemId: string, fromColumnId: string, toColumnId: string) => void
  onAddCard?: (columnId: string) => void
  columnHeaderContent?: (column: KanbanColumn<T>) => React.ReactNode
  className?: string
}

const COLUMN_COLORS: Record<string, string> = {
  blue: 'bg-blue-500',
  green: 'bg-green-500',
  yellow: 'bg-yellow-500',
  orange: 'bg-orange-500',
  red: 'bg-red-500',
  purple: 'bg-purple-500',
  pink: 'bg-pink-500',
  indigo: 'bg-indigo-500',
  teal: 'bg-teal-500',
  gray: 'bg-gray-500',
}

export function KanbanBoard<T extends KanbanItem>({
  columns,
  renderCard,
  onMove,
  onAddCard,
  columnHeaderContent,
  className,
}: KanbanProps<T>) {
  const [draggingId, setDraggingId] = React.useState<string | null>(null)
  const [draggingFrom, setDraggingFrom] = React.useState<string | null>(null)
  const [overColumn, setOverColumn] = React.useState<string | null>(null)

  const handleDragStart = (e: React.DragEvent, itemId: string, columnId: string) => {
    setDraggingId(itemId)
    setDraggingFrom(columnId)
    e.dataTransfer.effectAllowed = 'move'
    e.dataTransfer.setData('text/plain', itemId)
  }

  const handleDragOver = (e: React.DragEvent, columnId: string) => {
    e.preventDefault()
    e.dataTransfer.dropEffect = 'move'
    setOverColumn(columnId)
  }

  const handleDragLeave = () => {
    setOverColumn(null)
  }

  const handleDrop = (e: React.DragEvent, toColumnId: string) => {
    e.preventDefault()
    const itemId = e.dataTransfer.getData('text/plain')
    if (itemId && draggingFrom && draggingFrom !== toColumnId && onMove) {
      onMove(itemId, draggingFrom, toColumnId)
    }
    setDraggingId(null)
    setDraggingFrom(null)
    setOverColumn(null)
  }

  const handleDragEnd = () => {
    setDraggingId(null)
    setDraggingFrom(null)
    setOverColumn(null)
  }

  return (
    <div className={cn('flex gap-4 overflow-x-auto pb-4', className)}>
      {columns.map((column) => {
        const colorClass = column.color ? COLUMN_COLORS[column.color] ?? 'bg-primary' : 'bg-primary'
        const isOver = overColumn === column.id
        return (
          <div
            key={column.id}
            className={cn(
              'flex flex-col w-72 shrink-0 rounded-xl border bg-muted/40 transition-colors',
              isOver && 'bg-muted/80 border-primary/50'
            )}
            onDragOver={(e) => handleDragOver(e, column.id)}
            onDragLeave={handleDragLeave}
            onDrop={(e) => handleDrop(e, column.id)}
          >
            {/* Column Header */}
            <div className="flex items-center justify-between px-3 pt-3 pb-2">
              <div className="flex items-center gap-2 min-w-0">
                <div className={cn('h-2.5 w-2.5 rounded-full shrink-0', colorClass)} />
                <span className="font-semibold text-sm truncate">{column.title}</span>
                <Badge variant="secondary" className="text-xs shrink-0">
                  {column.items.length}
                </Badge>
              </div>
              {columnHeaderContent && (
                <div className="shrink-0">{columnHeaderContent(column)}</div>
              )}
            </div>

            {/* Cards */}
            <ScrollArea className="flex-1 px-2">
              <div className="space-y-2 pb-2">
                {column.items.map((item) => (
                  <div
                    key={item.id}
                    draggable
                    onDragStart={(e) => handleDragStart(e, item.id, column.id)}
                    onDragEnd={handleDragEnd}
                    className={cn(
                      'cursor-grab active:cursor-grabbing rounded-lg transition-opacity',
                      draggingId === item.id && 'opacity-40'
                    )}
                  >
                    {renderCard(item, column)}
                  </div>
                ))}
                {column.items.length === 0 && (
                  <div className="flex items-center justify-center h-16 text-xs text-muted-foreground border border-dashed rounded-lg">
                    Drop cards here
                  </div>
                )}
              </div>
            </ScrollArea>

            {/* Add Card Button */}
            {onAddCard && (
              <div className="px-2 pb-2 pt-1">
                <Button
                  variant="ghost"
                  size="sm"
                  className="w-full justify-start text-muted-foreground hover:text-foreground"
                  onClick={() => onAddCard(column.id)}
                >
                  <Plus className="h-4 w-4 mr-1" />
                  Add card
                </Button>
              </div>
            )}
          </div>
        )
      })}
    </div>
  )
}

