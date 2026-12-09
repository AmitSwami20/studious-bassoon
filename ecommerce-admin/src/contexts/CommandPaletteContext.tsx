import {
  createContext,
  useContext,
  useState,
  useCallback,
  useEffect,
  useRef,
  type ReactNode,
  type RefObject,
} from 'react'
import { Search, Keyboard } from 'lucide-react'

export interface CommandAction {
  id: string
  label: string
  description?: string
  shortcut?: string
  icon?: React.ReactNode
  section?: string
  perform: () => void
  keywords?: string[]
}

interface CommandPaletteContextValue {
  isOpen: boolean
  open: () => void
  close: () => void
  toggle: () => void
  registerActions: (actions: CommandAction[]) => () => void
}

const CommandPaletteContext = createContext<CommandPaletteContextValue | null>(null)

let globalActions: CommandAction[] = []

export function CommandPaletteProvider({ children }: { children: ReactNode }) {
  const [isOpen, setIsOpen] = useState(false)
  const [localActions, setLocalActions] = useState<CommandAction[]>([])
  const inputRef = useRef<HTMLInputElement>(null)

  const open = useCallback(() => {
    setIsOpen(true)
    setTimeout(() => inputRef.current?.focus(), 0)
  }, [])

  const close = useCallback(() => {
    setIsOpen(false)
  }, [])

  const toggle = useCallback(() => {
    setIsOpen((prev) => !prev)
  }, [])

  const registerActions = useCallback((actions: CommandAction[]) => {
    setLocalActions((prev) => [...prev, ...actions])
    return () => {
      setLocalActions((prev) => prev.filter((a) => !actions.includes(a)))
    }
  }, [])

  // Global keyboard shortcut
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault()
        toggle()
      }
      if (e.key === 'Escape') {
        close()
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [toggle, close])

  // Focus management
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = ''
    }
    return () => { document.body.style.overflow = '' }
  }, [isOpen])

  const allActions = [...globalActions, ...localActions]

  return (
    <CommandPaletteContext.Provider value={{ isOpen, open, close, toggle, registerActions }}>
      {children}
      {isOpen && <CommandPaletteOverlay actions={allActions} onClose={close} inputRef={inputRef as RefObject<HTMLInputElement>} />}
    </CommandPaletteContext.Provider>
  )
}

export function useCommandPalette(): CommandPaletteContextValue {
  const ctx = useContext(CommandPaletteContext)
  if (!ctx) {
    throw new Error('useCommandPalette must be used inside CommandPaletteProvider')
  }
  return ctx
}

function CommandPaletteOverlay({
  actions,
  onClose,
  inputRef,
}: {
  actions: CommandAction[]
  onClose: () => void
  inputRef: RefObject<HTMLInputElement>
}) {
  const [query, setQuery] = useState('')
  const [selectedIndex, setSelectedIndex] = useState(0)

  const filtered = actions.filter((action) => {
    const search = query.toLowerCase()
    const haystack = [
      action.label,
      action.description,
      action.section,
      ...(action.keywords || []),
    ].join(' ').toLowerCase()
    return haystack.includes(search)
  })

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setSelectedIndex((prev) => Math.min(prev + 1, filtered.length - 1))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setSelectedIndex((prev) => Math.max(prev - 1, 0))
    } else if (e.key === 'Enter' && filtered[selectedIndex]) {
      e.preventDefault()
      filtered[selectedIndex].perform()
      onClose()
    }
  }

  const sections = new Map<string, CommandAction[]>()
  for (const action of filtered) {
    const section = action.section || 'General'
    if (!sections.has(section)) sections.set(section, [])
    sections.get(section)!.push(action)
  }

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-16 px-4 bg-slate-900/60 backdrop-blur-sm" onClick={onClose}>
      <div
        className="w-full max-w-2xl rounded-2xl border border-slate-700 bg-white shadow-2xl dark:bg-slate-900 dark:border-slate-600 animate-in zoom-in-95 fade-in"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="relative flex items-center gap-2 border-b border-slate-200 p-3 dark:border-slate-700">
          <Search className="h-5 w-5 text-slate-400 ml-1" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => { setQuery(e.target.value); setSelectedIndex(0); }}
            onKeyDown={handleKeyDown}
            placeholder="Type a command... (⌘K to open)"
            className="flex-1 bg-transparent text-lg text-slate-900 dark:text-slate-100 placeholder:text-slate-400 outline-none"
            autoFocus
          />
          <kbd className="hidden sm:inline-flex items-center gap-1 rounded bg-slate-100 px-2 py-0.5 text-xs font-mono text-slate-500 dark:bg-slate-800 dark:text-slate-400">
            <span>⌘</span>K
          </kbd>
        </div>

        <div className="max-h-[60vh] overflow-y-auto p-2">
          {filtered.length === 0 ? (
            <div className="px-4 py-8 text-center text-slate-500 dark:text-slate-400">
              No commands match "{query}"
            </div>
          ) : (
            <div className="space-y-1">
              {Array.from(sections.entries()).map(([sectionName, sectionActions]) => (
                <div key={sectionName} className="space-y-1">
                  <div className="px-3 py-1.5 text-xs font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                    {sectionName}
                  </div>
                  {sectionActions.map((action) => {
                    const globalIdx = filtered.indexOf(action)
                    const isSelected = globalIdx === selectedIndex
                    return (
                      <button
                        key={action.id}
                        type="button"
                        onClick={() => { action.perform(); onClose(); }}
                        onMouseEnter={() => setSelectedIndex(globalIdx)}
                        className={`w-full flex items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-colors ${
                          isSelected
                            ? 'bg-indigo-50 text-slate-900 dark:bg-indigo-900/30 dark:text-slate-100'
                            : 'text-slate-700 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-slate-800'
                        }`}
                      >
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-100 dark:bg-slate-800">
                          {action.icon || <Keyboard className="h-4 w-4 text-slate-400" />}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="text-sm font-medium truncate">{action.label}</div>
                          {action.description && (
                            <div className="text-xs text-slate-500 dark:text-slate-400 truncate">{action.description}</div>
                          )}
                        </div>
                        {action.shortcut && (
                          <kbd className="hidden sm:inline-flex items-center gap-0.5 rounded bg-slate-100 px-1.5 py-0.5 text-xs font-mono text-slate-400 dark:bg-slate-800 dark:text-slate-500">
                            {action.shortcut}
                          </kbd>
                        )}
                      </button>
                    )
                  })}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
