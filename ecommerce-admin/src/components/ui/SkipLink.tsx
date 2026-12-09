import { type ReactNode } from 'react'

/**
 * Skip to main content link for accessibility.
 * Allows keyboard users to bypass repetitive navigation.
 */
export function SkipLink({ children = 'Skip to main content', href = '#main-content' }: {
  children?: ReactNode
  href?: string
}) {
  return (
    <a
      href={href}
      className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:top-4 focus:left-4 focus:rounded-lg focus:bg-indigo-600 focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-white focus:shadow-lg"
    >
      {children}
    </a>
  )
}

/**
 * Skip links container with multiple targets
 */
export function SkipLinks({ links = [] }: {
  links: Array<{ label: string; href: string }>
}) {
  if (links.length === 0) return null

  return (
    <nav className="sr-only focus-within:not-sr-only focus-within:absolute focus-within:z-50 focus-within:top-4 focus-within:left-4" aria-label="Skip links">
      <ul className="flex flex-col gap-1">
        {links.map((link) => (
          <li key={link.href}>
            <a
              href={link.href}
              className="focus:not-sr-only focus:absolute focus:z-50 focus:rounded-lg focus:bg-indigo-600 focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-white focus:shadow-lg"
            >
              {link.label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  )
}

/**
 * Main content wrapper with proper ID for skip links
 */
export function MainContent({ children, id = 'main-content' }: {
  children: ReactNode
  id?: string
}) {
  return <main id={id} tabIndex={-1}>{children}</main>
}
