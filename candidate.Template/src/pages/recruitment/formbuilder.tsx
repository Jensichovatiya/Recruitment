import React, { useState, useCallback } from 'react'
import {
  DndContext, DragOverlay, useDroppable,
  useSensor, useSensors, PointerSensor,
  closestCenter,
  type DragStartEvent, type DragEndEvent, type DragOverEvent,
} from '@dnd-kit/core'
import { SortableContext, verticalListSortingStrategy, useSortable, arrayMove } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Separator } from '@/components/ui/separator'
import { Switch } from '@/components/ui/switch'
import { Badge } from '@/components/ui/badge'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from '@/components/ui/select'
import { Slider } from '@/components/ui/slider'
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion'
import { DatePicker } from '@/components/ui/date-picker'
import { TimePicker } from '@/components/ui/time-picker'
import { Rating } from '@/components/ui/rating'
import { ColorPicker } from '@/components/ui/color-picker'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Checkbox as CheckboxPrimitive } from '@/components/ui/checkbox'
import { FileUpload } from '@/components/ui/file-upload'
import { RichEditor } from '@/components/ui/rich-editor'
import { TagInput } from '@/components/ui/tag-input'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'
import {
  Type, Hash, Mail, Phone, Lock, Globe, AlignLeft, Pilcrow,
  ListChecks, ToggleLeft, CheckSquare, CheckCircle2, CircleDot, ListFilter, Tags,
  Calendar, Clock, CalendarRange,
  Upload, Image as ImageIcon, Paperclip,
  Columns3, Group, Layers, SeparatorHorizontal, Minus, Code,
  Sliders, Eye as EyeOff, Key, Star, Signature, Palette,
  GripVertical, Trash2, Plus, Copy, Undo2, Redo2, Eye, ArrowLeft,
  Monitor, Tablet, Smartphone, Download, Settings2, X,
  Link2, Repeat, PanelTop, LayoutList, Table2, Heading, FileImage,
  Pencil, Code2, Wand2, ChevronRight, ChevronLeft, ChevronDown, Square, Minus as MinusIcon,
} from 'lucide-react'
import { Link, useSearchParams } from 'react-router-dom'
import { toast } from 'sonner'
import { saveFormDraft, loadFormDraft, generateFormReactCode, type FormProject } from '@/lib/form-builder-config'
import formBuilderService from '@/Recruitment.API/master/formBuilderService'

/* ══════════════════════════════════════════════════════════════════════════
   TYPES
   ══════════════════════════════════════════════════════════════════════════ */

interface FormField {
  id: string
  name: string
  type: string
  label: string
  placeholder?: string
  required: boolean
  description?: string
  defaultValue?: string
  options?: string[]
  columns: number
  validation?: { min?: string; max?: string; pattern?: string }
  disabled?: boolean
  readonly?: boolean
  hidden?: boolean
  children?: FormField[]
  // Decorators
  prefix?: string
  suffix?: string
  beforeText?: string
  afterText?: string
  tooltip?: string
  // Layout overrides (per-field)
  fieldSize?: 'default' | 'small' | 'medium' | 'large'
  forceLabel?: 'default' | 'on' | 'off'
  floatPlaceholder?: 'default' | 'on' | 'off'
  displayError?: 'default' | 'on' | 'off'
  displayMessage?: 'default' | 'on' | 'off'
  // Attributes
  submitData?: boolean
  htmlId?: string
  cssClass?: string
  autocomplete?: boolean
  // Table-specific
  tableRows?: number
  tableCols?: number
}

interface FieldTypeDef {
  type: string
  label: string
  desc?: string
  icon: React.ComponentType<{ className?: string }>
  defaultColumns: number
  defaultOptions?: string[]
}

/* ══════════════════════════════════════════════════════════════════════════
   ELEMENT PALETTES — Fields / Static / Structure
   ══════════════════════════════════════════════════════════════════════════ */

const FIELD_ELEMENTS: FieldTypeDef[] = [
  { type: 'text', label: 'Text Input', desc: 'Single line text', icon: Type, defaultColumns: 12 },
  { type: 'number', label: 'Number', desc: 'Numeric input', icon: Hash, defaultColumns: 6 },
  { type: 'email', label: 'Email', desc: 'Email address', icon: Mail, defaultColumns: 6 },
  { type: 'phone', label: 'Phone', desc: 'Phone number', icon: Phone, defaultColumns: 6 },
  { type: 'password', label: 'Password', desc: 'Password input', icon: Lock, defaultColumns: 6 },
  { type: 'url', label: 'URL', desc: 'Website address', icon: Globe, defaultColumns: 12 },
  { type: 'textarea', label: 'Textarea', desc: 'Multi-line text', icon: AlignLeft, defaultColumns: 12 },
  { type: 'editor', label: 'Rich Text', desc: 'WYSIWYG editor', icon: Pilcrow, defaultColumns: 12 },
  { type: 'select', label: 'Select', desc: 'Dropdown select', icon: ListFilter, defaultColumns: 6, defaultOptions: ['Option 1', 'Option 2', 'Option 3'] },
  { type: 'multiselect', label: 'Multi Select', desc: 'Multiple selection', icon: ListChecks, defaultColumns: 6, defaultOptions: ['Option 1', 'Option 2', 'Option 3'] },
  { type: 'tags', label: 'Tags', desc: 'Tag input', icon: Tags, defaultColumns: 12, defaultOptions: ['Tag 1', 'Tag 2'] },
  { type: 'toggle', label: 'Toggle', desc: 'On/off switch', icon: ToggleLeft, defaultColumns: 6 },
  { type: 'checkbox', label: 'Checkbox', desc: 'Multiple choices', icon: CheckSquare, defaultColumns: 12, defaultOptions: ['Option 1', 'Option 2'] },
  { type: 'radio', label: 'Radio', desc: 'Single choice', icon: CircleDot, defaultColumns: 12, defaultOptions: ['Option 1', 'Option 2', 'Option 3'] },
  { type: 'date', label: 'Date', desc: 'Date picker', icon: Calendar, defaultColumns: 6 },
  { type: 'datetime', label: 'Date Time', desc: 'Date & time', icon: CalendarRange, defaultColumns: 6 },
  { type: 'time', label: 'Time', desc: 'Time picker', icon: Clock, defaultColumns: 6 },
  { type: 'file', label: 'File Upload', desc: 'Single file', icon: Upload, defaultColumns: 12 },
  { type: 'image', label: 'Image Upload', desc: 'Image file', icon: ImageIcon, defaultColumns: 12 },
  { type: 'multifile', label: 'Multi File', desc: 'Multiple files', icon: Paperclip, defaultColumns: 12 },
  { type: 'slider', label: 'Slider', desc: 'Range slider', icon: Sliders, defaultColumns: 12 },
  { type: 'rating', label: 'Rating', desc: 'Star rating', icon: Star, defaultColumns: 6 },
  { type: 'signature', label: 'Signature', desc: 'Signature pad', icon: Signature, defaultColumns: 12 },
  { type: 'color', label: 'Color Picker', desc: 'Color selection', icon: Palette, defaultColumns: 6 },
  { type: 'hidden', label: 'Hidden', desc: 'Hidden field', icon: EyeOff, defaultColumns: 12 },
  { type: 'key-value', label: 'Key-Value', desc: 'Key value pairs', icon: Key, defaultColumns: 12 },
]

const STATIC_ELEMENTS: FieldTypeDef[] = [
  { type: 'submit', label: 'Submit button', desc: 'Button that triggers submit', icon: CheckCircle2, defaultColumns: 6 },
  { type: 'reset', label: 'Reset button', desc: 'Button that triggers reset', icon: Undo2, defaultColumns: 6 },
  { type: 'primary-btn', label: 'Primary button', desc: 'Button with primary color', icon: Star, defaultColumns: 6 },
  { type: 'secondary-btn', label: 'Secondary button', desc: 'Button with gray color', icon: Plus, defaultColumns: 6 },
  { type: 'danger-btn', label: 'Danger button', desc: 'Button with danger color', icon: Trash2, defaultColumns: 6 },
  { type: 'h1', label: 'H1 header', desc: 'HTML <h1> tag', icon: Heading, defaultColumns: 12 },
  { type: 'h2', label: 'H2 header', desc: 'HTML <h2> tag', icon: Heading, defaultColumns: 12 },
  { type: 'h3', label: 'H3 header', desc: 'HTML <h3> tag', icon: Heading, defaultColumns: 12 },
  { type: 'h4', label: 'H4 header', desc: 'HTML <h4> tag', icon: Heading, defaultColumns: 12 },
  { type: 'paragraph', label: 'Paragraph', desc: 'HTML <p> tag', icon: Pilcrow, defaultColumns: 12 },
  { type: 'quote', label: 'Quote', desc: 'HTML <quote> tag', icon: Pilcrow, defaultColumns: 12 },
  { type: 'static-image', label: 'Image', desc: 'Static image', icon: FileImage, defaultColumns: 12 },
  { type: 'link', label: 'Link', desc: 'Hyperlink', icon: Link2, defaultColumns: 6 },
  { type: 'divider', label: 'Divider', desc: 'Horizontal line', icon: Minus, defaultColumns: 12 },
  { type: 'spacer', label: 'Spacer', desc: 'Empty space', icon: SeparatorHorizontal, defaultColumns: 12 },
  { type: 'html', label: 'HTML', desc: 'Raw HTML block', icon: Code, defaultColumns: 12 },
]

const STRUCTURE_ELEMENTS: FieldTypeDef[] = [
  { type: 'container', label: 'Container', desc: 'Column layout', icon: Columns3, defaultColumns: 12 },
  { type: 'group', label: 'Group', desc: 'Field group', icon: Group, defaultColumns: 12 },
  { type: 'list', label: 'List (Repeatable)', desc: 'Repeatable rows', icon: Repeat, defaultColumns: 12 },
  { type: 'object', label: 'Object / Nested', desc: 'Nested fields', icon: Layers, defaultColumns: 12 },
  { type: 'tabs', label: 'Tabs', desc: 'Tabbed sections', icon: PanelTop, defaultColumns: 12 },
  { type: 'steps', label: 'Steps / Wizard', desc: 'Multi-step form', icon: LayoutList, defaultColumns: 12 },
  { type: 'table-row', label: 'Table Row', desc: 'Table columns', icon: Table2, defaultColumns: 12 },
]

const ALL_FIELD_TYPES = [...FIELD_ELEMENTS, ...STATIC_ELEMENTS, ...STRUCTURE_ELEMENTS]
const TYPE_ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {}
ALL_FIELD_TYPES.forEach((ft) => { TYPE_ICON_MAP[ft.type] = ft.icon })

/* ══════════════════════════════════════════════════════════════════════════
   FIELD PREVIEW
   ══════════════════════════════════════════════════════════════════════════ */

function FieldPreview({ field }: { field: FormField }) {
  const t = field.type
  if (t === 'divider') return <Separator className="my-2" />
  if (t === 'spacer') return <div className="h-8" />
  if (t === 'h1') return <h1 className="text-2xl font-bold">{field.placeholder || 'Heading 1'}</h1>
  if (t === 'h2') return <h2 className="text-xl font-bold">{field.placeholder || 'Heading 2'}</h2>
  if (t === 'h3' || t === 'heading') return <h3 className="text-lg font-bold">{field.placeholder || 'Heading 3'}</h3>
  if (t === 'h4') return <h4 className="text-base font-semibold">{field.placeholder || 'Heading 4'}</h4>
  if (t === 'paragraph') return <p className="text-sm text-muted-foreground">{field.placeholder || 'Paragraph text...'}</p>
  if (t === 'quote') return <blockquote className="border-l-4 border-primary pl-3 text-sm italic text-muted-foreground">{field.placeholder || 'Quote text...'}</blockquote>
  if (t === 'html') return <div className="rounded border bg-muted/30 px-3 py-2 text-xs font-mono text-muted-foreground">&lt;html&gt;</div>
  if (t === 'submit') return <Button className="w-full">{field.label}</Button>
  if (t === 'reset') return <Button variant="outline" className="w-full">{field.label}</Button>
  if (t === 'primary-btn') return <Button className="w-full">{field.label}</Button>
  if (t === 'secondary-btn') return <Button variant="secondary" className="w-full">{field.label}</Button>
  if (t === 'danger-btn') return <Button variant="destructive" className="w-full">{field.label}</Button>
  if (t === 'static-image') return <div className="rounded-md border-2 border-dashed py-6 flex flex-col items-center justify-center text-xs text-muted-foreground"><FileImage className="h-6 w-6 mb-1 text-muted-foreground/40" />Image</div>
  if (t === 'link') return <div className="flex items-center gap-1.5 text-sm text-primary underline"><Link2 className="h-3.5 w-3.5" />{field.placeholder || 'Link text'}</div>
  if (['container', 'group', 'object'].includes(t)) return <div className="rounded-lg border-2 border-dashed p-4 text-center text-xs text-muted-foreground min-h-[60px] flex items-center justify-center"><Layers className="h-4 w-4 mr-2" />{field.label}</div>
  if (t === 'list') return <div className="rounded-lg border-2 border-dashed p-3 text-xs text-muted-foreground"><div className="flex items-center gap-2 mb-2"><Repeat className="h-3.5 w-3.5" /><span className="font-medium">Repeatable</span></div><div className="rounded border bg-muted/20 p-2 text-center">Drop fields here</div></div>
  if (t === 'tabs') return <div className="rounded-lg border p-2 text-xs"><div className="flex gap-1 mb-2 border-b pb-1"><span className="px-2 py-0.5 rounded-t bg-primary text-primary-foreground text-[10px]">Tab 1</span><span className="px-2 py-0.5 text-muted-foreground text-[10px]">Tab 2</span></div><div className="rounded border-2 border-dashed p-3 text-center text-muted-foreground min-h-[40px]">Tab content</div></div>
  if (t === 'steps') return <div className="rounded-lg border p-2 text-xs"><div className="flex items-center gap-2 mb-2"><div className="h-5 w-5 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-[10px]">1</div><span className="text-[10px] font-medium">Step 1</span><Minus className="h-3 w-3 text-muted-foreground" /><div className="h-5 w-5 rounded-full bg-muted text-muted-foreground flex items-center justify-center text-[10px]">2</div><span className="text-[10px]">Step 2</span></div><div className="rounded border-2 border-dashed p-3 text-center text-muted-foreground min-h-[40px]">Step content</div></div>
  if (t === 'table-row') {
    const rows = field.tableRows || 2, cols = field.tableCols || 3
    return (
      <div className="rounded border overflow-hidden">
        <table className="w-full border-collapse text-[10px]">
          <thead><tr className="bg-muted/30">{Array.from({ length: cols }, (_, c) => <th key={c} className="border border-border px-2 py-1 text-muted-foreground font-medium">Col {c + 1}</th>)}</tr></thead>
          <tbody>{Array.from({ length: rows }, (_, r) => <tr key={r}>{Array.from({ length: cols }, (_, c) => {
            const cell = (field.children || [])[r * cols + c]
            const has = cell?.children?.length
            return <td key={c} className="border border-border px-2 py-1.5 text-muted-foreground">{has ? `${has} field${has > 1 ? 's' : ''}` : '—'}</td>
          })}</tr>)}</tbody>
        </table>
      </div>
    )
  }
  if (['file', 'image', 'multifile'].includes(t)) return <div className="flex flex-col items-center justify-center rounded-md border-2 border-dashed py-5 text-center"><Upload className="h-5 w-5 text-muted-foreground mb-1" /><p className="text-xs text-muted-foreground">Drag & drop or <span className="font-semibold underline">browse</span></p></div>
  if (t === 'textarea' || t === 'editor') return <Textarea placeholder={field.placeholder} rows={t === 'editor' ? 4 : 2} className="resize-none pointer-events-none" tabIndex={-1} />
  if (['select', 'multiselect'].includes(t)) return <Select><SelectTrigger className="pointer-events-none"><SelectValue placeholder={field.placeholder || 'Select...'} /></SelectTrigger></Select>
  if (t === 'phone') return <div className="flex gap-2"><div className="flex items-center rounded-md border px-2 h-9 text-sm text-muted-foreground shrink-0 select-none">🇮🇳 +91 ▾</div><Input placeholder={field.placeholder} className="flex-1 pointer-events-none" tabIndex={-1} /></div>
  if (t === 'radio') return <div className="flex flex-wrap gap-3">{(field.options || ['Option 1', 'Option 2']).map((o) => <label key={o} className="flex items-center gap-1.5 text-sm text-muted-foreground select-none"><div className="h-4 w-4 rounded-full border-2 border-muted-foreground/40 shrink-0" />{o}</label>)}</div>
  if (t === 'checkbox') return <div className="flex flex-wrap gap-3">{(field.options || ['Option 1', 'Option 2']).map((o) => <label key={o} className="flex items-center gap-1.5 text-sm text-muted-foreground select-none"><div className="h-4 w-4 rounded-sm border-2 border-muted-foreground/40 shrink-0" />{o}</label>)}</div>
  if (t === 'toggle') return <div className="flex items-center gap-2"><Switch /><span className="text-sm text-muted-foreground">{field.placeholder || 'Toggle'}</span></div>
  if (t === 'tags') return <div className="flex flex-wrap gap-1 rounded-md border px-2 py-1.5 min-h-[36px]">{(field.options || ['Tag 1']).map((o) => <Badge key={o} variant="secondary" className="text-xs">{o}</Badge>)}<span className="text-sm text-muted-foreground">type...</span></div>
  if (t === 'slider') return <Slider defaultValue={[50]} max={100} className="pointer-events-none" />
  if (t === 'rating') return <div className="flex gap-0.5">{Array.from({ length: 5 }, (_, i) => <Star key={i} className={`h-5 w-5 ${i < 3 ? 'fill-amber-400 text-amber-400' : 'text-muted-foreground/30'}`} />)}</div>
  if (t === 'signature') return <div className="rounded-md border-2 border-dashed h-20 flex items-center justify-center text-xs text-muted-foreground"><Signature className="h-4 w-4 mr-1" />Sign here</div>
  if (t === 'color') return <Input type="color" defaultValue="#3b82f6" className="h-9 w-20 p-1 cursor-pointer" />
  if (t === 'hidden') return <div className="rounded bg-muted/50 px-2 py-1 text-[10px] text-muted-foreground italic">Hidden: {field.name}</div>
  if (t === 'key-value') return <div className="flex gap-2"><Input placeholder="Key" className="pointer-events-none flex-1" tabIndex={-1} /><Input placeholder="Value" className="pointer-events-none flex-1" tabIndex={-1} /></div>
  if (t === 'date') return <Input type="date" className="pointer-events-none" tabIndex={-1} />
  if (t === 'datetime') return <Input type="datetime-local" className="pointer-events-none" tabIndex={-1} />
  if (t === 'time') return <Input type="time" className="pointer-events-none" tabIndex={-1} />
  return <Input type={t === 'email' ? 'email' : t === 'number' ? 'number' : t === 'password' ? 'password' : 'text'} placeholder={field.placeholder} className="pointer-events-none" tabIndex={-1} />
}

const IS_STATIC = (t: string) => ['divider', 'spacer', 'h1', 'h2', 'h3', 'h4', 'heading', 'paragraph', 'quote', 'html', 'submit', 'reset', 'primary-btn', 'secondary-btn', 'danger-btn', 'static-image', 'link'].includes(t)

/* ══════════════════════════════════════════════════════════════════════════
   STRUCTURAL PREVIEW — renders real UI for structural elements on canvas
   ══════════════════════════════════════════════════════════════════════════ */

function StructuralChildField({ child, isSelected = false, onSelect = () => {}, onRemove = () => {}, onDuplicate = () => {}, onResize = () => {} }: {
  child: FormField; isSelected?: boolean; onSelect?: () => void
  onRemove?: () => void; onDuplicate?: () => void; onResize?: (cols: number) => void
}) {
  const handleResizeStart = useCallback((e: React.MouseEvent) => {
    e.stopPropagation(); e.preventDefault()
    const startX = e.clientX; const startCols = child.columns
    const parent = (e.target as HTMLElement).closest('[data-structural-grid]')
    const cellWidth = parent ? parent.clientWidth / 12 : 60
    const onMove = (ev: MouseEvent) => { const dx = ev.clientX - startX; const nc = Math.max(1, Math.min(12, startCols + Math.round(dx / cellWidth))); if (nc !== child.columns) onResize(nc) }
    const onUp = () => { document.removeEventListener('mousemove', onMove); document.removeEventListener('mouseup', onUp) }
    document.addEventListener('mousemove', onMove); document.addEventListener('mouseup', onUp)
  }, [child.columns, onResize])

  return (
    <div className={cn('group/schild relative rounded-lg p-3 transition-all cursor-pointer',
        isSelected ? 'ring-2 ring-primary shadow-sm bg-primary/5' : 'hover:bg-muted/40 hover:ring-1 hover:ring-muted-foreground/20'
      )}
      style={{ gridColumn: `span ${child.columns}` }}
      onClick={(e) => { e.stopPropagation(); onSelect() }}
      draggable
      onDragStart={(e) => { e.dataTransfer.setData('text/plain', child.id); e.dataTransfer.effectAllowed = 'move' }}>
      {/* Selected: name pill + actions */}
      {isSelected && (
        <div className="absolute -top-2.5 left-2 right-2 flex items-center justify-between z-20">
          <div className="flex items-center gap-1 rounded bg-primary px-1.5 py-0.5 text-[9px] font-mono text-primary-foreground shadow-sm">{child.name}</div>
          <div className="flex gap-0.5">
            <button onClick={(e) => { e.stopPropagation(); onDuplicate() }} className="h-4 w-4 rounded flex items-center justify-center bg-primary text-primary-foreground hover:bg-primary/80 shadow-sm"><Copy className="h-2.5 w-2.5" /></button>
            <button onClick={(e) => { e.stopPropagation(); onRemove() }} className="h-4 w-4 rounded flex items-center justify-center bg-destructive text-white hover:bg-destructive/80 shadow-sm"><Trash2 className="h-2.5 w-2.5" /></button>
          </div>
        </div>
      )}
      {/* Hover actions */}
      {!isSelected && (
        <div className="absolute top-0.5 right-0.5 hidden group-hover/schild:flex gap-0.5 z-10">
          <button onClick={(e) => { e.stopPropagation(); onDuplicate() }} className="h-4 w-4 rounded flex items-center justify-center bg-muted hover:bg-primary/20"><Copy className="h-2.5 w-2.5 text-muted-foreground" /></button>
          <button onClick={(e) => { e.stopPropagation(); onRemove() }} className="h-4 w-4 rounded flex items-center justify-center bg-destructive/10 hover:bg-destructive/20"><Trash2 className="h-2.5 w-2.5 text-destructive" /></button>
        </div>
      )}
      {/* Drag handle */}
      <div className="absolute top-1.5 left-0.5 opacity-0 group-hover/schild:opacity-100 transition-opacity cursor-grab active:cursor-grabbing z-10">
        <GripVertical className="h-3 w-3 text-muted-foreground" />
      </div>
      {/* Column badge */}
      {isSelected && <div className="absolute -left-4 top-1/2 -translate-y-1/2 h-4 w-4 rounded border bg-background text-[8px] font-bold text-muted-foreground flex items-center justify-center shadow-sm z-20">{child.columns}</div>}
      {/* Field content */}
      <div className={cn('pl-3', isSelected && 'pt-2')}>
        {!IS_STATIC(child.type) && (
          <Label className="text-sm select-none mb-1.5 block">
            {child.label}
            {child.required && <span className="text-destructive ml-0.5">*</span>}
          </Label>
        )}
        <FieldPreview field={child} />
        {child.description && <p className="text-[10px] text-muted-foreground mt-1">{child.description}</p>}
      </div>
      {/* Resize handle */}
      <div onMouseDown={handleResizeStart}
        className={cn('absolute top-0 right-0 w-1.5 h-full cursor-col-resize z-20 flex items-center justify-center',
          isSelected ? 'opacity-100' : 'opacity-0 group-hover/schild:opacity-100')}>
        <div className={cn('w-0.5 h-6 rounded-full', isSelected ? 'bg-primary' : 'bg-muted-foreground/30 hover:bg-primary')} />
      </div>
    </div>
  )
}

function StructuralPreview({ field, onUpdate, activePane, onSetActivePane, selectedId, onSelectChild }: {
  field: FormField; onUpdate: (patch: Partial<FormField>) => void
  activePane: number; onSetActivePane: (idx: number) => void
  selectedId: string | null; onSelectChild: (id: string) => void
}) {
  const setActivePane = onSetActivePane
  const [editingName, setEditingName] = useState<string | null>(null)
  const children = field.children || []

  const addPane = (type: string, label: string) => {
    const newPane: FormField = { id: `f${Date.now()}-${Math.random().toString(36).slice(2, 4)}`, name: label.toLowerCase().replace(/\s/g, '_'), type, label, required: false, columns: 12, children: [] }
    onUpdate({ children: [...children, newPane] })
    setActivePane(children.length)
  }

  const removePane = (idx: number) => {
    const next = children.filter((_, i) => i !== idx)
    onUpdate({ children: next })
    if (activePane >= next.length) setActivePane(Math.max(0, next.length - 1))
  }

  const renamePane = (idx: number, name: string) => {
    const next = children.map((c, i) => i === idx ? { ...c, label: name } : c)
    onUpdate({ children: next })
    setEditingName(null)
  }



  const removeFieldFromPane = (paneIdx: number, fieldId: string) => {
    const next = children.map((c, i) => i === paneIdx ? { ...c, children: (c.children || []).filter((f) => f.id !== fieldId) } : c)
    onUpdate({ children: next })
  }


  const t = field.type

  // ── Pane content renderer (shared by tabs & steps) ──
  const renderPaneContent = (paneIdx: number, pane: FormField) => (
    <div className="p-3 min-h-[80px]"
      onDragOver={(e) => { e.preventDefault(); e.stopPropagation() }}
      onDrop={(e) => {
        e.preventDefault(); e.stopPropagation()
        const dragId = e.dataTransfer.getData('text/plain')
        if (!dragId || !pane.children) return
        const fromIdx = pane.children.findIndex((c) => c.id === dragId)
        if (fromIdx === -1) return
        // Reorder to end (simple drop-to-reorder)
        const child = pane.children[fromIdx]
        const next = pane.children.filter((_, i) => i !== fromIdx)
        next.push(child)
        const updated = children.map((c, i) => i === paneIdx ? { ...c, children: next } : c)
        onUpdate({ children: updated })
      }}>
      {pane.children?.length ? (
        <div className="grid grid-cols-12 gap-2" data-structural-grid>
          {pane.children.map((c) => (
            <StructuralChildField key={c.id} child={c}
              isSelected={selectedId === c.id}
              onSelect={() => onSelectChild(c.id)}
              onRemove={() => removeFieldFromPane(paneIdx, c.id)}
              onDuplicate={() => {
                const dup = { ...c, id: `f${Date.now()}-dup`, name: `${c.name}_copy` }
                const next = children.map((p, i) => i === paneIdx ? { ...p, children: [...(p.children || []), dup] } : p)
                onUpdate({ children: next })
              }}
              onResize={(cols) => {
                const next = children.map((p, i) => i === paneIdx ? { ...p, children: (p.children || []).map((f) => f.id === c.id ? { ...f, columns: cols } : f) } : p)
                onUpdate({ children: next })
              }} />
          ))}
        </div>
      ) : (
        <div className="flex items-center justify-center h-12 rounded border-2 border-dashed text-xs text-muted-foreground">
          Drag fields from sidebar to add here
        </div>
      )}
    </div>
  )

  // ── Tabs ──
  if (t === 'tabs') {
    const panes = children.filter((c) => c.type === 'tab-pane')
    const safeIdx = Math.min(activePane, panes.length - 1)
    const active = panes[safeIdx]
    return (
      <div className="rounded-lg border overflow-hidden" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center border-b bg-muted/30">
          {panes.map((p, i) => (
            <div key={p.id} className={cn('flex items-center border-b-2 -mb-px', i === safeIdx ? 'border-primary bg-background' : 'border-transparent')}>
              {editingName === p.id ? (
                <input autoFocus className="px-2 py-2 text-xs font-medium bg-transparent outline-none w-20"
                  defaultValue={p.label}
                  onBlur={(e) => renamePane(i, e.target.value || p.label)}
                  onKeyDown={(e) => { if (e.key === 'Enter') renamePane(i, (e.target as HTMLInputElement).value || p.label) }} />
              ) : (
                <button onClick={() => setActivePane(i)} onDoubleClick={() => setEditingName(p.id)}
                  className={cn('px-3 py-2 text-xs font-medium transition-colors', i === safeIdx ? 'text-foreground' : 'text-muted-foreground hover:text-foreground')}>
                  {p.label}
                </button>
              )}
              {panes.length > 1 && (
                <button onClick={() => removePane(i)} className="pr-1 text-muted-foreground/50 hover:text-destructive"><X className="h-3 w-3" /></button>
              )}
            </div>
          ))}
          <button onClick={() => addPane('tab-pane', `Tab ${panes.length + 1}`)} className="px-2 py-2 text-muted-foreground hover:text-primary transition-colors"><Plus className="h-3.5 w-3.5" /></button>
        </div>
        {active && renderPaneContent(safeIdx, active)}
      </div>
    )
  }

  // ── Steps / Wizard ──
  if (t === 'steps') {
    const panes = children.filter((c) => c.type === 'step-pane')
    const safeIdx = Math.min(activePane, panes.length - 1)
    const active = panes[safeIdx]
    return (
      <div className="rounded-lg border overflow-hidden" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center gap-0 border-b bg-muted/30 px-3 py-2">
          {panes.map((p, i) => (
            <React.Fragment key={p.id}>
              {i > 0 && <div className="flex-1 h-px bg-border mx-1" />}
              <div className="flex items-center gap-1.5 shrink-0">
                <button onClick={() => setActivePane(i)}
                  className={cn('h-6 w-6 rounded-full flex items-center justify-center text-[10px] font-bold transition-colors',
                    i === safeIdx ? 'bg-primary text-primary-foreground' : i < safeIdx ? 'bg-primary/20 text-primary' : 'bg-muted text-muted-foreground')}>
                  {i < safeIdx ? <CheckCircle2 className="h-3.5 w-3.5" /> : i + 1}
                </button>
                {editingName === p.id ? (
                  <input autoFocus className="text-xs font-medium bg-transparent outline-none w-16 border-b border-primary"
                    defaultValue={p.label}
                    onBlur={(e) => renamePane(i, e.target.value || p.label)}
                    onKeyDown={(e) => { if (e.key === 'Enter') renamePane(i, (e.target as HTMLInputElement).value || p.label) }} />
                ) : (
                  <span className="text-xs font-medium cursor-pointer" onDoubleClick={() => setEditingName(p.id)}>{p.label}</span>
                )}
                {panes.length > 1 && (
                  <button onClick={() => removePane(i)} className="text-muted-foreground/50 hover:text-destructive"><X className="h-3 w-3" /></button>
                )}
              </div>
            </React.Fragment>
          ))}
          <div className="flex-1" />
          <button onClick={() => addPane('step-pane', `Step ${panes.length + 1}`)} className="text-muted-foreground hover:text-primary transition-colors"><Plus className="h-3.5 w-3.5" /></button>
        </div>
        {active && renderPaneContent(safeIdx, active)}
        <div className="flex justify-between px-3 py-2 border-t bg-muted/30">
          <Button variant="outline" size="sm" className="text-xs h-7" disabled={safeIdx === 0} onClick={() => setActivePane(Math.max(0, safeIdx - 1))}>Previous</Button>
          <Button size="sm" className="text-xs h-7" onClick={() => setActivePane(Math.min(panes.length - 1, safeIdx + 1))}>
            {safeIdx === panes.length - 1 ? 'Submit' : 'Next'}
          </Button>
        </div>
      </div>
    )
  }

  // ── Shared: render children with select/resize/delete for non-pane structures ──
  const renderRootChildren = () => (
    <div onClick={(e) => e.stopPropagation()}
      onDragOver={(e) => { e.preventDefault(); e.stopPropagation() }}
      onDrop={(e) => {
        e.preventDefault(); e.stopPropagation()
        const dragId = e.dataTransfer.getData('text/plain')
        if (!dragId) return
        const fromIdx = children.findIndex((c) => c.id === dragId)
        if (fromIdx === -1) return
        const child = children[fromIdx]; const next = children.filter((_, i) => i !== fromIdx); next.push(child)
        onUpdate({ children: next })
      }}>
      {children.length > 0 ? (
        <div className="grid grid-cols-12 gap-2" data-structural-grid>
          {children.map((c) => (
            <StructuralChildField key={c.id} child={c}
              isSelected={selectedId === c.id}
              onSelect={() => onSelectChild(c.id)}
              onRemove={() => onUpdate({ children: children.filter((ch) => ch.id !== c.id) })}
              onDuplicate={() => {
                const dup = { ...c, id: `f${Date.now()}-dup`, name: `${c.name}_copy` }
                onUpdate({ children: [...children, dup] })
              }}
              onResize={(cols) => onUpdate({ children: children.map((ch) => ch.id === c.id ? { ...ch, columns: cols } : ch) })} />
          ))}
        </div>
      ) : (
        <div className="flex items-center justify-center h-12 rounded border-2 border-dashed text-xs text-muted-foreground">
          Drag fields from sidebar to add here
        </div>
      )}
    </div>
  )

  // ── Container (columns) ──
  if (t === 'container') {
    return (
      <div className="rounded-lg border p-3">
        <div className="flex items-center gap-2 text-xs text-muted-foreground mb-2"><Columns3 className="h-3.5 w-3.5" /><span className="font-medium">Container</span><Badge variant="outline" className="text-[9px]">{children.length} cols</Badge></div>
        {renderRootChildren()}
      </div>
    )
  }

  // ── Group ──
  if (t === 'group' || t === 'object') {
    return (
      <div className="rounded-lg border p-3">
        <div className="flex items-center gap-2 text-xs text-muted-foreground mb-2"><Group className="h-3.5 w-3.5" /><span className="font-medium">{field.label}</span><Badge variant="outline" className="text-[9px]">{children.length} fields</Badge></div>
        {renderRootChildren()}
      </div>
    )
  }

  // ── List (Repeatable) ──
  if (t === 'list') {
    return (
      <div className="rounded-lg border p-3" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center gap-2 text-xs text-muted-foreground mb-2"><Repeat className="h-3.5 w-3.5" /><span className="font-medium">Repeatable List</span></div>
        <div className="rounded border bg-muted/20 p-2 mb-1">
          <div className="flex items-center gap-1 mb-1.5"><span className="text-[10px] font-medium text-muted-foreground">Row template</span></div>
          {renderRootChildren()}
        </div>
        <div className="rounded border bg-muted/10 p-2 mb-2 opacity-40 pointer-events-none">
          <div className="flex items-center gap-1 mb-1.5"><span className="text-[10px] font-medium text-muted-foreground">Row 2 (preview)</span></div>
          <div className="grid grid-cols-12 gap-2">{children.map((c) => <StructuralChildField key={`r2-${c.id}`} child={c} />)}</div>
        </div>
        <Button variant="outline" size="sm" className="w-full text-xs h-7"><Plus className="h-3 w-3 mr-1" />Add Row</Button>
      </div>
    )
  }

  // ── Table ──
  if (t === 'table-row') {
    const rows = field.tableRows || 2
    const cols = field.tableCols || 3

    // Ensure children array has exactly rows*cols cells
    const ensureCells = () => {
      const needed = rows * cols
      const current = children.length
      if (current === needed) return
      const uid = () => `f${Date.now()}-${Math.random().toString(36).slice(2, 4)}`
      if (current < needed) {
        const extra: FormField[] = []
        for (let i = current; i < needed; i++) extra.push({ id: uid(), name: `cell_${Math.floor(i / cols)}_${i % cols}`, type: 'table-cell', label: '', placeholder: '', required: false, columns: 12, children: [] })
        onUpdate({ children: [...children, ...extra] })
      } else {
        onUpdate({ children: children.slice(0, needed) })
      }
    }
    React.useEffect(ensureCells, [rows, cols])

    const getCell = (r: number, c: number) => children[r * cols + c]



    const removeCellChild = (cellId: string, childId: string) => {
      const next = children.map((c) => c.id === cellId ? { ...c, children: (c.children || []).filter((f) => f.id !== childId) } : c)
      onUpdate({ children: next })
    }

    return (
      <div className="rounded-lg border overflow-hidden" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between px-3 py-2 bg-muted/30 border-b">
          <div className="flex items-center gap-2 text-xs text-muted-foreground"><Table2 className="h-3.5 w-3.5" /><span className="font-medium">Table</span><Badge variant="outline" className="text-[9px]">{rows}×{cols}</Badge></div>
        </div>
        <div className="overflow-auto">
          <table className="w-full border-collapse">
            <thead>
              <tr className="bg-muted/20">
                {Array.from({ length: cols }, (_, c) => (
                  <th key={c} className="border border-border px-2 py-1.5 text-[10px] font-semibold text-muted-foreground text-left">Col {c + 1}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {Array.from({ length: rows }, (_, r) => (
                <tr key={r}>
                  {Array.from({ length: cols }, (_, c) => {
                    const cell = getCell(r, c)
                    if (!cell) return <td key={c} className="border border-border p-1" />
                    const cellChildren = cell.children || []
                    return (
                      <td key={c} className={cn('border border-border p-1 align-top min-w-[120px] transition-colors',
                        selectedId === cell.id && 'bg-primary/5 ring-1 ring-inset ring-primary/30'
                      )}
                        onClick={(e) => { e.stopPropagation(); onSelectChild(cell.id) }}
                        onDragOver={(e) => { e.preventDefault(); e.stopPropagation(); e.currentTarget.classList.add('bg-primary/10') }}
                        onDragLeave={(e) => { e.currentTarget.classList.remove('bg-primary/10') }}
                        onDrop={(e) => {
                          e.preventDefault(); e.stopPropagation(); e.currentTarget.classList.remove('bg-primary/10')
                          // Accept native drag from palette sidebar
                          const data = e.dataTransfer.getData('text/plain')
                          if (data) {
                            // data could be a child reorder id — skip for cells
                          }
                        }}>
                        {cellChildren.length > 0 ? (
                          <div className="space-y-1">
                            {cellChildren.map((child) => (
                              <div key={child.id} className="group/tc relative rounded p-1 hover:bg-muted/30 cursor-pointer"
                                onClick={(e) => { e.stopPropagation(); onSelectChild(child.id) }}>
                                <FieldPreview field={child} />
                                <button onClick={(e) => { e.stopPropagation(); removeCellChild(cell.id, child.id) }}
                                  className="absolute -top-1 -right-1 hidden group-hover/tc:flex h-3.5 w-3.5 items-center justify-center rounded-full bg-destructive text-white shadow">
                                  <X className="h-2 w-2" />
                                </button>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <div className="flex items-center justify-center h-10 rounded border border-dashed border-muted-foreground/15 text-[9px] text-muted-foreground">
                            <Plus className="h-2.5 w-2.5 mr-0.5 opacity-50" />Drop
                          </div>
                        )}
                      </td>
                    )
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    )
  }

  // Fallback
  return (
    <div className="rounded-lg border-2 border-dashed p-3 min-h-[60px] flex items-center justify-center text-xs text-muted-foreground">
      <Layers className="h-4 w-4 mr-2" />{field.label} — Drop fields here
    </div>
  )
}

/* ══════════════════════════════════════════════════════════════════════════
   LIVE FIELD — fully interactive fields for preview mode
   ══════════════════════════════════════════════════════════════════════════ */

function LiveField({ field }: { field: FormField }) {
  const t = field.type

  // Static elements render the same in both modes
  if (t === 'divider') return <Separator className="my-2" />
  if (t === 'spacer') return <div className="h-8" />
  if (t === 'h1') return <h1 className="text-2xl font-bold">{field.placeholder || 'Heading 1'}</h1>
  if (t === 'h2') return <h2 className="text-xl font-bold">{field.placeholder || 'Heading 2'}</h2>
  if (t === 'h3' || t === 'heading') return <h3 className="text-lg font-bold">{field.placeholder || 'Heading 3'}</h3>
  if (t === 'h4') return <h4 className="text-base font-semibold">{field.placeholder || 'Heading 4'}</h4>
  if (t === 'paragraph') return <p className="text-sm text-muted-foreground">{field.placeholder || 'Paragraph text...'}</p>
  if (t === 'quote') return <blockquote className="border-l-4 border-primary pl-3 text-sm italic text-muted-foreground">{field.placeholder || 'Quote text...'}</blockquote>
  if (t === 'html') return <div className="rounded border bg-muted/30 px-3 py-2 text-xs font-mono text-muted-foreground">&lt;html&gt;</div>
  if (t === 'static-image') return <div className="rounded-md border-2 border-dashed py-6 flex flex-col items-center justify-center text-xs text-muted-foreground"><FileImage className="h-6 w-6 mb-1 text-muted-foreground/40" />Image</div>
  if (t === 'link') return <a href="#" className="text-sm text-primary underline">{field.placeholder || 'Link text'}</a>
  if (t === 'submit') return <Button type="submit" className="w-full" onClick={() => toast.success('Form submitted!')}>{field.label}</Button>
  if (t === 'reset') return <Button type="reset" variant="outline" className="w-full">{field.label}</Button>
  if (t === 'primary-btn') return <Button className="w-full">{field.label}</Button>
  if (t === 'secondary-btn') return <Button variant="secondary" className="w-full">{field.label}</Button>
  if (t === 'danger-btn') return <Button variant="destructive" className="w-full">{field.label}</Button>

  // Interactive fields
  const dis = field.disabled
  const ro = field.readonly
  const dv = field.defaultValue || ''

  if (t === 'text' || t === 'url' || t === 'password') return <Input type={t} placeholder={field.placeholder} disabled={dis} readOnly={ro} defaultValue={dv} />
  if (t === 'number') return <Input type="number" placeholder={field.placeholder} disabled={dis} readOnly={ro} defaultValue={dv} />
  if (t === 'email') return <Input type="email" placeholder={field.placeholder} disabled={dis} readOnly={ro} defaultValue={dv} />
  if (t === 'textarea') return <Textarea placeholder={field.placeholder} rows={3} disabled={dis} readOnly={ro} defaultValue={dv} />
  if (t === 'editor') return <RichEditor variant="rich" placeholder={field.placeholder || 'Start typing...'} disabled={dis} value={dv} />

  if (t === 'phone') return (
    <div className="flex gap-2">
      <Select defaultValue="+91">
        <SelectTrigger className="w-[100px]"><SelectValue /></SelectTrigger>
        <SelectContent>
          <SelectItem value="+91">🇮🇳 +91</SelectItem>
          <SelectItem value="+1">🇺🇸 +1</SelectItem>
          <SelectItem value="+44">🇬🇧 +44</SelectItem>
        </SelectContent>
      </Select>
      <Input type="tel" placeholder={field.placeholder} className="flex-1" />
    </div>
  )

  if (t === 'select' || t === 'multiselect') return (
    <Select>
      <SelectTrigger><SelectValue placeholder={field.placeholder || 'Select...'} /></SelectTrigger>
      <SelectContent>
        {(field.options || ['Option 1', 'Option 2']).map((o) => (
          <SelectItem key={o} value={o.toLowerCase().replace(/\s/g, '-')}>{o}</SelectItem>
        ))}
      </SelectContent>
    </Select>
  )

  if (t === 'radio') return (
    <RadioGroup>
      {(field.options || ['Option 1', 'Option 2']).map((o) => (
        <div key={o} className="flex items-center gap-2">
          <RadioGroupItem value={o.toLowerCase().replace(/\s/g, '-')} id={`${field.id}-${o}`} />
          <Label htmlFor={`${field.id}-${o}`} className="text-sm font-normal">{o}</Label>
        </div>
      ))}
    </RadioGroup>
  )

  if (t === 'checkbox') return (
    <div className="space-y-2">
      {(field.options || ['Option 1', 'Option 2']).map((o) => (
        <div key={o} className="flex items-center gap-2">
          <CheckboxPrimitive id={`${field.id}-${o}`} />
          <Label htmlFor={`${field.id}-${o}`} className="text-sm font-normal">{o}</Label>
        </div>
      ))}
    </div>
  )

  if (t === 'toggle') return <div className="flex items-center gap-2"><Switch /><span className="text-sm">{field.placeholder || 'Toggle'}</span></div>

  if (t === 'tags') return <TagInput value={field.options || []} onChange={() => {}} placeholder="Type and press Enter..." />

  if (t === 'date') return <DatePicker />
  if (t === 'datetime') return <div className="flex gap-2"><DatePicker /><TimePicker /></div>
  if (t === 'time') return <TimePicker />

  if (t === 'file' || t === 'image') return <FileUpload variant="dropzone" accept={t === 'image' ? 'image/*' : undefined} />
  if (t === 'multifile') return <FileUpload variant="multiple" />

  if (t === 'slider') return <Slider defaultValue={[50]} max={100} />
  if (t === 'rating') return <Rating value={3} />
  if (t === 'color') return <ColorPicker />
  if (t === 'signature') return <div className="rounded-md border h-24 flex items-center justify-center text-xs text-muted-foreground cursor-crosshair hover:bg-muted/30"><Signature className="h-4 w-4 mr-1" />Click & drag to sign</div>
  if (t === 'hidden') return <div className="rounded bg-muted/50 px-2 py-1 text-[10px] text-muted-foreground italic">Hidden: {field.name}</div>
  if (t === 'key-value') return <div className="space-y-2"><div className="flex gap-2"><Input placeholder="Key" /><Input placeholder="Value" /></div><Button variant="outline" size="sm" className="text-xs"><Plus className="h-3 w-3 mr-1" />Add pair</Button></div>

  // Structural elements in LiveField — render static edit-mode preview only
  // (Preview mode uses PreviewFormField which routes to PreviewTabs/PreviewSteps)
  if (['container', 'group', 'list', 'object', 'tabs', 'steps', 'table-row'].includes(t)) return <FieldPreview field={field} />

  return <Input placeholder={field.placeholder} />
}

/* ══════════════════════════════════════════════════════════════════════════
   PALETTE ITEM (left sidebar — draggable with label + description)
   ══════════════════════════════════════════════════════════════════════════ */

function PaletteItem({ ft }: { ft: FieldTypeDef }) {
  const { attributes, listeners, setNodeRef, isDragging } = useSortable({ id: `palette-${ft.type}-${ft.label}`, data: { origin: 'palette', fieldType: ft } })
  const Icon = ft.icon
  return (
    <div ref={setNodeRef} {...attributes} {...listeners}
      className={cn('flex items-center gap-3 rounded-md px-3 py-2.5 cursor-grab active:cursor-grabbing hover:bg-muted transition-colors border-b last:border-0', isDragging && 'opacity-30')}>
      <Icon className="h-4 w-4 text-muted-foreground shrink-0" />
      <div className="min-w-0">
        <p className="text-sm font-medium leading-none">{ft.label}</p>
        {ft.desc && <p className="text-[10px] text-muted-foreground mt-0.5">{ft.desc}</p>}
      </div>
    </div>
  )
}

/* ══════════════════════════════════════════════════════════════════════════
   TREE VIEW ITEM
   ══════════════════════════════════════════════════════════════════════════ */

function TreeItem({ field, depth, isSelected, onSelect }: { field: FormField; depth: number; isSelected: boolean; onSelect: () => void }) {
  const [expanded, setExpanded] = useState(true)
  const Icon = TYPE_ICON_MAP[field.type] || Type
  const hasChildren = field.children && field.children.length > 0
  const isStructural = ['container', 'group', 'list', 'object', 'tabs', 'steps'].includes(field.type)

  return (
    <div>
      <div
        className={cn(
          'flex items-center gap-2 py-1.5 cursor-pointer transition-colors',
          isSelected ? 'text-primary font-medium' : 'text-foreground hover:text-primary',
        )}
        style={{ paddingLeft: `${depth * 20}px` }}
        onClick={onSelect}
      >
        {isStructural && hasChildren ? (
          <button onClick={(e) => { e.stopPropagation(); setExpanded(!expanded) }} className="shrink-0">
            {expanded ? <ChevronDown className="h-3.5 w-3.5 text-muted-foreground" /> : <ChevronRight className="h-3.5 w-3.5 text-muted-foreground" />}
          </button>
        ) : null}
        <Icon className="h-4 w-4 shrink-0 text-muted-foreground" />
        <span className="text-sm font-mono truncate">{field.name}</span>
      </div>
      {hasChildren && expanded && field.children!.map((child) => (
        <TreeItem key={child.id} field={child} depth={depth + 1} isSelected={false} onSelect={() => {}} />
      ))}
    </div>
  )
}

/* ══════════════════════════════════════════════════════════════════════════
   CANVAS FIELD (sortable + resize + name pill + drop indicator)
   ══════════════════════════════════════════════════════════════════════════ */

function CanvasField({ field, isSelected, selectedId, onSelect, onSelectChild, onRemove, onDuplicate, onResize, onFieldUpdate, showDropIndicator, responsiveCols, activePane, onSetActivePane }: {
  field: FormField; isSelected: boolean; selectedId: string | null; onSelect: () => void; onSelectChild: (id: string) => void; onRemove: () => void; onDuplicate: () => void
  onResize: (cols: number) => void; onFieldUpdate: (patch: Partial<FormField>) => void; showDropIndicator: boolean; responsiveCols: number
  activePane: number; onSetActivePane: (idx: number) => void
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: field.id, data: { origin: 'canvas' } })
  const style = { transform: CSS.Transform.toString(transform), transition, opacity: isDragging ? 0.25 : 1 }

  const handleResizeStart = useCallback((e: React.MouseEvent) => {
    e.stopPropagation(); e.preventDefault()
    const startX = e.clientX; const startCols = field.columns
    const parent = (e.target as HTMLElement).closest('[data-canvas-grid]')
    const cellWidth = parent ? parent.clientWidth / 12 : 60
    const onMove = (ev: MouseEvent) => { const dx = ev.clientX - startX; const nc = Math.max(1, Math.min(12, startCols + Math.round(dx / cellWidth))); if (nc !== field.columns) onResize(nc) }
    const onUp = () => { document.removeEventListener('mousemove', onMove); document.removeEventListener('mouseup', onUp) }
    document.addEventListener('mousemove', onMove); document.addEventListener('mouseup', onUp)
  }, [field.columns, onResize])

  return (
    <React.Fragment>
      {showDropIndicator && (
        <div className="col-span-12 flex items-center gap-2 -my-1 z-30">
          <div className="h-3 w-3 rounded-full bg-primary shrink-0 flex items-center justify-center"><CheckCircle2 className="h-2 w-2 text-primary-foreground" /></div>
          <div className="flex-1 h-0.5 bg-primary rounded" />
          <span className="text-[10px] font-medium text-primary-foreground bg-primary px-2 py-0.5 rounded">Drag it here</span>
        </div>
      )}
      <div ref={setNodeRef} style={{ ...style, gridColumn: `span ${responsiveCols} / span ${responsiveCols}` }}
        className={cn('group/field relative rounded-lg transition-all cursor-pointer min-h-[50px]', isSelected ? 'ring-2 ring-primary shadow-sm' : 'hover:ring-1 hover:ring-muted-foreground/20')}
        onClick={(e) => { e.stopPropagation(); onSelect() }}>

        {/* Selected: name pill + actions */}
        {isSelected && (
          <div className="absolute -top-3 left-2 right-2 flex items-center justify-between z-20">
            <div className="flex items-center gap-1 rounded bg-primary px-2 py-0.5 text-[10px] font-mono text-primary-foreground shadow-sm">{field.name}</div>
            <div className="flex gap-0.5">
              <button onClick={(e) => { e.stopPropagation(); onDuplicate() }} className="h-5 w-5 rounded flex items-center justify-center bg-primary text-primary-foreground hover:bg-primary/80 shadow-sm"><Copy className="h-3 w-3" /></button>
              <button onClick={(e) => { e.stopPropagation(); onRemove() }} className="h-5 w-5 rounded flex items-center justify-center bg-primary text-primary-foreground hover:bg-primary/80 shadow-sm"><Trash2 className="h-3 w-3" /></button>
            </div>
          </div>
        )}

        {/* Column indicator */}
        {isSelected && <div className="absolute -left-6 top-1/2 -translate-y-1/2 flex h-5 w-5 items-center justify-center rounded border bg-background text-[9px] font-bold text-muted-foreground shadow-sm z-20">{responsiveCols}</div>}

        <div className={cn('p-3', isSelected && 'pt-5')}>
          <div {...attributes} {...listeners} className="absolute top-2 left-0.5 cursor-grab active:cursor-grabbing opacity-0 group-hover/field:opacity-100 transition-opacity p-0.5 rounded hover:bg-muted z-10"><GripVertical className="h-3.5 w-3.5 text-muted-foreground" /></div>
          <div className="pl-5">
            {!IS_STATIC(field.type) && !['container', 'group', 'list', 'object', 'tabs', 'steps', 'table-row'].includes(field.type) && (
              <Label className="text-sm select-none mb-1.5 block">{field.label}{field.required && <span className="text-destructive ml-0.5">*</span>}</Label>
            )}

            {/* Structural elements render their children with proper UI */}
            {field.children !== undefined ? (
              <StructuralPreview field={field} onUpdate={onFieldUpdate} activePane={activePane} onSetActivePane={onSetActivePane} selectedId={selectedId} onSelectChild={onSelectChild} />
            ) : (
              <FieldPreview field={field} />
            )}

            {field.description && <p className="text-[10px] text-muted-foreground mt-1">{field.description}</p>}
          </div>
        </div>

        {/* Non-selected hover actions */}
        {!isSelected && (
          <div className="absolute top-1 right-1 hidden group-hover/field:flex gap-0.5 z-10">
            <button onClick={(e) => { e.stopPropagation(); onDuplicate() }} className="h-5 w-5 rounded flex items-center justify-center bg-muted hover:bg-primary/20"><Copy className="h-3 w-3 text-muted-foreground" /></button>
            <button onClick={(e) => { e.stopPropagation(); onRemove() }} className="h-5 w-5 rounded flex items-center justify-center bg-destructive/10 hover:bg-destructive/20"><Trash2 className="h-3 w-3 text-destructive" /></button>
          </div>
        )}

        {/* Resize handle */}
        <div onMouseDown={handleResizeStart}
          className={cn('absolute top-0 right-0 w-2 h-full cursor-col-resize z-20 group/resize flex items-center justify-center', isSelected ? 'opacity-100' : 'opacity-0 group-hover/field:opacity-100')}>
          <div className={cn('w-1 h-8 rounded-full transition-colors', isSelected ? 'bg-primary' : 'bg-muted-foreground/30 group-hover/resize:bg-primary')} />
        </div>
      </div>
    </React.Fragment>
  )
}

/* ══════════════════════════════════════════════════════════════════════════
   CANVAS DROP ZONE
   ══════════════════════════════════════════════════════════════════════════ */

function CanvasDropZone({ children, isOver }: { children: React.ReactNode; isOver: boolean }) {
  const { setNodeRef } = useDroppable({ id: 'form-canvas' })
  return <div ref={setNodeRef} className={cn('min-h-[400px] rounded-lg transition-all p-2', isOver && 'bg-primary/5 ring-2 ring-primary/20')}>{children}</div>
}

/* ══════════════════════════════════════════════════════════════════════════
   RIGHT PANEL — Settings / Theme / Export
   ══════════════════════════════════════════════════════════════════════════ */

/* ── Toggle group helper (Default/On/Off style) ── */
function TriToggle({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return (
    <div className="flex rounded-md border overflow-hidden">
      {['Default', 'On', 'Off'].map((v) => (
        <button key={v} onClick={() => onChange(v.toLowerCase())}
          className={cn('px-2.5 py-1 text-[10px] font-medium transition-colors', value === v.toLowerCase() ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:bg-muted')}>
          {v}
        </button>
      ))}
    </div>
  )
}



type FormSettingsType = { name: string; previewFull: boolean; previewWidth: number; nesting: boolean; endpoint: string; method: string; uniqueId: boolean; liveValidation: string; size: string; forceLabels: string; floatPlaceholders: string; displayErrors: string; displayMessages: string }
type ThemeType = { primary: string; primaryDarker: string; onPrimary: string; dangerText: string; dangerBg: string; successText: string; successBg: string; gray50: string; gray100: string; gray200: string; gray300: string; gray400: string; gray500: string; gray600: string; gray700: string; gray800: string; borderRadius: number; fontSize: number; sizePreset: string }

function RightPanel({ field, fields, onUpdate, onDeselect, settings, onSettingsChange, theme, onThemeChange, onShowCodeExport }: {
  field: FormField | null; fields: FormField[]; onUpdate: (id: string, patch: Partial<FormField>) => void
  onDeselect: () => void; settings: FormSettingsType; onSettingsChange: (patch: Partial<FormSettingsType>) => void
  theme: ThemeType; onThemeChange: (patch: Partial<ThemeType>) => void
  onShowCodeExport?: () => void
}) {
  const [searchParams] = useSearchParams()
  const jobIdStr = searchParams.get('jobId')
  const hasOptions = field && ['select', 'multiselect', 'radio', 'checkbox', 'tags'].includes(field.type)

  /* ── When a field is selected: show field config accordion ── */
  if (field) {
    return (
      <div className="flex flex-col h-full overflow-hidden">
        {/* Header */}
        <div className="flex items-center gap-2 px-3 py-2.5 border-b bg-muted/30 shrink-0">
          <button onClick={onDeselect} className="h-6 w-6 rounded-md flex items-center justify-center hover:bg-muted transition-colors shrink-0"><X className="h-3.5 w-3.5" /></button>
          <div className="flex-1 min-w-0">
            <span className="text-[13px] font-semibold block truncate">{field.label}</span>
            <span className="text-[10px] font-mono text-muted-foreground truncate block">{field.name}</span>
          </div>
          <Badge variant="outline" className="text-[9px] h-5 px-1.5 shrink-0">{field.type}</Badge>
          <div className="flex gap-0.5 shrink-0">
            <Tooltip><TooltipTrigger asChild><button className="h-6 w-6 rounded-md flex items-center justify-center hover:bg-muted"><Copy className="h-3 w-3 text-muted-foreground" /></button></TooltipTrigger><TooltipContent>Duplicate</TooltipContent></Tooltip>
            <Tooltip><TooltipTrigger asChild><button className="h-6 w-6 rounded-md flex items-center justify-center hover:bg-destructive/10"><Trash2 className="h-3 w-3 text-muted-foreground" /></button></TooltipTrigger><TooltipContent>Delete</TooltipContent></Tooltip>
          </div>
        </div>

        {/* Scrollable accordion sections */}
        <div className="flex-1 overflow-y-auto overflow-x-hidden min-h-0">
          <Accordion type="multiple" defaultValue={['properties', 'layout']} className="px-0">
            {/* Properties */}
            <AccordionItem value="properties" className="border-b px-3">
              <AccordionTrigger className="py-3 text-sm font-semibold hover:no-underline">Properties</AccordionTrigger>
              <AccordionContent className="pb-4 space-y-3">
                <div className="space-y-1.5"><Label className="text-xs">Label</Label><Input value={field.label} onChange={(e) => onUpdate(field.id, { label: e.target.value })} className="h-8 text-xs" /></div>
                <div className="space-y-1.5"><Label className="text-xs">Name (key)</Label><Input value={field.name} onChange={(e) => onUpdate(field.id, { name: e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, '_') })} className="h-8 text-xs font-mono" /></div>
                <div className="space-y-1.5"><Label className="text-xs">Placeholder</Label><Input value={field.placeholder || ''} onChange={(e) => onUpdate(field.id, { placeholder: e.target.value })} className="h-8 text-xs" /></div>
                <div className="space-y-1.5"><Label className="text-xs">Description</Label><Input value={field.description || ''} onChange={(e) => onUpdate(field.id, { description: e.target.value })} className="h-8 text-xs" /></div>
                <div className="space-y-1.5"><Label className="text-xs">Input type</Label><Badge variant="outline" className="text-[10px] font-mono">{field.type}</Badge></div>
              </AccordionContent>
            </AccordionItem>

            {/* Data */}
            <AccordionItem value="data" className="border-b px-3">
              <AccordionTrigger className="py-3 text-sm font-semibold hover:no-underline">Data</AccordionTrigger>
              <AccordionContent className="pb-4 space-y-3">
                <div className="space-y-1.5"><Label className="text-xs">Default value</Label><Input value={field.defaultValue || ''} onChange={(e) => onUpdate(field.id, { defaultValue: e.target.value })} className="h-8 text-xs" /></div>
                {hasOptions && <div className="space-y-1.5"><Label className="text-xs">Options (one per line)</Label><Textarea value={(field.options || []).join('\n')} onChange={(e) => onUpdate(field.id, { options: e.target.value.split('\n').filter(Boolean) })} rows={4} className="text-xs" /></div>}
                <div className="flex items-center justify-between"><Label className="text-xs">Submit data</Label><Switch checked={field.submitData !== false} onCheckedChange={(c) => onUpdate(field.id, { submitData: c })} /></div>
              </AccordionContent>
            </AccordionItem>

            {/* Decorators */}
            <AccordionItem value="decorators" className="border-b px-3">
              <AccordionTrigger className="py-3 text-sm font-semibold hover:no-underline">Decorators</AccordionTrigger>
              <AccordionContent className="pb-4 space-y-3">
                <div className="space-y-1.5"><Label className="text-xs">Prefix</Label><Input value={field.prefix || ''} onChange={(e) => onUpdate(field.id, { prefix: e.target.value })} className="h-8 text-xs" placeholder="e.g. $" /></div>
                <div className="space-y-1.5"><Label className="text-xs">Suffix</Label><Input value={field.suffix || ''} onChange={(e) => onUpdate(field.id, { suffix: e.target.value })} className="h-8 text-xs" placeholder="e.g. kg" /></div>
                <div className="space-y-1.5"><Label className="text-xs">Before text</Label><Input value={field.beforeText || ''} onChange={(e) => onUpdate(field.id, { beforeText: e.target.value })} className="h-8 text-xs" placeholder="Text shown before field" /></div>
                <div className="space-y-1.5"><Label className="text-xs">After text</Label><Input value={field.afterText || ''} onChange={(e) => onUpdate(field.id, { afterText: e.target.value })} className="h-8 text-xs" placeholder="Text shown after field" /></div>
                <div className="space-y-1.5"><Label className="text-xs">Tooltip</Label><Input value={field.tooltip || ''} onChange={(e) => onUpdate(field.id, { tooltip: e.target.value })} className="h-8 text-xs" placeholder="Hover tooltip" /></div>
              </AccordionContent>
            </AccordionItem>

            {/* Layout */}
            <AccordionItem value="layout" className="border-b px-3">
              <AccordionTrigger className="py-3 text-sm font-semibold hover:no-underline">Layout</AccordionTrigger>
              <AccordionContent className="pb-4 space-y-3">
                <div>
                  <Label className="text-xs mb-1.5 block">Size</Label>
                  <div className="flex gap-1">{(['default', 'small', 'medium', 'large'] as const).map((s) => (
                    <Button key={s} variant={(field.fieldSize || 'default') === s ? 'default' : 'outline'} size="sm" className="flex-1 text-[10px] h-7 px-1 capitalize" onClick={() => onUpdate(field.id, { fieldSize: s })}>{s}</Button>
                  ))}</div>
                </div>
                <div>
                  <Label className="text-xs mb-1.5 block">Columns ({field.columns}/12)</Label>
                  <Slider value={[field.columns]} min={1} max={12} step={1} onValueChange={([v]) => onUpdate(field.id, { columns: v })} />
                  <div className="grid grid-cols-4 gap-1 mt-2">{[3, 4, 6, 12].map((c) => <Button key={c} variant={field.columns === c ? 'default' : 'outline'} size="sm" className="text-[10px] h-7" onClick={() => onUpdate(field.id, { columns: c })}>{c === 12 ? 'Full' : c === 6 ? '1/2' : c === 4 ? '1/3' : '1/4'}</Button>)}</div>
                </div>
                <Separator />
                <div className="flex items-center justify-between"><Label className="text-xs">Force label</Label><TriToggle value={field.forceLabel || 'default'} onChange={(v) => onUpdate(field.id, { forceLabel: v as any })} /></div>
                <div className="flex items-center justify-between"><Label className="text-xs">Float placeholder</Label><TriToggle value={field.floatPlaceholder || 'default'} onChange={(v) => onUpdate(field.id, { floatPlaceholder: v as any })} /></div>
                <div className="flex items-center justify-between"><Label className="text-xs">Display errors</Label><TriToggle value={field.displayError || 'default'} onChange={(v) => onUpdate(field.id, { displayError: v as any })} /></div>
                <div className="flex items-center justify-between"><Label className="text-xs">Display messages</Label><TriToggle value={field.displayMessage || 'default'} onChange={(v) => onUpdate(field.id, { displayMessage: v as any })} /></div>
              </AccordionContent>
            </AccordionItem>

            {/* Validation */}
            <AccordionItem value="validation" className="border-b px-3">
              <AccordionTrigger className="py-3 text-sm font-semibold hover:no-underline">Validation</AccordionTrigger>
              <AccordionContent className="pb-4 space-y-3">
                <div className="flex items-center justify-between"><Label className="text-xs">Required</Label><Switch checked={field.required} onCheckedChange={(c) => onUpdate(field.id, { required: c })} /></div>
                {['text', 'textarea', 'password', 'email', 'url', 'editor', 'number'].includes(field.type) && <>
                  <div className="space-y-1.5"><Label className="text-xs">{['number', 'slider'].includes(field.type) ? 'Min value' : 'Min length'}</Label><Input value={field.validation?.min || ''} onChange={(e) => onUpdate(field.id, { validation: { ...field.validation, min: e.target.value } })} className="h-8 text-xs" type="number" /></div>
                  <div className="space-y-1.5"><Label className="text-xs">{['number', 'slider'].includes(field.type) ? 'Max value' : 'Max length'}</Label><Input value={field.validation?.max || ''} onChange={(e) => onUpdate(field.id, { validation: { ...field.validation, max: e.target.value } })} className="h-8 text-xs" type="number" /></div>
                </>}
                <div className="space-y-1.5"><Label className="text-xs">Regex pattern</Label><Input value={field.validation?.pattern || ''} onChange={(e) => onUpdate(field.id, { validation: { ...field.validation, pattern: e.target.value } })} className="h-8 text-xs font-mono" placeholder="^[a-zA-Z]+$" /></div>
              </AccordionContent>
            </AccordionItem>

            {/* Table Settings */}
            {field.type === 'table-row' && (
              <AccordionItem value="table" className="border-b px-3">
                <AccordionTrigger className="py-3 text-sm font-semibold hover:no-underline">Table Settings</AccordionTrigger>
                <AccordionContent className="pb-4 space-y-3">
                  <div className="space-y-1.5">
                    <Label className="text-xs">Rows</Label>
                    <div className="flex gap-1">
                      {[1, 2, 3, 4, 5, 6].map((n) => (
                        <Button key={n} variant={(field.tableRows || 2) === n ? 'default' : 'outline'} size="sm" className="flex-1 text-xs h-7"
                          onClick={() => onUpdate(field.id, { tableRows: n })}>{n}</Button>
                      ))}
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs">Columns</Label>
                    <div className="flex gap-1">
                      {[1, 2, 3, 4, 5, 6].map((n) => (
                        <Button key={n} variant={(field.tableCols || 3) === n ? 'default' : 'outline'} size="sm" className="flex-1 text-xs h-7"
                          onClick={() => onUpdate(field.id, { tableCols: n })}>{n}</Button>
                      ))}
                    </div>
                  </div>
                  <p className="text-[10px] text-muted-foreground">Click a cell in the table, then drag any field or static component from the sidebar to drop it inside.</p>
                </AccordionContent>
              </AccordionItem>
            )}

            {/* Conditions */}
            <AccordionItem value="conditions" className="border-b px-3">
              <AccordionTrigger className="py-3 text-sm font-semibold hover:no-underline">Conditions</AccordionTrigger>
              <AccordionContent className="pb-4 space-y-3">
                <div className="flex items-center justify-between"><Label className="text-xs">Hidden</Label><Switch checked={field.hidden || false} onCheckedChange={(c) => onUpdate(field.id, { hidden: c })} /></div>
                <p className="text-xs text-muted-foreground">Show/hide this field based on other field values.</p>
                <Button variant="outline" size="sm" className="w-full text-xs"><Plus className="mr-2 h-3.5 w-3.5" />Add Condition</Button>
              </AccordionContent>
            </AccordionItem>

            {/* Attributes */}
            <AccordionItem value="attributes" className="border-0 px-3">
              <AccordionTrigger className="py-3 text-sm font-semibold hover:no-underline">Attributes</AccordionTrigger>
              <AccordionContent className="pb-4 space-y-3">
                <div className="flex items-center justify-between"><Label className="text-xs">Disabled</Label><Switch checked={field.disabled || false} onCheckedChange={(c) => onUpdate(field.id, { disabled: c })} /></div>
                <div className="flex items-center justify-between"><Label className="text-xs">Readonly</Label><Switch checked={field.readonly || false} onCheckedChange={(c) => onUpdate(field.id, { readonly: c })} /></div>
                <div className="space-y-1.5"><Label className="text-xs">ID attribute</Label><Input value={field.htmlId || ''} onChange={(e) => onUpdate(field.id, { htmlId: e.target.value })} className="h-8 text-xs font-mono" placeholder="field-id" /></div>
                <div className="space-y-1.5"><Label className="text-xs">CSS classes</Label><Input value={field.cssClass || ''} onChange={(e) => onUpdate(field.id, { cssClass: e.target.value })} className="h-8 text-xs font-mono" placeholder="custom-class" /></div>
                <div className="flex items-center justify-between"><Label className="text-xs">Autocomplete</Label><Switch checked={field.autocomplete !== false} onCheckedChange={(c) => onUpdate(field.id, { autocomplete: c })} /></div>
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        </div>
      </div>
    )
  }

  /* ── No field selected: form-level Settings / Theme / Export ── */
  return (
    <Tabs defaultValue="settings" className="flex flex-col h-full overflow-hidden">
      <TabsList className="w-full rounded-none border-b bg-transparent h-auto p-0 shrink-0">
        {['settings', 'theme', 'export'].map((t) => (
          <TabsTrigger key={t} value={t} className="flex-1 rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:shadow-none py-2.5 text-xs font-medium capitalize">{t}</TabsTrigger>
        ))}
      </TabsList>

      {/* ── Settings ── */}
      <TabsContent value="settings" className="mt-0 flex-1 overflow-hidden">
        <div className="h-full overflow-y-auto">
          <Accordion type="multiple" defaultValue={['properties']}>
            {/* Properties */}
            <AccordionItem value="properties" className="px-4">
              <AccordionTrigger className="py-3 text-sm font-semibold hover:no-underline">Properties</AccordionTrigger>
              <AccordionContent className="pb-4 space-y-3">
                <div className="flex items-center gap-3"><Label className="text-xs w-24 shrink-0">Name</Label><Input value={settings.name} onChange={(e) => onSettingsChange({ name: e.target.value })} className="h-8 text-xs" /></div>
                <div className="flex items-center gap-3">
                  <Label className="text-xs w-24 shrink-0">Preview width</Label>
                  <div className="flex gap-1 flex-1">
                    <Button variant={settings.previewFull ? 'default' : 'outline'} size="sm" className="text-xs h-7 px-2" onClick={() => onSettingsChange({ previewFull: !settings.previewFull })}>Full</Button>
                    <Input value={settings.previewWidth} onChange={(e) => onSettingsChange({ previewWidth: parseInt(e.target.value) || 480 })} className="h-7 text-xs w-14" type="number" disabled={settings.previewFull} />
                    <span className="text-xs text-muted-foreground self-center">px</span>
                  </div>
                </div>
                <div className="flex items-center justify-between"><Label className="text-xs">Nesting</Label><Switch checked={settings.nesting} onCheckedChange={(c) => onSettingsChange({ nesting: c })} /></div>
              </AccordionContent>
            </AccordionItem>

            {/* Submission */}
            <AccordionItem value="submission" className="px-4">
              <AccordionTrigger className="py-3 text-sm font-semibold hover:no-underline">Submission</AccordionTrigger>
              <AccordionContent className="pb-4 space-y-3">
                <div className="flex gap-2">
                  <div className="flex items-center gap-1 rounded-md border px-2 h-8 text-xs flex-1">
                    <Link2 className="h-3 w-3 shrink-0 text-muted-foreground" />
                    <Input value={settings.endpoint} onChange={(e) => onSettingsChange({ endpoint: e.target.value })} placeholder="Endpoint (default)" className="h-6 text-xs border-0 p-0 shadow-none focus-visible:ring-0" />
                  </div>
                  <Select value={settings.method} onValueChange={(v) => onSettingsChange({ method: v as any })}>
                    <SelectTrigger className="h-8 text-xs w-24"><SelectValue /></SelectTrigger>
                    <SelectContent><SelectItem value="post">POST</SelectItem><SelectItem value="get">GET</SelectItem><SelectItem value="put">PUT</SelectItem><SelectItem value="patch">PATCH</SelectItem><SelectItem value="delete">DELETE</SelectItem></SelectContent>
                  </Select>
                </div>
                <div className="flex items-center gap-2">
                  <CheckboxPrimitive checked={settings.uniqueId} onCheckedChange={(c) => onSettingsChange({ uniqueId: !!c })} />
                  <Label className="text-xs">Add unique identifier</Label>
                </div>
              </AccordionContent>
            </AccordionItem>

            {/* Validation */}
            <AccordionItem value="validation" className="px-4">
              <AccordionTrigger className="py-3 text-sm font-semibold hover:no-underline">Validation</AccordionTrigger>
              <AccordionContent className="pb-4">
                <div className="flex items-center justify-between"><Label className="text-xs">Live validation</Label><TriToggle value={settings.liveValidation} onChange={(v) => onSettingsChange({ liveValidation: v as any })} /></div>
              </AccordionContent>
            </AccordionItem>

            {/* Layout */}
            <AccordionItem value="layout" className="border-0 px-4">
              <AccordionTrigger className="py-3 text-sm font-semibold hover:no-underline">Layout</AccordionTrigger>
              <AccordionContent className="pb-4 space-y-4">
                <div>
                  <Label className="text-xs mb-1.5 block">Size</Label>
                  <div className="flex gap-1">{(['default', 'small', 'medium', 'large'] as const).map((s) => (
                    <Button key={s} variant={settings.size === s ? 'default' : 'outline'} size="sm" className="flex-1 text-[10px] h-7 px-1 capitalize" onClick={() => onSettingsChange({ size: s })}>{s}</Button>
                  ))}</div>
                </div>
                <div>
                  <Label className="text-xs mb-1.5 block">Columns</Label>
                  <div className="flex rounded-md border overflow-hidden mb-2">{['Default', 'Tablet', 'Desktop'].map((d) => <button key={d} className={cn('flex-1 py-1.5 text-[10px] font-medium transition-colors', d === 'Default' ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:bg-muted')}>{d}</button>)}</div>
                  <div className="flex items-center gap-2 text-xs"><span className="font-medium">DEFAULT</span><span className="ml-auto text-primary text-[10px]">VIEWPORT SIZE &gt;=0PX</span></div>
                  <div className="flex items-center gap-2 mt-2"><CheckCircle2 className="h-3.5 w-3.5 text-primary" /><Label className="text-xs">Default column widths</Label></div>
                </div>
                <Separator />
                <div className="flex items-center justify-between"><Label className="text-xs">Force labels</Label><TriToggle value={settings.forceLabels} onChange={(v) => onSettingsChange({ forceLabels: v as any })} /></div>
                <div className="flex items-center justify-between"><Label className="text-xs">Float placeholders</Label><TriToggle value={settings.floatPlaceholders} onChange={(v) => onSettingsChange({ floatPlaceholders: v as any })} /></div>
                <div className="flex items-center justify-between"><Label className="text-xs">Display errors</Label><TriToggle value={settings.displayErrors} onChange={(v) => onSettingsChange({ displayErrors: v as any })} /></div>
                <div className="flex items-center justify-between"><Label className="text-xs">Display messages</Label><TriToggle value={settings.displayMessages} onChange={(v) => onSettingsChange({ displayMessages: v as any })} /></div>
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        </div>
      </TabsContent>

      {/* ── Theme ── */}
      <TabsContent value="theme" className="mt-0 flex-1 overflow-hidden">
        <div className="h-full overflow-y-auto">
          <div className="px-4 py-3 space-y-4">
            <p className="text-sm font-semibold">Theme</p>
            <div className="space-y-3">
              <div className="flex items-center gap-3"><Label className="text-xs w-20 shrink-0">Theme</Label><Input defaultValue="Custom" className="h-8 text-xs flex-1" /><Button size="sm" className="text-xs h-8" onClick={() => toast.success('Theme saved')}>Save</Button></div>
              <div className="flex items-center gap-3"><Label className="text-xs w-20 shrink-0">Load theme</Label><Select defaultValue="default"><SelectTrigger className="h-8 text-xs flex-1"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="default">Default</SelectItem><SelectItem value="minimal">Minimal</SelectItem><SelectItem value="material">Material</SelectItem></SelectContent></Select><Button size="sm" className="text-xs h-8">Load</Button></div>
            </div>
            <div className="flex gap-1">{(['small', 'medium', 'large'] as const).map((s) => (
              <Button key={s} variant={theme.sizePreset === s ? 'default' : 'outline'} size="sm" className="flex-1 text-xs capitalize" onClick={() => onThemeChange({ sizePreset: s })}>{s}</Button>
            ))}</div>

            <Separator />
            <p className="text-sm font-semibold">Colors</p>
            <div className="space-y-2.5">
              {([
                ['Primary', 'primary'], ['Primary darker', 'primaryDarker'], ['On primary', 'onPrimary'],
              ] as const).map(([label, key]) => (
                <div key={key} className="flex items-center justify-between">
                  <Label className="text-xs">{label}</Label>
                  <div className="flex items-center gap-1.5">
                    <Input value={theme[key]} onChange={(e) => onThemeChange({ [key]: e.target.value })} className="h-7 w-[72px] text-[10px] font-mono text-right" />
                    <Input type="color" value={theme[key]} onChange={(e) => onThemeChange({ [key]: e.target.value })} className="h-7 w-7 p-0.5 cursor-pointer rounded" />
                  </div>
                </div>
              ))}
              <Separator />
              {([['Danger text', 'dangerText'], ['Danger background', 'dangerBg']] as const).map(([label, key]) => (
                <div key={key} className="flex items-center justify-between">
                  <Label className="text-xs">{label}</Label>
                  <div className="flex items-center gap-1.5">
                    <Input value={theme[key]} onChange={(e) => onThemeChange({ [key]: e.target.value })} className="h-7 w-[72px] text-[10px] font-mono text-right" />
                    <Input type="color" value={theme[key]} onChange={(e) => onThemeChange({ [key]: e.target.value })} className="h-7 w-7 p-0.5 cursor-pointer rounded" />
                  </div>
                </div>
              ))}
              <Separator />
              {([['Success text', 'successText'], ['Success background', 'successBg']] as const).map(([label, key]) => (
                <div key={key} className="flex items-center justify-between">
                  <Label className="text-xs">{label}</Label>
                  <div className="flex items-center gap-1.5">
                    <Input value={theme[key]} onChange={(e) => onThemeChange({ [key]: e.target.value })} className="h-7 w-[72px] text-[10px] font-mono text-right" />
                    <Input type="color" value={theme[key]} onChange={(e) => onThemeChange({ [key]: e.target.value })} className="h-7 w-7 p-0.5 cursor-pointer rounded" />
                  </div>
                </div>
              ))}
              <Separator />
              {([['Gray 50', 'gray50'], ['Gray 100', 'gray100'], ['Gray 200', 'gray200'], ['Gray 300', 'gray300'], ['Gray 400', 'gray400'], ['Gray 500', 'gray500'], ['Gray 600', 'gray600'], ['Gray 700', 'gray700'], ['Gray 800', 'gray800']] as const).map(([label, key]) => (
                <div key={key} className="flex items-center justify-between">
                  <Label className="text-xs">{label}</Label>
                  <div className="flex items-center gap-1.5">
                    <Input value={theme[key]} onChange={(e) => onThemeChange({ [key]: e.target.value })} className="h-7 w-[72px] text-[10px] font-mono text-right" />
                    <Input type="color" value={theme[key]} onChange={(e) => onThemeChange({ [key]: e.target.value })} className="h-7 w-7 p-0.5 cursor-pointer rounded" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </TabsContent>

      {/* ── Export ── */}
      <TabsContent value="export" className="mt-0 flex-1 overflow-hidden">
        <div className="h-full overflow-y-auto">
          <div className="px-4 py-3 space-y-3">
            <Button variant="outline" size="sm" className="w-full text-xs h-9 justify-start gap-2" onClick={async () => { 
              const schema = JSON.stringify({ settings, fields }, null, 2);
              navigator.clipboard.writeText(schema); 
              toast.success('JSON copied');
              try {
                if (jobIdStr) {
                  await formBuilderService.saveForm(parseInt(jobIdStr), schema);
                } else {
                  await formBuilderService.saveTemplate(0, settings.name || 'New Template', schema, 0);
                }
                toast.success('Form saved to database successfully');
              } catch (err) {
                console.error(err);
              }
            }}><Copy className="h-3.5 w-3.5" />Copy JSON Schema</Button>
            <Button variant="outline" size="sm" className="w-full text-xs h-9 justify-start gap-2" onClick={async () => { 
              const schema = JSON.stringify({ settings, fields }, null, 2);
              const blob = new Blob([schema], { type: 'application/json' }); 
              const url = URL.createObjectURL(blob); 
              const a = document.createElement('a'); a.href = url; a.download = `${settings.name.toLowerCase().replace(/\s/g, '-')}-form.json`; a.click(); URL.revokeObjectURL(url); 
              toast.success('Downloaded');
              try {
                if (jobIdStr) {
                  await formBuilderService.saveForm(parseInt(jobIdStr), schema);
                } else {
                  await formBuilderService.saveTemplate(0, settings.name || 'New Template', schema, 0);
                }
                toast.success('Form saved to database successfully');
              } catch (err) {
                console.error(err);
              }
            }}><Download className="h-3.5 w-3.5" />Download JSON</Button>
            <Separator />
            <p className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wide">Code export</p>
            <Button variant="default" size="sm" className="w-full text-xs h-9 justify-start gap-2" onClick={() => onShowCodeExport?.()}><Code2 className="h-3.5 w-3.5" />Generate React + TypeScript</Button>
            <p className="text-[10px] text-muted-foreground">Generates a complete React component with form fields, validation, and submit handler using Tailwind CSS.</p>
          </div>
        </div>
      </TabsContent>
    </Tabs>
  )
}

/* ══════════════════════════════════════════════════════════════════════════
   MAIN PAGE
   ══════════════════════════════════════════════════════════════════════════ */

/* ── Recursive field helpers (module-level) ── */
function _findField(items: FormField[], id: string): FormField | null {
  for (const f of items) {
    if (f.id === id) return f
    if (f.children) { const found = _findField(f.children, id); if (found) return found }
  }
  return null
}

function _updateFieldDeep(items: FormField[], id: string, patch: Partial<FormField>): FormField[] {
  return items.map((f) => {
    if (f.id === id) return { ...f, ...patch }
    if (f.children) { const updated = _updateFieldDeep(f.children, id, patch); if (updated !== f.children) return { ...f, children: updated } }
    return f
  })
}

/* ══════════════════════════════════════════════════════════════════════════
   PREVIEW FORM — renders the actual form as end users would see it
   Containers/groups flatten children. Tabs/steps render as real UI.
   ══════════════════════════════════════════════════════════════════════════ */

function PreviewFormField({ f, formSettings, theme, getResponsiveCols }: {
  f: FormField; formSettings: any; theme: any; getResponsiveCols: (c: number) => number
}) {
  const showLabel = (f.forceLabel || formSettings.forceLabels) !== 'off'
  const showDesc = (f.displayMessage || formSettings.displayMessages) !== 'off'
  const showError = (f.displayError || formSettings.displayErrors) === 'on'
  const size = f.fieldSize && f.fieldSize !== 'default' ? f.fieldSize : formSettings.size
  const IS_STRUCT = ['container', 'group', 'list', 'object', 'tabs', 'steps', 'table-row'].includes(f.type)

  if (f.hidden) return null

  // ── Container / Group / Object — invisible wrappers, render children in a sub-grid ──
  if (['container', 'group', 'object'].includes(f.type)) {
    const kids = f.children || []
    if (kids.length === 0) return null
    return (
      <div style={{ gridColumn: `span ${getResponsiveCols(f.columns)}` }}>
        <div className={cn('grid grid-cols-12', formSettings.size === 'small' ? 'gap-3' : formSettings.size === 'large' ? 'gap-6' : 'gap-5')}>
          {kids.map((c) => <PreviewFormField key={c.id} f={c} formSettings={formSettings} theme={theme} getResponsiveCols={getResponsiveCols} />)}
        </div>
      </div>
    )
  }

  // ── List (Repeatable) — show one set + add button ──
  if (f.type === 'list') {
    const kids = f.children || []
    return (
      <div style={{ gridColumn: `span ${getResponsiveCols(f.columns)}` }} className="space-y-3">
        <div className="rounded-lg border p-4">
          <div className={cn('grid grid-cols-12', formSettings.size === 'small' ? 'gap-3' : 'gap-4')}>
            {kids.map((c) => <PreviewFormField key={c.id} f={c} formSettings={formSettings} theme={theme} getResponsiveCols={getResponsiveCols} />)}
          </div>
        </div>
        <Button variant="outline" size="sm" className="text-xs"><Plus className="h-3 w-3 mr-1.5" />Add another</Button>
      </div>
    )
  }

  // ── Tabs — render as real tabbed UI ──
  if (f.type === 'tabs') {
    const panes = (f.children || []).filter((c) => c.type === 'tab-pane')
    if (panes.length === 0) return null
    return (
      <div style={{ gridColumn: `span ${getResponsiveCols(f.columns)}` }}>
        <PreviewTabs panes={panes} formSettings={formSettings} theme={theme} getResponsiveCols={getResponsiveCols} />
      </div>
    )
  }

  // ── Steps — render as real wizard UI ──
  if (f.type === 'steps') {
    const panes = (f.children || []).filter((c) => c.type === 'step-pane')
    if (panes.length === 0) return null
    return (
      <div style={{ gridColumn: `span ${getResponsiveCols(f.columns)}` }}>
        <PreviewSteps panes={panes} formSettings={formSettings} theme={theme} getResponsiveCols={getResponsiveCols} />
      </div>
    )
  }

  // ── Table ──
  if (f.type === 'table-row') {
    const rows = f.tableRows || 2, cols = f.tableCols || 3
    const cells = f.children || []
    return (
      <div style={{ gridColumn: `span ${getResponsiveCols(f.columns)}` }}>
        <div className="rounded-xl border overflow-hidden shadow-sm">
          <table className="w-full border-collapse">
            <thead>
              <tr className="bg-muted/40">
                {Array.from({ length: cols }, (_, c) => (
                  <th key={c} className="border-b border-r last:border-r-0 border-border px-4 py-2.5 text-xs font-semibold text-left text-muted-foreground">Column {c + 1}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {Array.from({ length: rows }, (_, r) => (
                <tr key={r} className="border-b last:border-b-0 border-border">
                  {Array.from({ length: cols }, (_, c) => {
                    const cell = cells[r * cols + c]
                    const cellChildren = cell?.children || []
                    return (
                      <td key={c} className="border-r last:border-r-0 border-border px-3 py-2.5 align-top">
                        {cellChildren.length > 0 ? (
                          <div className="space-y-2">
                            {cellChildren.map((child) => (
                              <div key={child.id}>
                                {!IS_STATIC(child.type) && <Label className="text-xs mb-1 block font-medium">{child.label}{child.required && <span className="text-destructive ml-0.5">*</span>}</Label>}
                                <LiveField field={child} />
                                {child.description && <p className="text-[10px] text-muted-foreground mt-0.5">{child.description}</p>}
                              </div>
                            ))}
                          </div>
                        ) : (
                          <div className="h-8" />
                        )}
                      </td>
                    )
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    )
  }

  // ── Regular fields ──
  return (
    <div
      style={{ gridColumn: `span ${getResponsiveCols(f.columns)}` }}
      className={cn(f.cssClass, size === 'small' && 'text-xs', size === 'large' && 'text-base')}
      id={f.htmlId || undefined} title={f.tooltip || undefined}
    >
      {f.beforeText && <p className="text-xs text-muted-foreground mb-1">{f.beforeText}</p>}
      {showLabel && !IS_STATIC(f.type) && !IS_STRUCT && (
        <Label className={cn('mb-1.5 block', size === 'small' ? 'text-xs' : size === 'large' ? 'text-base' : 'text-sm')}>
          {f.label}{f.required && <span style={{ color: theme.dangerText }} className="ml-0.5">*</span>}
        </Label>
      )}
      {f.prefix || f.suffix ? (
        <div className="flex items-center gap-2">
          {f.prefix && <span className="text-sm text-muted-foreground shrink-0">{f.prefix}</span>}
          <div className="flex-1"><LiveField field={f} /></div>
          {f.suffix && <span className="text-sm text-muted-foreground shrink-0">{f.suffix}</span>}
        </div>
      ) : (
        <LiveField field={f} />
      )}
      {showDesc && f.description && <p className="text-xs mt-1.5" style={{ color: theme.gray500 }}>{f.description}</p>}
      {showError && f.required && <p className="text-xs mt-1" style={{ color: theme.dangerText }}>This field is required</p>}
      {f.afterText && <p className="text-xs text-muted-foreground mt-1">{f.afterText}</p>}
    </div>
  )
}

function PreviewTabs({ panes, formSettings, theme, getResponsiveCols }: {
  panes: FormField[]; formSettings: any; theme: any; getResponsiveCols: (c: number) => number
}) {
  const [active, setActive] = useState(0)
  const safeIdx = Math.min(active, panes.length - 1)
  const pane = panes[safeIdx]
  return (
    <div className="rounded-xl border overflow-hidden shadow-sm">
      <div className="flex border-b bg-muted/40">
        {panes.map((p, i) => (
          <button key={p.id} onClick={() => setActive(i)}
            className={cn('px-5 py-3 text-sm font-medium border-b-2 -mb-px transition-all',
              i === safeIdx ? 'border-primary text-foreground bg-background' : 'border-transparent text-muted-foreground hover:text-foreground hover:bg-muted/50')}>
            {p.label}
          </button>
        ))}
      </div>
      {pane && (
        <div className="p-5">
          <div className={cn('grid grid-cols-12', formSettings.size === 'small' ? 'gap-3' : formSettings.size === 'large' ? 'gap-6' : 'gap-5')}>
            {(pane.children || []).map((c) => <PreviewFormField key={c.id} f={c} formSettings={formSettings} theme={theme} getResponsiveCols={getResponsiveCols} />)}
          </div>
        </div>
      )}
    </div>
  )
}

function PreviewSteps({ panes, formSettings, theme, getResponsiveCols }: {
  panes: FormField[]; formSettings: any; theme: any; getResponsiveCols: (c: number) => number
}) {
  const [active, setActive] = useState(0)
  const safeIdx = Math.min(active, panes.length - 1)
  const pane = panes[safeIdx]
  return (
    <div className="rounded-xl border overflow-hidden shadow-sm">
      {/* Step indicators */}
      <div className="flex items-center border-b bg-muted/40 px-5 py-4">
        {panes.map((p, i) => (
          <React.Fragment key={p.id}>
            {i > 0 && <div className={cn('flex-1 h-0.5 mx-3 rounded-full', i <= safeIdx ? 'bg-primary' : 'bg-border')} />}
            <button onClick={() => setActive(i)} className="flex items-center gap-2 shrink-0">
              <div className={cn('h-8 w-8 rounded-full flex items-center justify-center text-xs font-bold transition-all',
                i === safeIdx ? 'bg-primary text-primary-foreground shadow-sm ring-4 ring-primary/20' :
                i < safeIdx ? 'bg-primary/20 text-primary' : 'bg-muted text-muted-foreground')}>
                {i < safeIdx ? <CheckCircle2 className="h-4 w-4" /> : i + 1}
              </div>
              <span className={cn('text-sm font-medium hidden sm:inline', i === safeIdx ? 'text-foreground' : 'text-muted-foreground')}>{p.label}</span>
            </button>
          </React.Fragment>
        ))}
      </div>
      {/* Step content */}
      {pane && (
        <div className="p-5">
          <div className={cn('grid grid-cols-12', formSettings.size === 'small' ? 'gap-3' : formSettings.size === 'large' ? 'gap-6' : 'gap-5')}>
            {(pane.children || []).map((c) => <PreviewFormField key={c.id} f={c} formSettings={formSettings} theme={theme} getResponsiveCols={getResponsiveCols} />)}
          </div>
        </div>
      )}
      {/* Navigation */}
      <div className="flex items-center justify-between px-5 py-3.5 border-t bg-muted/40">
        <Button variant="outline" size="sm" disabled={safeIdx === 0} onClick={() => setActive((s) => Math.max(0, s - 1))}>
          <ChevronLeft className="h-4 w-4 mr-1" />Previous
        </Button>
        <span className="text-xs text-muted-foreground">Step {safeIdx + 1} of {panes.length}</span>
        {safeIdx < panes.length - 1 ? (
          <Button size="sm" onClick={() => setActive((s) => s + 1)}>
            Next<ChevronRight className="h-4 w-4 ml-1" />
          </Button>
        ) : (
          <Button size="sm" onClick={() => toast.success('Form submitted!')}>Submit</Button>
        )}
      </div>
    </div>
  )
}

function PreviewForm({ fields, formSettings, theme, getResponsiveCols }: {
  fields: FormField[]; formSettings: any; theme: any; getResponsiveCols: (c: number) => number
}) {
  return (
    <form
      className={cn('grid grid-cols-12', formSettings.size === 'small' ? 'gap-3' : formSettings.size === 'large' ? 'gap-6' : 'gap-5')}
      style={{ fontSize: `${theme.fontSize}px` }}
      onSubmit={(e) => { e.preventDefault(); toast.success('Form submitted successfully!') }}
    >
      {fields.map((f) => <PreviewFormField key={f.id} f={f} formSettings={formSettings} theme={theme} getResponsiveCols={getResponsiveCols} />)}
    </form>
  )
}

const INITIAL_FIELDS: FormField[] = [
  { id: 'f1', name: 'first_name', type: 'text', label: 'First name', placeholder: 'First name', required: true, columns: 6, description: 'Make sure it matches your legal name' },
  { id: 'f2', name: 'last_name', type: 'text', label: 'Last name', placeholder: 'Last name', required: true, columns: 6 },
  { id: 'f3', name: 'birthday', type: 'date', label: 'Birthday', placeholder: 'Birthday', required: false, columns: 12, description: 'Your birthday is not visible to others.' },
  { id: 'f4', name: 'country', type: 'select', label: 'Country', placeholder: 'Country', required: true, columns: 12, options: ['India', 'United States', 'United Kingdom', 'Canada'] },
  { id: 'f5', name: 'state', type: 'select', label: 'State', placeholder: 'State', required: true, columns: 12, options: ['Maharashtra', 'Karnataka', 'Delhi', 'Tamil Nadu'] },
  { id: 'f6', name: 'phone', type: 'phone', label: 'Phone', placeholder: 'Phone', required: true, columns: 12 },
  { id: 'f7', name: 'email', type: 'email', label: 'Email', placeholder: 'Email', required: true, columns: 12, description: 'You will receive a confirmation letter to this email.' },
  { id: 'f8', name: 'password', type: 'password', label: 'Password', placeholder: 'Password', required: true, columns: 12 },
  { id: 'f9', name: 'password_confirmation', type: 'password', label: 'Password again', placeholder: 'Password again', required: true, columns: 12 },
  { id: 'f10', name: 'terms', type: 'checkbox', label: 'Terms', required: true, columns: 12, options: ["I accept the Terms & Conditions & Privacy Policy"] },
  { id: 'f11', name: 'marketing_emails', type: 'checkbox', label: 'Marketing', required: false, columns: 12, options: ["We uses cookies for the best user experience"] },
  { id: 'f12', name: 'divider_1', type: 'divider', label: 'Divider', required: false, columns: 12 },
  { id: 'f13', name: 'register', type: 'submit', label: 'Register', required: false, columns: 12 },
]

export default function FormBuilderPage() {
  const [searchParams] = useSearchParams()
  const jobIdStr = searchParams.get('jobId')
  // ── Load saved draft or use defaults ──
  const [savedDraft] = useState(() => loadFormDraft())
  const initFields = savedDraft?.fields?.length ? savedDraft.fields as FormField[] : INITIAL_FIELDS

  const [fields, setFields] = useState<FormField[]>(initFields)
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [activeId, setActiveId] = useState<string | null>(null)
  const [activePalette, setActivePalette] = useState<string | null>(null)
  const [isOverCanvas, setIsOverCanvas] = useState(false)
  const [overFieldId, setOverFieldId] = useState<string | null>(null)
  const [history, setHistory] = useState<FormField[][]>([initFields])
  const [historyIdx, setHistoryIdx] = useState(0)
  const [device, setDevice] = useState<'desktop' | 'tablet' | 'mobile'>('desktop')
  const [sidebarTab, setSidebarTab] = useState<'elements' | 'tree'>('elements')
  const [elementTab, setElementTab] = useState<'fields' | 'static' | 'structure'>('fields')
  const [searchPalette, setSearchPalette] = useState('')
  const [showPreview, setShowPreview] = useState(false)
  const [showJson, setShowJson] = useState(false)
  const [rightCollapsed, setRightCollapsed] = useState(false)
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false)
  const [lastSavedAt, setLastSavedAt] = useState<string | null>(savedDraft?.updatedAt || null)
  const [isSaving, setIsSaving] = useState(false)
  const [showCodeExport, setShowCodeExport] = useState(false)

  // ── Form-level settings ──
  const [formSettings, setFormSettings] = useState(savedDraft?.settings || {
    name: 'Create account',
    previewFull: false,
    previewWidth: 480,
    nesting: true,
    endpoint: '',
    method: 'post' as 'post' | 'get' | 'put' | 'patch' | 'delete',
    uniqueId: false,
    liveValidation: 'default' as 'default' | 'on' | 'off',
    size: 'medium' as 'default' | 'small' | 'medium' | 'large',
    forceLabels: 'default' as 'default' | 'on' | 'off',
    floatPlaceholders: 'default' as 'default' | 'on' | 'off',
    displayErrors: 'off' as 'default' | 'on' | 'off',
    displayMessages: 'default' as 'default' | 'on' | 'off',
  })
  const updateSettings = useCallback((patch: Partial<typeof formSettings>) => {
    setFormSettings((prev) => ({ ...prev, ...patch })); setHasUnsavedChanges(true)
  }, [])

  // ── Theme settings ──
  const [theme, setTheme] = useState<ThemeType>(savedDraft?.theme as ThemeType || {
    primary: '#3b82f6',
    primaryDarker: '#2563eb',
    onPrimary: '#ffffff',
    dangerText: '#ef4444',
    dangerBg: '#fee2e2',
    successText: '#10b981',
    successBg: '#d1fae5',
    gray50: '#f9fafb', gray100: '#f3f4f6', gray200: '#e5e7eb', gray300: '#d1d5db',
    gray400: '#9ca3af', gray500: '#6b7280', gray600: '#4b5563', gray700: '#374151', gray800: '#1f2937',
    borderRadius: 8,
    fontSize: 14,
    sizePreset: 'medium' as 'small' | 'medium' | 'large',
  })
  const updateTheme = useCallback((patch: Partial<typeof theme>) => {
    setTheme((prev) => ({ ...prev, ...patch })); setHasUnsavedChanges(true)
  }, [])
  const isDragging = !!(activeId || activePalette)

  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 5 } }))
  const selectedField = selectedId ? _findField(fields, selectedId) : null

  const pushHistory = useCallback((next: FormField[]) => { setHistory((h) => [...h.slice(0, historyIdx + 1), next]); setHistoryIdx((i) => i + 1) }, [historyIdx])
  const undo = () => { if (historyIdx > 0) { setHistoryIdx((i) => i - 1); setFields(history[historyIdx - 1]) } }
  const redo = () => { if (historyIdx < history.length - 1) { setHistoryIdx((i) => i + 1); setFields(history[historyIdx + 1]) } }
  const updateFields = useCallback((next: FormField[]) => { setFields(next); pushHistory(next); setHasUnsavedChanges(true) }, [pushHistory])

  // Load from API on mount
  React.useEffect(() => {
    if (jobIdStr) {
      formBuilderService.loadForm(parseInt(jobIdStr)).then((res) => {
        if (res.success && res.data) {
          try {
            const schema = JSON.parse(res.data)
            if (Array.isArray(schema)) {
              setFields(schema)
            } else {
              if (schema.fields) setFields(schema.fields)
              if (schema.settings) setFormSettings(schema.settings)
              if (schema.theme) setTheme(schema.theme)
            }
          } catch (e) {
            console.error('Error parsing schema JSON:', e)
            setFields([])
          }
        } else {
          setFields([])
        }
      }).catch((err) => {
        console.error(err)
        setFields([])
      })
    }
  }, [jobIdStr])

  // ── Save / Auto-save / Beforeunload ──
  const doSave = useCallback(() => {
    saveFormDraft({ settings: formSettings, theme, fields, updatedAt: new Date().toISOString(), createdAt: savedDraft?.createdAt || new Date().toISOString(), version: (savedDraft?.version || 0) + 1 })
    setHasUnsavedChanges(false); setLastSavedAt(new Date().toISOString())
  }, [formSettings, theme, fields, savedDraft])

  const handleSave = useCallback(async () => {
    setIsSaving(true); doSave()
    try {
      const schema = JSON.stringify({ settings: formSettings, theme, fields })
      console.log('SAVING SCHEMA:', schema)
      
      let res;
      if (jobIdStr) {
        res = await formBuilderService.saveForm(parseInt(jobIdStr), schema)
      } else {
        res = await formBuilderService.saveTemplate(0, formSettings.name || 'New Template', schema, 0)
      }
      
      if (res.success) {
        toast.success(jobIdStr ? 'Form saved to job successfully' : 'Form template saved successfully')
      } else {
        toast.error(res.message || 'Failed to save to database')
      }
    } catch (err) {
      toast.error('An error occurred while saving to database')
    } finally {
      setIsSaving(false)
    }
  }, [doSave, formSettings, theme, fields, jobIdStr])

  // Auto-save every 30s
  React.useEffect(() => {
    if (!hasUnsavedChanges) return
    const t = setTimeout(doSave, 30000)
    return () => clearTimeout(t)
  }, [hasUnsavedChanges, doSave])

  // Warn before leaving
  React.useEffect(() => {
    const h = (e: BeforeUnloadEvent) => { if (hasUnsavedChanges) { e.preventDefault(); e.returnValue = '' } }
    window.addEventListener('beforeunload', h); return () => window.removeEventListener('beforeunload', h)
  }, [hasUnsavedChanges])

  // ── Code export ──
  const getReactCode = useCallback(() => {
    const project: FormProject = { settings: formSettings, theme, fields, updatedAt: new Date().toISOString(), createdAt: savedDraft?.createdAt || new Date().toISOString(), version: savedDraft?.version || 1 }
    return generateFormReactCode(project)
  }, [formSettings, theme, fields, savedDraft])

  const IS_STRUCTURAL = (t: string) => ['container', 'group', 'list', 'object', 'tabs', 'steps', 'table-row', 'table-cell'].includes(t)

  const genName = useCallback((label: string) => {
    const base = label.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '') || 'field'
    // Ensure unique name
    const existing = fields.map((f) => f.name)
    if (!existing.includes(base)) return base
    let i = 1; while (existing.includes(`${base}_${i}`)) i++
    return `${base}_${i}`
  }, [fields])

  const uid = () => `f${Date.now()}-${Math.random().toString(36).slice(2, 5)}`

  const createField = useCallback((ft: FieldTypeDef): FormField => {
    const noP = IS_STATIC(ft.type) || IS_STRUCTURAL(ft.type) || ['file', 'image', 'multifile', 'static-image'].includes(ft.type)
    const base = {
      id: uid(), name: genName(ft.label), type: ft.type, label: ft.label, required: false,
      placeholder: noP ? '' : `${ft.label}`,
      columns: ft.defaultColumns, options: ft.defaultOptions,
    }

    // Default children/structure per structural type
    if (ft.type === 'tabs') {
      return { ...base, children: [
        { id: uid(), name: 'tab_1', type: 'tab-pane', label: 'Tab 1', required: false, columns: 12, children: [
          { id: uid(), name: 'tab1_field', type: 'text', label: 'Field in Tab 1', placeholder: 'Enter value...', required: false, columns: 12 },
        ]},
        { id: uid(), name: 'tab_2', type: 'tab-pane', label: 'Tab 2', required: false, columns: 12, children: [
          { id: uid(), name: 'tab2_field', type: 'text', label: 'Field in Tab 2', placeholder: 'Enter value...', required: false, columns: 12 },
        ]},
      ]}
    }
    if (ft.type === 'steps') {
      return { ...base, children: [
        { id: uid(), name: 'step_1', type: 'step-pane', label: 'Step 1', required: false, columns: 12, children: [
          { id: uid(), name: 'step1_field', type: 'text', label: 'Field in Step 1', placeholder: 'Enter value...', required: false, columns: 12 },
        ]},
        { id: uid(), name: 'step_2', type: 'step-pane', label: 'Step 2', required: false, columns: 12, children: [
          { id: uid(), name: 'step2_field', type: 'text', label: 'Field in Step 2', placeholder: 'Enter value...', required: false, columns: 12 },
        ]},
      ]}
    }
    if (ft.type === 'container') {
      return { ...base, children: [
        { id: uid(), name: 'col_left', type: 'text', label: 'Left Column', placeholder: 'Left...', required: false, columns: 6 },
        { id: uid(), name: 'col_right', type: 'text', label: 'Right Column', placeholder: 'Right...', required: false, columns: 6 },
      ]}
    }
    if (ft.type === 'group') {
      return { ...base, children: [
        { id: uid(), name: 'group_field_1', type: 'text', label: 'First Name', placeholder: 'First name...', required: false, columns: 6 },
        { id: uid(), name: 'group_field_2', type: 'text', label: 'Last Name', placeholder: 'Last name...', required: false, columns: 6 },
      ]}
    }
    if (ft.type === 'list') {
      return { ...base, children: [
        { id: uid(), name: 'item_field', type: 'text', label: 'Item', placeholder: 'Enter item...', required: false, columns: 12 },
      ]}
    }
    if (ft.type === 'object') {
      return { ...base, children: [
        { id: uid(), name: 'nested_key', type: 'text', label: 'Key', placeholder: 'Key...', required: false, columns: 6 },
        { id: uid(), name: 'nested_value', type: 'text', label: 'Value', placeholder: 'Value...', required: false, columns: 6 },
      ]}
    }
    if (ft.type === 'table-row') {
      const rows = 2, cols = 3
      const cells: FormField[] = []
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          cells.push({ id: uid(), name: `cell_${r}_${c}`, type: 'table-cell', label: '', placeholder: '', required: false, columns: 12, children: [] })
        }
      }
      return { ...base, tableRows: rows, tableCols: cols, children: cells }
    }

    return { ...base, children: IS_STRUCTURAL(ft.type) ? [] : undefined }
  }, [genName])

  // Insert a new field at a specific position (before targetId), or append if no target
  // Track active pane index per structural element (for tabs/steps)
  const [activePanes, setActivePanes] = useState<Record<string, number>>({})
  const getActivePane = (fieldId: string) => activePanes[fieldId] || 0
  const setActivePane = (fieldId: string, idx: number) => setActivePanes((p) => ({ ...p, [fieldId]: idx }))

  const insertField = useCallback((ft: FieldTypeDef, targetId: string | null, insideStructural: boolean) => {
    const newField = createField(ft)
    let next: FormField[]

    if (insideStructural && targetId) {
      // Recursively find the target structural element and add child
      const addInside = (items: FormField[]): FormField[] => items.map((f) => {
        if (f.id === targetId && f.children !== undefined) {
          const hasPanes = f.children.some((c) => c.type === 'tab-pane' || c.type === 'step-pane')
          if (hasPanes) {
            const paneIdx = getActivePane(f.id)
            return { ...f, children: f.children.map((pane, i) => i === paneIdx ? { ...pane, children: [...(pane.children || []), newField] } : pane) }
          }
          return { ...f, children: [...(f.children || []), newField] }
        }
        if (f.children) {
          const updated = addInside(f.children)
          if (updated !== f.children) return { ...f, children: updated }
        }
        return f
      })
      next = addInside(fields)
    } else if (targetId) {
      const idx = fields.findIndex((f) => f.id === targetId)
      next = [...fields]
      if (idx !== -1) next.splice(idx, 0, newField)
      else next.push(newField)
    } else {
      next = [...fields, newField]
    }

    updateFields(next)
    setSelectedId(newField.id)
  }, [fields, createField, updateFields])

  const removeField = useCallback((id: string) => {
    // Remove from top level or from children
    const next = fields.filter((f) => f.id !== id).map((f) => {
      if (f.children) return { ...f, children: f.children.filter((c) => c.id !== id) }
      return f
    })
    updateFields(next)
    if (selectedId === id) setSelectedId(null)
  }, [fields, selectedId, updateFields])

  const duplicateField = useCallback((id: string) => {
    const o = fields.find((f) => f.id === id)
    if (!o) return
    const c = { ...o, id: `f${Date.now()}-dup`, name: `${o.name}_copy`, children: o.children ? [...o.children] : undefined }
    const idx = fields.findIndex((f) => f.id === id)
    const next = [...fields]
    next.splice(idx + 1, 0, c)
    updateFields(next)
    setSelectedId(c.id)
  }, [fields, updateFields])

  const updateField = useCallback((id: string, patch: Partial<FormField>) => {
    const next = _updateFieldDeep(fields, id, patch)
    setFields(next); pushHistory(next)
  }, [fields, pushHistory])

  /* ── DnD Handlers ── */
  const handleDragStart = (e: DragStartEvent) => {
    if (e.active.data.current?.origin === 'palette') {
      setActivePalette(e.active.data.current.fieldType.label)
      setActiveId(null)
    } else {
      setActiveId(e.active.id as string)
      setActivePalette(null)
    }
  }

  const handleDragOver = (e: DragOverEvent) => {
    const oid = e.over?.id as string | undefined
    const isOnCanvas = oid === 'form-canvas' || fields.some((f) => f.id === oid)
    setIsOverCanvas(isOnCanvas)
    setOverFieldId(isOnCanvas && oid !== 'form-canvas' ? (oid ?? null) : null)
  }

  const handleDragEnd = (e: DragEndEvent) => {
    const { active, over } = e
    const currentOverId = overFieldId // capture before clearing
    setActiveId(null); setActivePalette(null); setIsOverCanvas(false); setOverFieldId(null)
    if (!over) return

    const isPalette = active.data.current?.origin === 'palette'

    if (isPalette) {
      const ft = active.data.current?.fieldType as FieldTypeDef
      if (!ft) return

      const isOnCanvas = over.id === 'form-canvas' || fields.some((f) => f.id === over.id)
      if (!isOnCanvas) return

      // Check if dropping onto a structural element (drop inside as child)
      const targetField = fields.find((f) => f.id === over.id)
      if (targetField && IS_STRUCTURAL(targetField.type) && !IS_STRUCTURAL(ft.type)) {
        insertField(ft, over.id as string, true)
      } else {
        // Insert at the position of the over field
        insertField(ft, currentOverId, false)
      }
      return
    }

    // Canvas reorder
    if (active.id !== over.id) {
      const oi = fields.findIndex((f) => f.id === active.id)
      const ni = fields.findIndex((f) => f.id === over.id)
      if (oi !== -1 && ni !== -1) {
        updateFields(arrayMove(fields, oi, ni))
      }
    }
  }

  const activeField = activeId ? fields.find((f) => f.id === activeId) : undefined
  const canvasWidth = device === 'mobile' ? 'max-w-[375px]' : device === 'tablet' ? 'max-w-[768px]' : formSettings.previewFull ? 'w-full' : `max-w-[${formSettings.previewWidth}px]`

  // Responsive column span: mobile = all 12, tablet = min 6, desktop = as configured
  const getResponsiveCols = useCallback((cols: number) => {
    if (device === 'mobile') return 12
    if (device === 'tablet') return Math.max(cols, 6)
    return cols
  }, [device])

  const currentList = elementTab === 'fields' ? FIELD_ELEMENTS : elementTab === 'static' ? STATIC_ELEMENTS : STRUCTURE_ELEMENTS
  const filteredList = searchPalette ? currentList.filter((f) => f.label.toLowerCase().includes(searchPalette.toLowerCase())) : currentList

  return (
    <TooltipProvider delayDuration={0}>
    <div className="flex h-screen flex-col bg-background">
      <DndContext sensors={sensors} collisionDetection={closestCenter} onDragStart={handleDragStart} onDragOver={handleDragOver} onDragEnd={handleDragEnd}>
        <div className="flex flex-1 overflow-hidden">

          {/* ═══ LEFT SIDEBAR ═══ */}
          <div className="w-[240px] shrink-0 border-r flex flex-col">
            {/* Elements / Tree top tabs */}
            <div className="flex border-b">
              <button onClick={() => setSidebarTab('elements')} className={cn('flex-1 py-2.5 text-sm font-medium text-center transition-colors', sidebarTab === 'elements' ? 'text-foreground border-b-2 border-primary' : 'text-muted-foreground hover:text-foreground')}>Elements</button>
              <button onClick={() => setSidebarTab('tree')} className={cn('flex-1 py-2.5 text-sm font-medium text-center transition-colors', sidebarTab === 'tree' ? 'text-foreground border-b-2 border-primary' : 'text-muted-foreground hover:text-foreground')}>Tree</button>
            </div>

            {sidebarTab === 'elements' ? (
              <>
                {/* Search */}
                <div className="p-2"><Input value={searchPalette} onChange={(e) => setSearchPalette(e.target.value)} placeholder="Search elements" className="h-8 text-xs" /></div>
                {/* Fields / Static / Structure sub-tabs */}
                <div className="flex gap-1 px-2 pb-2">
                  {(['fields', 'static', 'structure'] as const).map((t) => (
                    <button key={t} onClick={() => setElementTab(t)}
                      className={cn('flex-1 rounded-md py-1.5 text-xs font-medium transition-colors', elementTab === t ? 'bg-muted text-foreground' : 'text-muted-foreground hover:text-foreground')}>
                      {t.charAt(0).toUpperCase() + t.slice(1)}
                    </button>
                  ))}
                </div>
                {/* Element list */}
                <ScrollArea className="flex-1">
                  <div className="px-1">
                    {filteredList.map((ft) => <PaletteItem key={`${ft.type}-${ft.label}`} ft={ft} />)}
                    {filteredList.length === 0 && <p className="text-xs text-muted-foreground text-center py-4">No elements found</p>}
                  </div>
                </ScrollArea>
              </>
            ) : (
              /* Tree View */
              <>
                <div className="p-2 flex gap-2">
                  <Input placeholder="Search tree" className="h-8 text-xs flex-1" />
                  <Button variant="outline" size="icon-sm"><MinusIcon className="h-3.5 w-3.5" /></Button>
                </div>
                <ScrollArea className="flex-1">
                  <div className="px-3 py-2">
                    {/* Form root */}
                    <div className="flex items-center gap-2 py-1.5 mb-1">
                      <Square className="h-4 w-4 text-muted-foreground" />
                      <span className="text-sm font-semibold">{formSettings.name}</span>
                    </div>
                    {/* Field tree */}
                    {fields.map((f) => (
                      <TreeItem key={f.id} field={f} depth={1} isSelected={selectedId === f.id} onSelect={() => setSelectedId(f.id)} />
                    ))}
                  </div>
                </ScrollArea>
              </>
            )}
          </div>

          {/* ═══ ICON TOOLBAR (vertical) ═══ */}
          <div className="w-11 shrink-0 border-r flex flex-col items-center py-2 gap-0.5 bg-card">
            {([
              { id: 'edit', icon: Pencil, tip: 'Edit', active: !showPreview && !showJson },
              { id: 'preview', icon: Eye, tip: 'Preview', active: showPreview },
              { id: 'code', icon: Code2, tip: 'Code', active: showJson },
            ] as const).map(({ id, icon: Icon, tip, active }) => (
              <Tooltip key={id}>
                <TooltipTrigger asChild>
                  <button onClick={() => { setShowPreview(id === 'preview' ? !showPreview : false); setShowJson(id === 'code' ? !showJson : false) }}
                    className={cn('flex h-9 w-9 items-center justify-center rounded-md transition-colors', active ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:bg-muted hover:text-foreground')}>
                    <Icon className="h-[18px] w-[18px]" />
                  </button>
                </TooltipTrigger>
                <TooltipContent side="right">{tip}</TooltipContent>
              </Tooltip>
            ))}

            <Separator className="my-1 w-5" />

            {([
              { id: 'desktop', icon: Monitor, tip: 'Desktop' },
              { id: 'tablet', icon: Tablet, tip: 'Tablet' },
              { id: 'mobile', icon: Smartphone, tip: 'Mobile' },
            ] as const).map(({ id, icon: Icon, tip }) => (
              <Tooltip key={id}>
                <TooltipTrigger asChild>
                  <button onClick={() => setDevice(id)}
                    className={cn('flex h-9 w-9 items-center justify-center rounded-md transition-colors', device === id ? 'bg-muted text-foreground ring-1 ring-border' : 'text-muted-foreground hover:bg-muted hover:text-foreground')}>
                    <Icon className="h-[18px] w-[18px]" />
                  </button>
                </TooltipTrigger>
                <TooltipContent side="right">{tip}</TooltipContent>
              </Tooltip>
            ))}

            <Separator className="my-1 w-5" />

            <Tooltip>
              <TooltipTrigger asChild>
                <button onClick={() => { setSelectedId(null); setShowPreview(false); setShowJson(false) }}
                  className="flex h-9 w-9 items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground transition-colors">
                  <Settings2 className="h-[18px] w-[18px]" />
                </button>
              </TooltipTrigger>
              <TooltipContent side="right">Form Settings</TooltipContent>
            </Tooltip>

            <Tooltip>
              <TooltipTrigger asChild>
                <button onClick={undo} disabled={historyIdx <= 0}
                  className={cn('flex h-9 w-9 items-center justify-center rounded-md transition-colors', historyIdx <= 0 ? 'text-muted-foreground/25 cursor-not-allowed' : 'text-muted-foreground hover:bg-muted hover:text-foreground')}>
                  <Undo2 className="h-[18px] w-[18px]" />
                </button>
              </TooltipTrigger>
              <TooltipContent side="right">Undo</TooltipContent>
            </Tooltip>

            <Tooltip>
              <TooltipTrigger asChild>
                <button onClick={redo} disabled={historyIdx >= history.length - 1}
                  className={cn('flex h-9 w-9 items-center justify-center rounded-md transition-colors', historyIdx >= history.length - 1 ? 'text-muted-foreground/25 cursor-not-allowed' : 'text-muted-foreground hover:bg-muted hover:text-foreground')}>
                  <Redo2 className="h-[18px] w-[18px]" />
                </button>
              </TooltipTrigger>
              <TooltipContent side="right">Redo</TooltipContent>
            </Tooltip>

            <Tooltip>
              <TooltipTrigger asChild>
                <button onClick={() => toast.info('AI Assist coming soon')}
                  className="flex h-9 w-9 items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground transition-colors relative">
                  <Wand2 className="h-[18px] w-[18px]" />
                </button>
              </TooltipTrigger>
              <TooltipContent side="right">AI Assist</TooltipContent>
            </Tooltip>

            <Badge variant="default" className="text-[8px] px-1 py-0 leading-tight mt-0.5">NEW</Badge>

            <div className="flex-1" />

            <Separator className="my-1 w-5" />

            <Tooltip>
              <TooltipTrigger asChild>
                <Link to="/recruitment/dashboard"
                  className="flex h-9 w-9 items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground transition-colors">
                  <ArrowLeft className="h-[18px] w-[18px]" />
                </Link>
              </TooltipTrigger>
              <TooltipContent side="right">Back</TooltipContent>
            </Tooltip>

            <Tooltip>
              <TooltipTrigger asChild>
                <button onClick={() => { if (fields.length && confirm('Clear all fields?')) { setFields([]); setSelectedId(null); toast.success('Form cleared') } }}
                  className="flex h-9 w-9 items-center justify-center rounded-md text-muted-foreground hover:bg-destructive/10 hover:text-destructive transition-colors">
                  <Trash2 className="h-[18px] w-[18px]" />
                </button>
              </TooltipTrigger>
              <TooltipContent side="right">Clear Form</TooltipContent>
            </Tooltip>
          </div>

          {/* ═══ CENTER CANVAS ═══ */}
          <ScrollArea className="flex-1 bg-muted/20" onClick={() => setSelectedId(null)}>
          <div className="p-6">
            <div className={cn('mx-auto transition-all', canvasWidth)}>

              {/* JSON Code View */}
              {showJson ? (
                <Card><CardContent className="p-4">
                  <div className="flex items-center justify-between mb-3">
                    <p className="text-sm font-semibold">Form Schema (JSON)</p>
                    <Button variant="outline" size="sm" onClick={() => { navigator.clipboard.writeText(JSON.stringify({ settings: formSettings, theme, fields }, null, 2)); toast.success('Copied') }}>
                      <Copy className="mr-2 h-3.5 w-3.5" />Copy Full Schema
                    </Button>
                  </div>
                  <pre className="text-xs font-mono bg-muted/50 rounded-md p-4 overflow-auto max-h-[calc(100vh-200px)] whitespace-pre-wrap">{JSON.stringify({ settings: formSettings, theme, fields }, null, 2)}</pre>
                </CardContent></Card>

              /* Preview Mode */
              ) : showPreview ? (
                <Card style={{
                  '--fb-primary': theme.primary,
                  '--fb-primary-dark': theme.primaryDarker,
                  '--fb-radius': `${theme.borderRadius}px`,
                  '--fb-font-size': `${theme.fontSize}px`,
                  '--fb-danger': theme.dangerText,
                  '--fb-success': theme.successText,
                } as React.CSSProperties}>
                <CardContent className={cn('p-8', formSettings.size === 'small' && 'text-xs', formSettings.size === 'large' && 'text-base')}>
                  <h2 className="text-xl font-bold mb-6">{formSettings.name}</h2>
                  <PreviewForm fields={fields} formSettings={formSettings} theme={theme} getResponsiveCols={getResponsiveCols} />
                </CardContent></Card>

              /* Edit Mode (default) */
              ) : (
                <Card><CardContent className="p-6">
                  <CanvasDropZone isOver={isOverCanvas && !!activePalette}>
                    <SortableContext items={fields.map((f) => f.id)} strategy={verticalListSortingStrategy}>
                      <div className="grid grid-cols-12 gap-3 pl-6" data-canvas-grid>
                        {fields.map((f) => (
                          <CanvasField key={f.id} field={f}
                            isSelected={selectedId === f.id}
                            selectedId={selectedId}
                            onSelect={() => setSelectedId(f.id)}
                            onSelectChild={(id) => setSelectedId(id)}
                            onRemove={() => removeField(f.id)}
                            onDuplicate={() => duplicateField(f.id)}
                            onResize={(cols) => updateField(f.id, { columns: cols })}
                            onFieldUpdate={(patch) => updateField(f.id, patch)}
                            showDropIndicator={isDragging && overFieldId === f.id}
                            responsiveCols={getResponsiveCols(f.columns)}
                            activePane={getActivePane(f.id)}
                            onSetActivePane={(idx) => setActivePane(f.id, idx)} />
                        ))}
                        {isDragging && isOverCanvas && !overFieldId && fields.length > 0 && (
                          <div className="col-span-12 flex items-center gap-2 z-30">
                            <div className="h-3 w-3 rounded-full bg-primary shrink-0 flex items-center justify-center"><CheckCircle2 className="h-2 w-2 text-primary-foreground" /></div>
                            <div className="flex-1 h-0.5 bg-primary rounded" />
                            <span className="text-[10px] font-medium text-primary-foreground bg-primary px-2 py-0.5 rounded">Drop element here</span>
                          </div>
                        )}
                      </div>
                    </SortableContext>
                    {fields.length === 0 && (
                      <div className="flex flex-col items-center justify-center py-20 text-center"><Layers className="h-12 w-12 text-muted-foreground/20 mb-3" /><p className="text-sm font-medium text-muted-foreground">Drag elements here</p><p className="text-xs text-muted-foreground mt-1">Pick from the sidebar</p></div>
                    )}
                  </CanvasDropZone>
                </CardContent></Card>
              )}
            </div>
          </div>
          </ScrollArea>

          {/* ═══ RIGHT: icon strip + config panel ═══ */}
          <div className={cn('shrink-0 flex', rightCollapsed ? 'w-11' : '')}>
            {/* Icon strip (left edge of right panel) */}
            <div className="w-11 shrink-0 border-l flex flex-col items-center py-2 gap-0.5 bg-card">
              <Tooltip><TooltipTrigger asChild>
                <button onClick={undo} disabled={historyIdx <= 0}
                  className={cn('flex h-9 w-9 items-center justify-center rounded-md transition-colors', historyIdx <= 0 ? 'text-muted-foreground/25 cursor-not-allowed' : 'text-muted-foreground hover:bg-muted hover:text-foreground')}>
                  <Undo2 className="h-[18px] w-[18px]" />
                </button>
              </TooltipTrigger><TooltipContent side="left">Undo</TooltipContent></Tooltip>

              <Tooltip><TooltipTrigger asChild>
                <button onClick={redo} disabled={historyIdx >= history.length - 1}
                  className={cn('flex h-9 w-9 items-center justify-center rounded-md transition-colors', historyIdx >= history.length - 1 ? 'text-muted-foreground/25 cursor-not-allowed' : 'text-muted-foreground hover:bg-muted hover:text-foreground')}>
                  <Redo2 className="h-[18px] w-[18px]" />
                </button>
              </TooltipTrigger><TooltipContent side="left">Redo</TooltipContent></Tooltip>

              <Tooltip><TooltipTrigger asChild>
                <button onClick={() => toast.info('Form history')}
                  className="flex h-9 w-9 items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground transition-colors">
                  <LayoutList className="h-[18px] w-[18px]" />
                </button>
              </TooltipTrigger><TooltipContent side="left">History</TooltipContent></Tooltip>

              <div className="flex-1" />

              <Tooltip><TooltipTrigger asChild>
                <button onClick={() => setRightCollapsed(!rightCollapsed)}
                  className="flex h-9 w-9 items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground transition-colors">
                  {rightCollapsed ? <ChevronLeft className="h-[18px] w-[18px]" /> : <ChevronRight className="h-[18px] w-[18px]" />}
                </button>
              </TooltipTrigger><TooltipContent side="left">{rightCollapsed ? 'Expand' : 'Collapse'}</TooltipContent></Tooltip>

              <Tooltip><TooltipTrigger asChild>
                <button onClick={handleSave} disabled={isSaving}
                  className={cn('flex h-9 w-9 items-center justify-center rounded-md transition-colors', hasUnsavedChanges ? 'text-primary bg-primary/10 hover:bg-primary/20 ring-1 ring-primary/30' : 'text-muted-foreground hover:bg-muted hover:text-foreground')}>
                  {isSaving ? <span className="h-[18px] w-[18px] border-2 border-primary/30 border-t-primary rounded-full animate-spin" /> : <Download className="h-[18px] w-[18px]" />}
                </button>
              </TooltipTrigger><TooltipContent side="left">{hasUnsavedChanges ? 'Save (unsaved changes)' : lastSavedAt ? 'Saved' : 'Save'}</TooltipContent></Tooltip>
            </div>

            {/* Config panel (to the right of icon strip) */}
            {!rightCollapsed && (
              <div className="w-[280px] shrink-0 border-l flex flex-col overflow-hidden">
                <RightPanel field={selectedField} fields={fields} onUpdate={updateField} onDeselect={() => setSelectedId(null)} settings={formSettings} onSettingsChange={updateSettings} theme={theme} onThemeChange={updateTheme} onShowCodeExport={() => setShowCodeExport(true)} />
              </div>
            )}
          </div>
        </div>

        <DragOverlay>
          {activeField ? (
            <div className="rounded-lg border bg-background p-3 shadow-lg opacity-95 w-[220px]"><Label className="text-sm">{activeField.label}</Label><div className="mt-1"><Input placeholder={activeField.placeholder} className="pointer-events-none h-8" tabIndex={-1} /></div></div>
          ) : activePalette ? (
            <div className="rounded-lg border bg-background px-4 py-2 shadow-lg opacity-95 text-sm font-medium flex items-center gap-2"><Plus className="h-4 w-4 text-primary" />{activePalette}</div>
          ) : null}
        </DragOverlay>
      </DndContext>

      {/* ═══ REACT CODE EXPORT DIALOG ═══ */}
      {showCodeExport && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 backdrop-blur-sm" onClick={() => setShowCodeExport(false)}>
          <div className="bg-background rounded-2xl shadow-2xl border w-full max-w-3xl mx-4 max-h-[85vh] flex flex-col" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between px-6 py-4 border-b shrink-0">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-xl bg-blue-500/10 flex items-center justify-center"><Code2 className="h-5 w-5 text-blue-600" /></div>
                <div><h3 className="text-base font-semibold">React + TypeScript Export</h3><p className="text-xs text-muted-foreground">Complete form component with Tailwind CSS</p></div>
              </div>
              <div className="flex items-center gap-2">
                <Button variant="outline" size="sm" className="text-xs gap-1.5" onClick={() => { navigator.clipboard.writeText(getReactCode()); toast.success('Code copied') }}>
                  <Copy className="h-3 w-3" />Copy
                </Button>
                <Button variant="outline" size="sm" className="text-xs gap-1.5" onClick={() => {
                  const code = getReactCode()
                  const blob = new Blob([code], { type: 'text/typescript' })
                  const url = URL.createObjectURL(blob); const a = document.createElement('a'); a.href = url; a.download = `${formSettings.name.replace(/[^a-zA-Z0-9]/g, '')}.tsx`; a.click(); URL.revokeObjectURL(url)
                  toast.success('Downloaded .tsx file')
                }}>
                  <Download className="h-3 w-3" />Download .tsx
                </Button>
                <button onClick={() => setShowCodeExport(false)} className="h-8 w-8 rounded-lg flex items-center justify-center hover:bg-muted"><X className="h-4 w-4" /></button>
              </div>
            </div>
            <div className="flex-1 overflow-auto p-6 min-h-0">
              <pre className="text-[12px] font-mono bg-[#1e1e2e] text-[#cdd6f4] rounded-lg p-5 overflow-auto whitespace-pre-wrap leading-relaxed">{getReactCode()}</pre>
            </div>
          </div>
        </div>
      )}
    </div>
    </TooltipProvider>
  )
}
