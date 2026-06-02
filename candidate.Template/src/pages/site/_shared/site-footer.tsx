import { Link } from 'react-router-dom'
import {
  Twitter, Linkedin, Youtube, Github, Mail, ArrowUpRight,
} from 'lucide-react'

const COLS = [
  {
    label: 'Product',
    links: [
      { to: '/site/product', label: 'Overview' },
      { to: '/site/product#hiring', label: 'Hiring' },
      { to: '/site/product#learning', label: 'Learning' },
      { to: '/site/product#mentoring', label: 'Mentoring' },
      { to: '/site/product#analytics', label: 'Analytics' },
    ],
  },
  {
    label: 'Solutions',
    links: [
      { to: '/site/employers', label: 'For Employers' },
      { to: '/site/candidates', label: 'For Candidates' },
      { to: '/site/tutors', label: 'For Tutors' },
    ],
  },
  {
    label: 'Resources',
    links: [
      { to: '/site/customers', label: 'Customer stories' },
      { to: '/site/pricing', label: 'Pricing' },
      { to: '/careers', label: 'Job board' },
      { to: '/candidate/courses', label: 'Course catalog' },
    ],
  },
  {
    label: 'Company',
    links: [
      { to: '/site/about', label: 'About' },
      { to: '/site/contact', label: 'Contact' },
      { to: '#', label: 'Press' },
      { to: '#', label: 'Brand kit', external: true },
    ],
  },
]

export function SiteFooter() {
  return (
    <footer className="border-t bg-card">
      {/* Big lockup */}
      <div className="border-b">
        <div className="max-w-7xl mx-auto px-6 py-16">
          <div className="grid lg:grid-cols-[1.5fr_1fr_1fr_1fr_1fr] gap-10 lg:gap-8">
            <div>
              <Link to="/site" className="flex items-center gap-2.5 mb-4">
                <img src="/tracket-icon.svg" alt="Tracket" className="h-8 w-8" />
                <span style={{ fontFamily: 'Righteous, sans-serif' }} className="text-xl tracking-wide">tracket</span>
              </Link>
              <p className="text-sm text-muted-foreground max-w-xs leading-relaxed">
                The complete career ecosystem. Connecting talent, tutors, and teams that hire them.
              </p>
              <div className="flex items-center gap-2 mt-5">
                {[
                  { Icon: Twitter, href: 'https://twitter.com' },
                  { Icon: Linkedin, href: 'https://linkedin.com' },
                  { Icon: Youtube, href: 'https://youtube.com' },
                  { Icon: Github, href: 'https://github.com' },
                ].map(({ Icon, href }, i) => (
                  <a key={i} href={href} target="_blank" rel="noopener noreferrer"
                    className="h-8 w-8 rounded-md border flex items-center justify-center text-muted-foreground hover:text-foreground hover:border-primary/40 transition-colors">
                    <Icon className="h-3.5 w-3.5" />
                  </a>
                ))}
              </div>
            </div>

            {COLS.map((col) => (
              <div key={col.label}>
                <p className="text-xs font-semibold mb-3.5 tracking-wider uppercase text-muted-foreground/80">{col.label}</p>
                <ul className="space-y-2.5">
                  {col.links.map((l) => (
                    <li key={l.label}>
                      <Link
                        to={l.to}
                        className="text-sm text-muted-foreground hover:text-foreground inline-flex items-center gap-1 group"
                      >
                        {l.label}
                        {l.external && <ArrowUpRight className="h-3 w-3 opacity-0 group-hover:opacity-100 transition-opacity" />}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Display brand */}
      <div className="overflow-hidden border-b">
        <div className="max-w-7xl mx-auto px-6">
          <p
            className="text-[18vw] sm:text-[14vw] lg:text-[180px] font-bold leading-none -tracking-[0.04em] text-muted-foreground/[0.07] py-4 select-none whitespace-nowrap"
            style={{ fontFamily: 'Righteous, sans-serif' }}
          >
            tracket. tracket.
          </p>
        </div>
      </div>

      {/* Bottom strip */}
      <div className="max-w-7xl mx-auto px-6 py-5 flex flex-wrap items-center justify-between gap-3 text-[10px] text-muted-foreground">
        <span>© 2026 Tracket Technologies Pvt Ltd. All rights reserved.</span>
        <div className="flex items-center gap-1.5">
          <span className="h-1.5 w-1.5 rounded-full bg-green-500" />
          <span>All systems operational</span>
        </div>
        <div className="flex flex-wrap gap-5">
          <Link to="#" className="hover:text-foreground">Privacy</Link>
          <Link to="#" className="hover:text-foreground">Terms</Link>
          <Link to="#" className="hover:text-foreground">Security</Link>
          <Link to="#" className="hover:text-foreground">Cookies</Link>
        </div>
      </div>
    </footer>
  )
}

