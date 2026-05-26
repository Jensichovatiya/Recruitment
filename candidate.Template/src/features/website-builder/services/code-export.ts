/**
 * Generates clean React + TypeScript source from a `WebsiteProject`.
 * Used by the "Generate React + TypeScript" button in the Export panel.
 *
 * The output is intentionally framework-light: plain JSX with inline
 * styles, no external dependencies. Drop into any React app and it works.
 */
import type { WebElement, WebsiteProject } from '../types'

function elToJsx(el: WebElement, level = 1): string {
  const pad = '  '.repeat(level)
  const t = el.type
  const styles: string[] = []

  if (el.backgroundColor) styles.push(`backgroundColor: '${el.backgroundColor}'`)
  if (el.backgroundGradient) styles.push(`backgroundImage: '${el.backgroundGradient}'`)
  if (el.textColor) styles.push(`color: '${el.textColor}'`)
  if (el.padding) styles.push(`padding: '${el.padding}'`)
  if (el.margin) styles.push(`margin: '${el.margin}'`)
  if (el.borderRadius) styles.push(`borderRadius: '${el.borderRadius}'`)
  if (el.fontSize) styles.push(`fontSize: '${el.fontSize}'`)
  if (el.fontWeight) styles.push(`fontWeight: '${el.fontWeight}'`)
  if (el.textAlign) styles.push(`textAlign: '${el.textAlign}'`)
  if (el.letterSpacing) styles.push(`letterSpacing: '${el.letterSpacing}'`)
  if (el.lineHeight) styles.push(`lineHeight: '${el.lineHeight}'`)
  if (el.maxWidth) styles.push(`maxWidth: '${el.maxWidth}'`)
  if (el.gap) styles.push(`gap: '${el.gap}'`)
  if (el.boxShadow) styles.push(`boxShadow: '${el.boxShadow}'`)
  if (el.opacity && el.opacity !== 1) styles.push(`opacity: ${el.opacity}`)
  if (el.borderWidth) styles.push(`border: '${el.borderWidth} ${el.borderStyle || 'solid'} ${el.borderColor || '#e5e7eb'}'`)

  const styleStr = styles.length ? ` style={{ ${styles.join(', ')} }}` : ''
  const childrenJsx = el.children?.map((c) => elToJsx(c, level + 1)).join('\n') || ''

  if (t === 'heading') {
    const tag = el.tag || 'h2'
    return `${pad}<${tag}${styleStr}>${el.content || ''}</${tag}>`
  }
  if (t === 'paragraph') return `${pad}<p${styleStr}>${el.content || ''}</p>`
  if (t === 'image') return el.src ? `${pad}<img src="${el.src}" alt="${el.alt || ''}"${styleStr} className="w-full" />` : `${pad}{/* Image placeholder */}`
  if (t === 'button') {
    const cls = el.buttonVariant === 'primary' ? 'bg-blue-600 text-white' : el.buttonVariant === 'secondary' ? 'bg-gray-200 text-gray-800' : el.buttonVariant === 'outline' ? 'border-2 border-gray-300' : 'bg-transparent'
    const size = el.buttonSize === 'lg' ? 'px-8 py-3 text-base' : el.buttonSize === 'sm' ? 'px-4 py-2 text-sm' : 'px-6 py-2.5 text-sm'
    return `${pad}<a href="${el.href || '#'}" className="${cls} ${size} rounded-lg font-semibold inline-block"${styleStr}>${el.content || 'Button'}</a>`
  }
  if (t === 'link') return `${pad}<a href="${el.href || '#'}" className="text-blue-600 hover:underline font-medium"${styleStr}>${el.content || 'Link'}</a>`
  if (t === 'divider') return `${pad}<hr className="border-gray-200 my-4" />`
  if (t === 'spacer') return `${pad}<div style={{ height: '${el.height || '48px'}' }} />`
  if (t === 'list') {
    const items = (el.content || '').split('\n').filter(Boolean)
    return `${pad}<ul className="space-y-2"${styleStr}>\n${items.map((item) => `${pad}  <li className="flex items-center gap-2"><span className="text-blue-500">✓</span> ${item}</li>`).join('\n')}\n${pad}</ul>`
  }
  if (t === 'quote') return `${pad}<blockquote className="border-l-4 border-blue-500 pl-5 italic text-gray-600"${styleStr}>${el.content || ''}</blockquote>`

  // Layout & composite
  const tagMap: Record<string, string> = { section: 'section', navbar: 'nav', footer: 'footer' }
  const htmlTag = tagMap[t] || 'div'
  const layoutStyles: string[] = [...styles]

  if (['row', 'navbar', 'cta', 'footer'].includes(t)) { layoutStyles.push("display: 'flex'", "alignItems: 'center'", "flexWrap: 'wrap'") }
  else if (['hero', 'feature', 'column', 'pricing-card', 'testimonial'].includes(t)) { layoutStyles.push("display: 'flex'", "flexDirection: 'column'") }
  else if (['grid', 'stats', 'gallery'].includes(t)) { layoutStyles.push(`display: 'grid'`, `gridTemplateColumns: 'repeat(${el.gridCols || 2}, 1fr)'`) }

  if (['hero', 'feature'].includes(t)) layoutStyles.push("alignItems: 'center'")

  const lsStr = layoutStyles.length ? ` style={{ ${layoutStyles.join(', ')} }}` : ''

  if (childrenJsx) {
    return `${pad}<${htmlTag}${lsStr}>\n${childrenJsx}\n${pad}</${htmlTag}>`
  }
  return `${pad}<${htmlTag}${lsStr} />`
}

export function generateReactCode(project: WebsiteProject): string {
  const { settings, theme } = project
  const pagesData = project.pages_data || {}
  const pages = settings.pages || [{ id: 'page-home', name: 'Home', slug: '/' }]

  let code = `import React from 'react'\n\n`

  for (const page of pages) {
    const els = pagesData[page.id] || project.elements || []
    const compName = page.name.replace(/[^a-zA-Z0-9]/g, '') + 'Page'
    code += `export function ${compName}() {\n`
    code += `  return (\n`
    code += `    <div style={{ fontFamily: '${theme.fontFamily}, system-ui, sans-serif', fontSize: '${theme.baseFontSize}px', color: '${theme.textColor}', backgroundColor: '${theme.bgColor}' }}>\n`
    for (const el of els) {
      code += elToJsx(el as WebElement, 3) + '\n'
    }
    code += `    </div>\n`
    code += `  )\n`
    code += `}\n\n`
  }

  if (pages.length === 1) {
    const compName = pages[0].name.replace(/[^a-zA-Z0-9]/g, '') + 'Page'
    code += `export default ${compName}\n`
  } else {
    code += `// Multi-page routing example:\n`
    code += `// import { BrowserRouter, Routes, Route } from 'react-router-dom'\n`
    code += `// <Routes>\n`
    for (const page of pages) {
      const compName = page.name.replace(/[^a-zA-Z0-9]/g, '') + 'Page'
      code += `//   <Route path="${page.slug}" element={<${compName} />} />\n`
    }
    code += `// </Routes>\n`
  }

  return code
}

