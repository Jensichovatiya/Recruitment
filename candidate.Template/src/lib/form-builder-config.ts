/**
 * Form Builder — shared configuration module.
 * Persists form data in localStorage. Generates React+TS code.
 */

export interface FormField {
  id: string; name: string; type: string; label: string; placeholder?: string; required: boolean
  description?: string; defaultValue?: string; options?: string[]; columns: number
  validation?: { min?: string; max?: string; pattern?: string }
  disabled?: boolean; readonly?: boolean; hidden?: boolean; children?: FormField[]
  prefix?: string; suffix?: string; beforeText?: string; afterText?: string; tooltip?: string
  fieldSize?: string; forceLabel?: string; floatPlaceholder?: string; displayError?: string; displayMessage?: string
  submitData?: boolean; htmlId?: string; cssClass?: string; autocomplete?: boolean
}

export interface FormProject {
  settings: {
    name: string; previewFull: boolean; previewWidth: number; nesting: boolean
    endpoint: string; method: string; uniqueId: boolean; liveValidation: string
    size: string; forceLabels: string; floatPlaceholders: string; displayErrors: string; displayMessages: string
  }
  theme: Record<string, any>
  fields: FormField[]
  updatedAt: string
  createdAt: string
  version: number
}

const DRAFT_KEY = 'tracket-form-builder-draft'

export function saveFormDraft(project: Partial<FormProject> & { settings: any; theme: any; fields: FormField[] }): void {
  try {
    const existing = loadFormDraft()
    const data: FormProject = {
      ...project,
      updatedAt: new Date().toISOString(),
      createdAt: existing?.createdAt || new Date().toISOString(),
      version: (existing?.version || 0) + 1,
    }
    localStorage.setItem(DRAFT_KEY, JSON.stringify(data))
  } catch {}
}

export function loadFormDraft(): FormProject | null {
  try {
    const stored = localStorage.getItem(DRAFT_KEY)
    if (stored) return JSON.parse(stored)
  } catch {}
  return null
}

export function clearFormDraft(): void {
  localStorage.removeItem(DRAFT_KEY)
}

/* ── React + TypeScript Code Generator ── */

function fieldToJsx(f: FormField, indent: string = '      '): string {
  const t = f.type
  const req = f.required ? ' required' : ''
  const ph = f.placeholder ? ` placeholder="${f.placeholder}"` : ''
  const name = f.name

  // Static / decorative
  if (t === 'divider') return `${indent}<hr className="border-gray-200 my-4" />`
  if (t === 'spacer') return `${indent}<div className="h-6" />`
  if (t === 'h1') return `${indent}<h1 className="text-2xl font-bold">${f.placeholder || f.label}</h1>`
  if (t === 'h2') return `${indent}<h2 className="text-xl font-bold">${f.placeholder || f.label}</h2>`
  if (t === 'h3') return `${indent}<h3 className="text-lg font-bold">${f.placeholder || f.label}</h3>`
  if (t === 'h4') return `${indent}<h4 className="text-base font-semibold">${f.placeholder || f.label}</h4>`
  if (t === 'paragraph') return `${indent}<p className="text-sm text-gray-600">${f.placeholder || f.label}</p>`
  if (t === 'quote') return `${indent}<blockquote className="border-l-4 border-blue-500 pl-3 italic text-gray-600">${f.placeholder || ''}</blockquote>`
  if (t === 'html') return `${indent}<div dangerouslySetInnerHTML={{ __html: '${(f.defaultValue || '').replace(/'/g, "\\'")}' }} />`
  if (t === 'static-image') return `${indent}<img src="" alt="${f.label}" className="rounded-md w-full" />`
  if (t === 'link') return `${indent}<a href="#" className="text-blue-600 hover:underline">${f.placeholder || f.label}</a>`

  // Buttons
  if (t === 'submit') return `${indent}<button type="submit" className="w-full bg-blue-600 text-white rounded-lg px-4 py-2.5 font-medium hover:bg-blue-700 transition-colors">${f.label}</button>`
  if (t === 'reset') return `${indent}<button type="reset" className="w-full border border-gray-300 rounded-lg px-4 py-2.5 font-medium hover:bg-gray-50 transition-colors">${f.label}</button>`
  if (t === 'primary-btn') return `${indent}<button type="button" className="w-full bg-blue-600 text-white rounded-lg px-4 py-2.5 font-medium">${f.label}</button>`
  if (t === 'secondary-btn') return `${indent}<button type="button" className="w-full bg-gray-200 text-gray-800 rounded-lg px-4 py-2.5 font-medium">${f.label}</button>`
  if (t === 'danger-btn') return `${indent}<button type="button" className="w-full bg-red-600 text-white rounded-lg px-4 py-2.5 font-medium">${f.label}</button>`

  // Form fields — wrap in label container
  const labelHtml = `${indent}<div className="space-y-1.5">\n${indent}  <label htmlFor="${name}" className="text-sm font-medium${f.required ? " after:content-['*'] after:text-red-500 after:ml-0.5" : ''}">${f.label}</label>`
  const descHtml = f.description ? `\n${indent}  <p className="text-xs text-gray-500">${f.description}</p>` : ''
  const close = `\n${indent}</div>`

  if (['text', 'email', 'password', 'url', 'number'].includes(t)) {
    return `${labelHtml}\n${indent}  <input type="${t}" id="${name}" name="${name}"${ph}${req} className="w-full h-10 rounded-lg border border-gray-300 px-3 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none" />${descHtml}${close}`
  }
  if (t === 'phone') {
    return `${labelHtml}\n${indent}  <input type="tel" id="${name}" name="${name}"${ph}${req} className="w-full h-10 rounded-lg border border-gray-300 px-3 text-sm focus:ring-2 focus:ring-blue-500 outline-none" />${descHtml}${close}`
  }
  if (t === 'textarea' || t === 'editor') {
    return `${labelHtml}\n${indent}  <textarea id="${name}" name="${name}"${ph}${req} rows={${t === 'editor' ? 6 : 3}} className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm resize-none focus:ring-2 focus:ring-blue-500 outline-none" />${descHtml}${close}`
  }
  if (t === 'select' || t === 'multiselect') {
    const opts = (f.options || []).map((o) => `\n${indent}    <option value="${o}">${o}</option>`).join('')
    const multi = t === 'multiselect' ? ' multiple' : ''
    return `${labelHtml}\n${indent}  <select id="${name}" name="${name}"${req}${multi} className="w-full h-10 rounded-lg border border-gray-300 px-3 text-sm focus:ring-2 focus:ring-blue-500 outline-none">\n${indent}    <option value="">${f.placeholder || 'Select...'}</option>${opts}\n${indent}  </select>${descHtml}${close}`
  }
  if (t === 'radio') {
    const opts = (f.options || []).map((o) => `\n${indent}  <label className="flex items-center gap-2 text-sm cursor-pointer">\n${indent}    <input type="radio" name="${name}" value="${o}"${req} className="h-4 w-4 text-blue-600" />\n${indent}    ${o}\n${indent}  </label>`).join('')
    return `${labelHtml}${opts}${descHtml}${close}`
  }
  if (t === 'checkbox') {
    const opts = (f.options || []).map((o) => `\n${indent}  <label className="flex items-center gap-2 text-sm cursor-pointer">\n${indent}    <input type="checkbox" name="${name}" value="${o}" className="h-4 w-4 rounded text-blue-600" />\n${indent}    ${o}\n${indent}  </label>`).join('')
    return `${labelHtml}${opts}${descHtml}${close}`
  }
  if (t === 'toggle') {
    return `${labelHtml}\n${indent}  <label className="flex items-center gap-3 cursor-pointer">\n${indent}    <input type="checkbox" name="${name}" className="sr-only peer" />\n${indent}    <div className="w-9 h-5 bg-gray-300 rounded-full peer-checked:bg-blue-600 relative after:content-[''] after:absolute after:top-0.5 after:left-0.5 after:w-4 after:h-4 after:bg-white after:rounded-full after:transition-all peer-checked:after:translate-x-4" />\n${indent}    <span className="text-sm">${f.placeholder || f.label}</span>\n${indent}  </label>${descHtml}${close}`
  }
  if (t === 'date') return `${labelHtml}\n${indent}  <input type="date" id="${name}" name="${name}"${req} className="w-full h-10 rounded-lg border border-gray-300 px-3 text-sm focus:ring-2 focus:ring-blue-500 outline-none" />${descHtml}${close}`
  if (t === 'datetime') return `${labelHtml}\n${indent}  <input type="datetime-local" id="${name}" name="${name}"${req} className="w-full h-10 rounded-lg border border-gray-300 px-3 text-sm focus:ring-2 focus:ring-blue-500 outline-none" />${descHtml}${close}`
  if (t === 'time') return `${labelHtml}\n${indent}  <input type="time" id="${name}" name="${name}"${req} className="w-full h-10 rounded-lg border border-gray-300 px-3 text-sm focus:ring-2 focus:ring-blue-500 outline-none" />${descHtml}${close}`
  if (t === 'file' || t === 'image' || t === 'multifile') {
    const multi = t === 'multifile' ? ' multiple' : ''
    const accept = t === 'image' ? ' accept="image/*"' : ''
    return `${labelHtml}\n${indent}  <input type="file" id="${name}" name="${name}"${req}${multi}${accept} className="w-full text-sm file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:bg-blue-50 file:text-blue-700 file:font-medium hover:file:bg-blue-100" />${descHtml}${close}`
  }
  if (t === 'color') return `${labelHtml}\n${indent}  <input type="color" id="${name}" name="${name}" defaultValue="#3b82f6" className="h-10 w-20 p-1 rounded-lg cursor-pointer" />${descHtml}${close}`
  if (t === 'slider') return `${labelHtml}\n${indent}  <input type="range" id="${name}" name="${name}" min="${f.validation?.min || 0}" max="${f.validation?.max || 100}" className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-blue-600" />${descHtml}${close}`
  if (t === 'rating') return `${labelHtml}\n${indent}  {/* Rating component — use a star rating library */}\n${indent}  <div className="flex gap-1">{[1,2,3,4,5].map(n => <button key={n} type="button" className="text-xl text-gray-300 hover:text-yellow-400">★</button>)}</div>${descHtml}${close}`
  if (t === 'tags') return `${labelHtml}\n${indent}  {/* Tags input — use a tag input library */}\n${indent}  <input type="text" id="${name}" name="${name}"${ph} className="w-full h-10 rounded-lg border border-gray-300 px-3 text-sm" />${descHtml}${close}`
  if (t === 'signature') return `${labelHtml}\n${indent}  {/* Signature pad — use react-signature-canvas */}\n${indent}  <div className="h-24 rounded-lg border-2 border-dashed border-gray-300 flex items-center justify-center text-sm text-gray-400">Sign here</div>${descHtml}${close}`
  if (t === 'hidden') return `${indent}<input type="hidden" name="${name}" value="${f.defaultValue || ''}" />`
  if (t === 'key-value') return `${labelHtml}\n${indent}  <div className="flex gap-2">\n${indent}    <input type="text" placeholder="Key" className="flex-1 h-10 rounded-lg border border-gray-300 px-3 text-sm" />\n${indent}    <input type="text" placeholder="Value" className="flex-1 h-10 rounded-lg border border-gray-300 px-3 text-sm" />\n${indent}  </div>${descHtml}${close}`

  // Fallback
  return `${indent}<input type="text" id="${name}" name="${name}"${ph}${req} className="w-full h-10 rounded-lg border border-gray-300 px-3 text-sm" />`
}

export function generateFormReactCode(project: FormProject): string {
  const { settings, fields } = project
  const formName = settings.name.replace(/[^a-zA-Z0-9]/g, '') || 'MyForm'

  let code = `import React, { FormEvent } from 'react'\n\n`
  code += `export default function ${formName}() {\n`
  code += `  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {\n`
  code += `    e.preventDefault()\n`
  code += `    const data = new FormData(e.currentTarget)\n`
  code += `    const values = Object.fromEntries(data.entries())\n`
  code += `    console.log('Form submitted:', values)\n`

  if (settings.endpoint) {
    code += `    fetch('${settings.endpoint}', {\n`
    code += `      method: '${settings.method.toUpperCase()}',\n`
    code += `      headers: { 'Content-Type': 'application/json' },\n`
    code += `      body: JSON.stringify(values),\n`
    code += `    })\n`
  }

  code += `  }\n\n`
  code += `  return (\n`
  code += `    <form onSubmit={handleSubmit} className="max-w-2xl mx-auto p-8 space-y-0">\n`
  code += `      <h2 className="text-xl font-bold mb-6">${settings.name}</h2>\n`
  code += `      <div className="grid grid-cols-12 gap-5">\n`

  for (const f of fields) {
    if (f.hidden) continue
    const colClass = f.columns === 12 ? 'col-span-12' : f.columns === 6 ? 'col-span-12 sm:col-span-6' : f.columns === 4 ? 'col-span-12 sm:col-span-4' : `col-span-12 sm:col-span-${f.columns}`
    code += `        <div className="${colClass}">\n`
    code += fieldToJsx(f, '          ') + '\n'
    code += `        </div>\n`
  }

  code += `      </div>\n`
  code += `    </form>\n`
  code += `  )\n`
  code += `}\n`

  return code
}

