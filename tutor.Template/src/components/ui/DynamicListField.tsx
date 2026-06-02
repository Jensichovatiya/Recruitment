import { useState, KeyboardEvent } from 'react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { X, GripVertical, Plus } from 'lucide-react';
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
  useSortable,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

interface DynamicListFieldProps {
  value: string[];
  onChange: (value: string[]) => void;
  placeholder?: string;
  maxItems?: number;
}

function SortableItem({ id, item, onRemove }: { id: string; item: string; onRemove: (id: string) => void }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
    position: 'relative' as const,
    zIndex: isDragging ? 1 : 0,
  };

  return (
    <div ref={setNodeRef} style={style} className="flex items-center gap-2 p-2 bg-white border border-slate-200 rounded-md shadow-sm group">
      <div {...attributes} {...listeners} className="cursor-move text-slate-400 hover:text-slate-600 outline-none">
        <GripVertical className="h-4 w-4" />
      </div>
      <div className="flex-1 text-xs text-slate-800">{item}</div>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        className="h-6 w-6 text-slate-400 hover:text-red-500 hover:bg-red-50 opacity-0 group-hover:opacity-100 transition-opacity"
        onClick={() => onRemove(id)}
      >
        <X className="h-3 w-3" />
      </Button>
    </div>
  );
}

export function DynamicListField({ value = [], onChange, placeholder, maxItems = 15 }: DynamicListFieldProps) {
  const [inputValue, setInputValue] = useState('');
  const items = Array.isArray(value) ? value : [];

  const handleAdd = () => {
    const trimmed = inputValue.trim();
    if (!trimmed) return;
    
    if (items.length >= maxItems) return;
    
    // Prevent duplicates
    if (items.includes(trimmed)) {
      setInputValue('');
      return;
    }
    
    onChange([...items, trimmed]);
    setInputValue('');
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault(); // Prevent form submission
      handleAdd();
    }
  };

  const handleRemove = (itemToRemove: string) => {
    onChange(items.filter(item => item !== itemToRemove));
  };

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (over && active.id !== over.id) {
      const oldIndex = items.indexOf(active.id as string);
      const newIndex = items.indexOf(over.id as string);
      onChange(arrayMove(items, oldIndex, newIndex));
    }
  };

  return (
    <div>
      <div className="flex gap-2 mb-3">
        <Input
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={placeholder || 'Type and press Enter to add...'}
          className="h-9 text-xs flex-1"
          disabled={items.length >= maxItems}
        />
        <Button 
          type="button" 
          onClick={handleAdd} 
          disabled={!inputValue.trim() || items.length >= maxItems}
          className="h-9 px-3"
          variant="secondary"
        >
          <Plus className="h-4 w-4" />
        </Button>
      </div>
      
      {items.length > 0 && (
        <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
          <SortableContext items={items} strategy={verticalListSortingStrategy}>
            <div className="space-y-1.5">
              {items.map((item) => (
                <SortableItem key={item} id={item} item={item} onRemove={handleRemove} />
              ))}
            </div>
          </SortableContext>
        </DndContext>
      )}
      
      <div className="flex justify-between items-center mt-1.5">
        <span className="text-[10px] text-muted-foreground">Press enter to add</span>
        <span className="text-[10px] text-muted-foreground">{items.length} / {maxItems} items</span>
      </div>
    </div>
  );
}
