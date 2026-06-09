import { useState, useRef, useEffect } from 'react'
import { Outlet, NavLink, useLocation } from 'react-router-dom'
import {
  LayoutDashboard, FilePlus, FileText, Briefcase, Lightbulb, UserCircle, Check,
} from 'lucide-react'
import clsx from 'clsx'
import { useUser } from '../context/UserContext'

const navItems = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, exact: true },
  { to: '/notes/new', label: 'Add Note', icon: FilePlus },
  { to: '/notes', label: 'Notes Library', icon: FileText },
  { to: '/work-packets', label: 'Work Packets', icon: Briefcase },
  { to: '/insights', label: 'Insights', icon: Lightbulb },
]

function initials(name: string) {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join('')
}

export default function Layout() {
  const location = useLocation()
  const { userName, setUserName } = useUser()
  const [profileOpen, setProfileOpen] = useState(false)
  const [draft, setDraft] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)
  const popoverRef = useRef<HTMLDivElement>(null)

  // Open popover: prompt user if no name set, otherwise toggle
  function handleProfileClick() {
    setDraft(userName)
    setProfileOpen((v) => !v)
  }

  // Focus input when popover opens
  useEffect(() => {
    if (profileOpen) {
      setTimeout(() => inputRef.current?.focus(), 50)
    }
  }, [profileOpen])

  // Close on outside click
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (popoverRef.current && !popoverRef.current.contains(e.target as Node)) {
        setProfileOpen(false)
      }
    }
    if (profileOpen) document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [profileOpen])

  function saveName() {
    if (draft.trim()) setUserName(draft.trim())
    setProfileOpen(false)
  }

  // Auto-prompt if no name is set
  useEffect(() => {
    if (!userName) {
      setProfileOpen(true)
    }
  }, [])

  return (
    <div className="flex h-screen overflow-hidden bg-gray-50">
      {/* Sidebar */}
      <aside className="flex w-60 flex-shrink-0 flex-col border-r border-gray-100 bg-white">

        {/* Logo + Profile */}
        <div className="flex h-16 items-center justify-between border-b border-gray-100 px-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-14 items-center justify-center rounded-lg bg-gray-900 px-1.5 py-1">
              <img src="/logo.png" alt="Vereda Labs" className="h-full w-full object-contain" />
            </div>
            <div>
              <p className="text-sm font-semibold text-gray-900 leading-none">Vereda Labs</p>
              <p className="text-[10px] text-gray-400 mt-0.5 leading-none">Intelligence</p>
            </div>
          </div>

          {/* Profile button */}
          <div className="relative" ref={popoverRef}>
            <button
              onClick={handleProfileClick}
              className="flex items-center justify-center h-8 w-8 rounded-full bg-brand-50 hover:bg-brand-100 transition-colors focus:outline-none focus:ring-2 focus:ring-brand-400"
              title={userName ? `Signed in as ${userName}` : 'Set your name'}
            >
              {userName ? (
                <span className="text-xs font-semibold text-brand-700">{initials(userName)}</span>
              ) : (
                <UserCircle size={16} className="text-brand-400" />
              )}
            </button>

            {/* Profile popover */}
            {profileOpen && (
              <div className="absolute left-0 top-10 z-50 w-56 rounded-xl bg-white border border-gray-100 shadow-lg p-4">
                <p className="text-xs font-semibold text-gray-700 mb-1">Your name</p>
                <p className="text-[10px] text-gray-400 mb-3">Used to attribute notes you create.</p>
                <input
                  ref={inputRef}
                  type="text"
                  className="input-base mb-3"
                  placeholder="e.g., Michael Allen"
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  onKeyDown={(e) => { if (e.key === 'Enter') saveName() }}
                />
                <button
                  className="btn-primary w-full justify-center"
                  onClick={saveName}
                  disabled={!draft.trim()}
                >
                  <Check size={13} />
                  Save
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-0.5">
          {navItems.map((item) => {
            const isActive = item.exact
              ? location.pathname === item.to
              : location.pathname.startsWith(item.to) &&
                !(item.to === '/notes' && location.pathname === '/notes/new')

            return (
              <NavLink
                key={item.to}
                to={item.to}
                className={clsx(
                  'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors',
                  isActive
                    ? 'bg-brand-50 text-brand-700'
                    : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                )}
              >
                <item.icon size={16} className={clsx(isActive ? 'text-brand-600' : 'text-gray-400')} />
                {item.label}
              </NavLink>
            )
          })}
        </nav>

        {/* Footer */}
        <div className="border-t border-gray-100 px-5 py-4">
          <p className="text-xs text-gray-400">Recruiter Intelligence Tool</p>
          <p className="text-xs text-gray-300 mt-0.5">v1.0</p>
          {userName && <p className="text-xs text-gray-400 mt-1 font-medium">{userName}</p>}
        </div>
      </aside>

      {/* Main content */}
      <main className="flex-1 overflow-y-auto">
        <Outlet />
      </main>
    </div>
  )
}
