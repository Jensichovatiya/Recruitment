/**
 * FormBuilder — A drag-and-drop form builder component.
 *
 * Features:
 *  - Drag field types from the right palette onto the form canvas
 *  - Reorder fields within the canvas via drag-and-drop
 *  - Click a field to configure it (label, placeholder, required, options, width)
 *  - Suggested quick-add fields
 *  - Preview / Save / Cancel actions
 *  - Fully controlled via value/onChange props
 */
import * as React from 'react'
import {
  DndContext,
  DragOverlay,
  useSensor,
  useSensors,
  PointerSensor,
  useDroppable,
  type DragStartEvent,
  type DragEndEvent,
} from '@dnd-kit/core'
import {
  SortableContext,
  verticalListSortingStrategy,
  useSortable,
  arrayMove,
} from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Separator } from '@/components/ui/separator'
import { Switch } from '@/components/ui/switch'
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from '@/components/ui/select'
import {
  GripVertical, Trash2, Plus, Upload, Eye,
  FileText, Pencil, MessageSquare, CheckCircle2, ChevronDown,
  Link as LinkIcon, Type, Hash, Calendar, Mail, Phone,
  Users, MapPin, Building2,
} from 'lucide-react'

/* ══════════════════════════════════════════════════════════════════════════
   Types
   ══════════════════════════════════════════════════════════════════════════ */

export interface FormFieldDef {
  id: string
  type: 'text' | 'email' | 'phone' | 'textarea' | 'select' | 'radio' | 'checkbox' | 'file' | 'date' | 'number' | 'paragraph' | 'hyperlink'
  label: string
  required: boolean
  placeholder?: string
  options?: string[]
  colSpan?: 1 | 2
}

export interface FieldTypeDef {
  type: FormFieldDef['type']
  label: string
  icon: React.ComponentType<{ className?: string }>
}

export interface SuggestedFieldDef {
  label: string
  type: FormFieldDef['type']
  icon: React.ComponentType<{ className?: string }>
  options?: string[]
}

export interface FormBuilderProps {
  /** Current form fields */
  value: FormFieldDef[]
  /** Called when fields change */
  onChange: (fields: FormFieldDef[]) => void
  /** Field types shown in the palette */
  fieldTypes?: FieldTypeDef[]
  /** Quick-add suggested fields */
  suggestedFields?: SuggestedFieldDef[]
  /** Called when Save is clicked */
  onSave?: (fields: FormFieldDef[]) => void
  /** Called when Preview is clicked */
  onPreview?: (fields: FormFieldDef[]) => void
  /** Title shown above the form */
  title?: string
  className?: string
}

/* ══════════════════════════════════════════════════════════════════════════
   Defaults
   ══════════════════════════════════════════════════════════════════════════ */

const DEFAULT_FIELD_TYPES: FieldTypeDef[] = [
  { type: 'paragraph', label: 'Paragraph', icon: Type },
  { type: 'text', label: 'Form Field', icon: Pencil },
  { type: 'textarea', label: 'Text Area', icon: MessageSquare },
  { type: 'radio', label: 'Radio Button', icon: CheckCircle2 },
  { type: 'checkbox', label: 'Checkbox', icon: CheckCircle2 },
  { type: 'select', label: 'Dropdown', icon: ChevronDown },
  { type: 'hyperlink', label: 'Hyperlink', icon: LinkIcon },
]

const DEFAULT_SUGGESTED: SuggestedFieldDef[] = [
  { label: 'Full Name', type: 'text', icon: Users },
  { label: 'Gender', type: 'radio', icon: Users, options: ['Male', 'Female', 'Other'] },
  { label: 'Date of Birth', type: 'date', icon: Calendar },
  { label: 'Phone', type: 'phone', icon: Phone },
  { label: 'Email', type: 'email', icon: Mail },
  { label: 'City', type: 'text', icon: Building2 },
]

/* ══════════════════════════════════════════════════════════════════════════
   Field renderer — shows a live preview of each field type
   ══════════════════════════════════════════════════════════════════════════ */

function FieldPreview({ field }: { field: FormFieldDef }) {
  switch (field.type) {
    case 'file':
      return (
        <div className="flex flex-col items-center justify-center rounded-md border-2 border-dashed py-6 px-4 text-center">
          <Upload className="h-6 w-6 text-muted-foreground mb-1.5" />
          <p className="text-xs text-muted-foreground">
            Drag & drop file or <span className="font-semibold text-foreground underline">browse file</span>
          </p>
          <p className="text-[10px] text-muted-foreground mt-0.5">Max size 10Mb</p>
        </div>
      )
    case 'textarea':
      return <Textarea placeholder={field.placeholder} rows={2} className="resize-none pointer-events-none" tabIndex={-1} />
    case 'select':
      return (
        <Select>
          <SelectTrigger className="pointer-events-none"><SelectValue placeholder={field.placeholder || 'Select...'} /></SelectTrigger>
        </Select>
      )
    case 'phone':
      return (
        <div className="flex gap-2">
          <div className="flex items-center gap-1 rounded-md border px-2.5 h-9 text-sm text-muted-foreground shrink-0 select-none">
            🇮🇳 (+91) ▾
          </div>
          <Input placeholder={field.placeholder} className="flex-1 pointer-events-none" tabIndex={-1} />
        </div>
      )
    case 'radio':
      return (
        <div className="flex flex-wrap gap-x-4 gap-y-1.5">
          {(field.options?.length ? field.options : ['Option 1', 'Option 2']).map((o) => (
            <label key={o} className="flex items-center gap-1.5 text-sm text-muted-foreground select-none">
              <div className="h-4 w-4 rounded-full border-2 border-muted-foreground/40 shrink-0" />
              {o}
            </label>
          ))}
        </div>
      )
    case 'checkbox':
      return (
        <div className="flex flex-wrap gap-x-4 gap-y-1.5">
          {(field.options?.length ? field.options : ['Option 1', 'Option 2']).map((o) => (
            <label key={o} className="flex items-center gap-1.5 text-sm text-muted-foreground select-none">
              <div className="h-4 w-4 rounded-sm border-2 border-muted-foreground/40 shrink-0" />
              {o}
            </label>
          ))}
        </div>
      )
    case 'paragraph':
      return <div className="rounded-md bg-muted/40 px-3 py-2 text-sm text-muted-foreground">{field.placeholder || 'Section text...'}</div>
    case 'date':
      return <Input type="date" className="pointer-events-none" tabIndex={-1} />
    case 'number':
      return <Input type="number" placeholder={field.placeholder} className="pointer-events-none" tabIndex={-1} />
    default:
      return <Input type={field.type === 'email' ? 'email' : 'text'} placeholder={field.placeholder} className="pointer-events-none" tabIndex={-1} />
  }
}

/* ══════════════════════════════════════════════════════════════════════════
   Sortable field card (inside the canvas)
   ══════════════════════════════════════════════════════════════════════════ */

function SortableField({ field, isSelected, onSelect, onRemove }: {
  field: FormFieldDef; isSelected: boolean; onSelect: () => void; onRemove: () => void
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: field.id,
    data: { origin: 'canvas' },
  })
  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.3 : 1,
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={cn(
        'relative group rounded-lg p-3 transition-all cursor-pointer',
        field.colSpan === 2 ? 'col-span-2' : 'col-span-1',
        isSelected ? 'ring-2 ring-primary bg-primary/5' : 'hover:bg-muted/50',
      )}
      onClick={onSelect}
    >
      {/* Drag handle */}
      <div {...attributes} {...listeners}
        className="absolute top-3 left-1 cursor-grab active:cursor-grabbing opacity-0 group-hover:opacity-100 transition-opacity p-0.5 rounded hover:bg-muted">
        <GripVertical className="h-3.5 w-3.5 text-muted-foreground" />
      </div>

      <div className="pl-5 space-y-1.5">
        <Label className="text-sm select-none">
          {field.label}
          {field.required && <span className="text-destructive ml-0.5">*</span>}
        </Label>
        <FieldPreview field={field} />
      </div>

      {/* Delete button */}
      <button onClick={(e) => { e.stopPropagation(); onRemove() }}
        className="absolute -top-1.5 -right-1.5 hidden group-hover:flex h-5 w-5 items-center justify-center rounded-full bg-destructive text-white shadow-sm">
        <Trash2 className="h-3 w-3" />
      </button>
    </div>
  )
}

/* ══════════════════════════════════════════════════════════════════════════
   Draggable palette item (in the sidebar — drags into canvas)
   ══════════════════════════════════════════════════════════════════════════ */

function DraggablePaletteItem({ fieldType }: { fieldType: FieldTypeDef }) {
  const { attributes, listeners, setNodeRef, isDragging } = useSortable({
    id: `palette-${fieldType.type}-${fieldType.label}`,
    data: { origin: 'palette', fieldType },
  })
  const Icon = fieldType.icon

  return (
    <div
      ref={setNodeRef}
      {...attributes}
      {...listeners}
      className={cn(
        'flex items-center gap-2 rounded-md border px-2.5 py-2 text-xs cursor-grab active:cursor-grabbing transition-colors',
        'hover:bg-muted hover:border-primary/30',
        isDragging && 'opacity-40',
      )}
    >
      <Icon className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
      {fieldType.label}
    </div>
  )
}

/* ══════════════════════════════════════════════════════════════════════════
   Droppable canvas wrapper
   ══════════════════════════════════════════════════════════════════════════ */

function DroppableCanvas({ children, isOver }: { children: React.ReactNode; isOver: boolean }) {
  const { setNodeRef } = useDroppable({ id: 'form-canvas' })
  return (
    <div
      ref={setNodeRef}
      className={cn(
        'min-h-[300px] rounded-lg transition-colors p-1',
        isOver && 'bg-primary/5 ring-2 ring-primary/20 ring-dashed',
      )}
    >
      {children}
    </div>
  )
}

/* ══════════════════════════════════════════════════════════════════════════
   Drag overlay
   ══════════════════════════════════════════════════════════════════════════ */

function OverlayContent({ field, paletteLabel }: { field?: FormFieldDef; paletteLabel?: string }) {
  if (field) {
    return (
      <div className="rounded-lg border bg-background p-3 shadow-lg opacity-95 w-[260px]">
        <Label className="text-sm">{field.label}{field.required && <span className="text-destructive ml-0.5">*</span>}</Label>
        <div className="mt-1.5"><Input placeholder={field.placeholder || ''} className="pointer-events-none" tabIndex={-1} /></div>
      </div>
    )
  }
  if (paletteLabel) {
    return (
      <div className="rounded-lg border bg-background px-4 py-2.5 shadow-lg opacity-95 text-sm font-medium flex items-center gap-2">
        <Plus className="h-4 w-4 text-primary" />
        {paletteLabel}
      </div>
    )
  }
  return null
}

/* ══════════════════════════════════════════════════════════════════════════
   Field type description text
   ══════════════════════════════════════════════════════════════════════════ */

function fieldDescription(type: string): string {
  const map: Record<string, string> = {
    text: 'A single-line text input field.',
    email: 'An email address input with validation.',
    phone: 'A phone number input with country code selector.',
    textarea: 'A multi-line text area for longer responses.',
    select: 'A dropdown menu where the respondent selects one option.',
    radio: 'Ask a question, the respondent chooses from the options provided.',
    checkbox: 'Allow the respondent to select multiple options.',
    file: 'Allow the respondent to upload a file attachment.',
    date: 'A date picker input field.',
    number: 'A numeric input field.',
    paragraph: 'A section heading or descriptive text block.',
    hyperlink: 'A URL / link input field.',
  }
  return map[type] || ''
}

/* ══════════════════════════════════════════════════════════════════════════
   FormBuilder — main component
   ══════════════════════════════════════════════════════════════════════════ */

export function FormBuilder({
  value,
  onChange,
  fieldTypes = DEFAULT_FIELD_TYPES,
  suggestedFields = DEFAULT_SUGGESTED,
  onSave,
  onPreview,
  title = 'Customize your application form',
  className,
}: FormBuilderProps) {
  const [selectedId, setSelectedId] = React.useState<string | null>(null)
  const [activeId, setActiveId] = React.useState<string | null>(null)
  const [activePalette, setActivePalette] = React.useState<string | null>(null)
  const [isOverCanvas, setIsOverCanvas] = React.useState(false)

  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 5 } }))
  const selectedField = value.find((f) => f.id === selectedId) || null

  /* helpers */
  const addField = React.useCallback((label: string, type: FormFieldDef['type'], options?: string[]) => {
    const f: FormFieldDef = {
      id: `f${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      type,
      label,
      required: false,
      placeholder: type === 'file' || type === 'paragraph' ? '' : `Enter ${label.toLowerCase()}...`,
      colSpan: ['textarea', 'file', 'paragraph'].includes(type) ? 2 : 1,
      options,
    }
    onChange([...value, f])
    setSelectedId(f.id)
  }, [value, onChange])

  const removeField = React.useCallback((id: string) => {
    onChange(value.filter((f) => f.id !== id))
    if (selectedId === id) setSelectedId(null)
  }, [value, onChange, selectedId])

  const updateField = React.useCallback((id: string, patch: Partial<FormFieldDef>) => {
    onChange(value.map((f) => f.id === id ? { ...f, ...patch } : f))
  }, [value, onChange])

  /* dnd handlers */
  const handleDragStart = (event: DragStartEvent) => {
    const origin = event.active.data.current?.origin
    if (origin === 'palette') {
      setActivePalette(event.active.data.current?.fieldType?.label || null)
      setActiveId(null)
    } else {
      setActiveId(event.active.id as string)
      setActivePalette(null)
    }
  }

  const handleDragOver = (event: any) => {
    const { over } = event
    setIsOverCanvas(over?.id === 'form-canvas' || value.some((f) => f.id === over?.id))
  }

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event
    setActiveId(null)
    setActivePalette(null)
    setIsOverCanvas(false)

    if (!over) return

    const origin = active.data.current?.origin

    /* Palette → Canvas: create a new field */
    if (origin === 'palette') {
      const isOverCanvas = over.id === 'form-canvas' || value.some((f) => f.id === over.id)
      if (isOverCanvas) {
        const ft = active.data.current?.fieldType as FieldTypeDef
        if (ft) addField(ft.label, ft.type)
      }
      return
    }

    /* Canvas → Canvas: reorder */
    if (active.id !== over.id) {
      const oldIdx = value.findIndex((f) => f.id === active.id)
      const newIdx = value.findIndex((f) => f.id === over.id)
      if (oldIdx !== -1 && newIdx !== -1) {
        onChange(arrayMove(value, oldIdx, newIdx))
      }
    }
  }

  const activeField = activeId ? value.find((f) => f.id === activeId) : undefined

  // all sortable ids: canvas fields + palette items
  const allIds = [
    ...value.map((f) => f.id),
    ...fieldTypes.map((ft) => `palette-${ft.type}-${ft.label}`),
  ]

  return (
    <div className={cn('space-y-4', className)}>
      {/* Header */}
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold">{title}</h3>
        <div className="flex gap-2">
          {onPreview && <Button variant="outline" size="sm" onClick={() => onPreview(value)}><Eye className="mr-2 h-4 w-4" />Preview</Button>}
          <Button variant="outline" size="sm">Cancel</Button>
          {onSave && <Button size="sm" onClick={() => onSave(value)}>Save</Button>}
        </div>
      </div>

      <DndContext sensors={sensors} onDragStart={handleDragStart} onDragOver={handleDragOver} onDragEnd={handleDragEnd}>
        <div className="grid gap-6 lg:grid-cols-3">
          {/* ── Left: Form Canvas ── */}
          <div className="lg:col-span-2">
            <Card>
              <CardContent className="p-5">
                <DroppableCanvas isOver={isOverCanvas && !!activePalette}>
                  <SortableContext items={value.map((f) => f.id)} strategy={verticalListSortingStrategy}>
                    <div className="grid grid-cols-2 gap-3">
                      {value.map((field) => (
                        <SortableField
                          key={field.id}
                          field={field}
                          isSelected={selectedId === field.id}
                          onSelect={() => setSelectedId(field.id)}
                          onRemove={() => removeField(field.id)}
                        />
                      ))}
                    </div>
                  </SortableContext>

                  {value.length === 0 && (
                    <div className="flex flex-col items-center justify-center rounded-lg border-2 border-dashed py-16 text-center">
                      <Upload className="h-10 w-10 text-muted-foreground/30 mb-3" />
                      <p className="text-sm font-medium text-muted-foreground">Drop fields here to build your form</p>
                      <p className="text-xs text-muted-foreground mt-1">Drag from the palette on the right, or click to add</p>
                    </div>
                  )}
                </DroppableCanvas>
              </CardContent>
            </Card>
          </div>

          {/* ── Right: Configure Panel ── */}
          <div className="space-y-4">
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm">Configure</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Add Group */}
                <Button variant="outline" size="sm" className="w-full" onClick={() => addField('Section Title', 'paragraph')}>
                  <Plus className="mr-2 h-4 w-4" />Add Group Field
                </Button>

                <Separator />

                {/* Field palette — draggable */}
                <div>
                  <p className="text-xs font-semibold mb-2">Drag & Drop Field</p>
                  <div className="grid grid-cols-2 gap-2">
                    {fieldTypes.map((ft) => (
                      <DraggablePaletteItem key={`${ft.type}-${ft.label}`} fieldType={ft} />
                    ))}
                  </div>
                </div>

                <Separator />

                {/* Field settings */}
                {selectedField ? (
                  <div className="space-y-3">
                    <p className="text-xs font-semibold">Field Settings</p>
                    <div className="rounded-md border p-3 space-y-3">
                      <div className="space-y-1.5">
                        <Label className="text-xs">Label</Label>
                        <Input value={selectedField.label} onChange={(e) => updateField(selectedField.id, { label: e.target.value })} className="h-8 text-xs" />
                      </div>
                      <div className="space-y-1.5">
                        <Label className="text-xs">Placeholder</Label>
                        <Input value={selectedField.placeholder || ''} onChange={(e) => updateField(selectedField.id, { placeholder: e.target.value })} className="h-8 text-xs" />
                      </div>
                      {['radio', 'checkbox', 'select'].includes(selectedField.type) && (
                        <div className="space-y-1.5">
                          <Label className="text-xs">Options (comma-separated)</Label>
                          <Input
                            value={(selectedField.options || []).join(', ')}
                            onChange={(e) => updateField(selectedField.id, { options: e.target.value.split(',').map((s) => s.trim()).filter(Boolean) })}
                            className="h-8 text-xs" placeholder="Option 1, Option 2"
                          />
                        </div>
                      )}
                      <div className="flex items-center justify-between">
                        <Label className="text-xs">Required</Label>
                        <Switch checked={selectedField.required} onCheckedChange={(c) => updateField(selectedField.id, { required: c })} />
                      </div>
                      <div className="flex items-center justify-between">
                        <Label className="text-xs">Full Width</Label>
                        <Switch checked={selectedField.colSpan === 2} onCheckedChange={(c) => updateField(selectedField.id, { colSpan: c ? 2 : 1 })} />
                      </div>
                      <Separator />
                      <div>
                        <p className="text-xs font-medium">{selectedField.label}</p>
                        <p className="text-[10px] text-muted-foreground mt-0.5">{fieldDescription(selectedField.type)}</p>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-3">
                    <p className="text-xs text-muted-foreground">Click a field to configure</p>
                  </div>
                )}

                <Separator />

                {/* Suggested fields */}
                <div>
                  <p className="text-xs font-semibold mb-2">Suggested Fields</p>
                  <div className="grid grid-cols-2 gap-2">
                    {suggestedFields.map((sf) => {
                      const Icon = sf.icon
                      const exists = value.some((f) => f.label === sf.label)
                      return (
                        <button key={sf.label} disabled={exists}
                          onClick={() => addField(sf.label, sf.type, sf.options)}
                          className="flex items-center gap-2 rounded-md border px-2.5 py-2 text-xs hover:bg-muted hover:border-primary/30 transition-colors disabled:opacity-40 disabled:cursor-not-allowed">
                          <Icon className="h-3.5 w-3.5 text-muted-foreground" />
                          {sf.label}
                        </button>
                      )
                    })}
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        <DragOverlay>
          <OverlayContent field={activeField} paletteLabel={activePalette || undefined} />
        </DragOverlay>
      </DndContext>
    </div>
  )
}

