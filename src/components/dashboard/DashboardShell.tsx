'use client'

// ============================================================
// MITRA AI 2.0 — Production Dashboard Shell with Mobile Bottom Nav & PWA Support
// ============================================================

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'

interface DashboardUser {
  id: string
  email: string
  role: string
  profile: { displayName: string | null; avatarUrl: string | null; companionName: string } | null
}

export default function DashboardShell({
  children,
  user,
}: {
  children: React.ReactNode
  user: DashboardUser
}) {
  const pathname = usePathname()
  const router = useRouter()
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [desktopSidebarOpen, setDesktopSidebarOpen] = useState(true)
  const [canInstall, setCanInstall] = useState(false)

  // Remove /dashboard from desktop view (preserve mobile dashboard <= 768px)
  useEffect(() => {
    if (pathname === '/dashboard' && typeof window !== 'undefined' && window.innerWidth > 768) {
      router.replace('/talk-to-mitra')
    }
  }, [pathname, router])

  // Listen for PWA install capability and sidebar open event
  useEffect(() => {
    const handleInstallReady = () => setCanInstall(true)
    const handleOpenSidebar = () => setSidebarOpen(true)
    if (window.__mitraDeferredInstallPrompt) {
      setCanInstall(true)
    }
    window.addEventListener('mitra:install-prompt-ready', handleInstallReady)
    window.addEventListener('mitra:open-sidebar', handleOpenSidebar)
    return () => {
      window.removeEventListener('mitra:install-prompt-ready', handleInstallReady)
      window.removeEventListener('mitra:open-sidebar', handleOpenSidebar)
    }
  }, [])

  async function handleInstallPwa() {
    const promptEvent = window.__mitraDeferredInstallPrompt
    if (!promptEvent) return
    try {
      if (typeof promptEvent.prompt === 'function') {
        const p = promptEvent.prompt()
        if (p && typeof (p as any).catch === 'function') {
          ;(p as any).catch(() => {})
        }
      }
      const { outcome } = await promptEvent.userChoice
      if (outcome === 'accepted') {
        setCanInstall(false)
        window.__mitraDeferredInstallPrompt = undefined
      }
    } catch {
      // Ignored
    }
  }

  const displayName = user.profile?.displayName ?? user.email.split('@')[0]
  const initials = displayName
    .split(' ')
    .map((n: string) => n[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()

  const navItems: Record<
    string,
    Array<{
      href: string
      label: string
      icon: ({ size }: { size?: number }) => React.ReactElement
      disabled?: boolean
    }>
  > = {
    USER: [
      { href: '/talk-to-mitra', label: 'Talk to Mitra', icon: ChatIcon },
      { href: '/mitra-access', label: 'Mitra Access', icon: MoodIcon },
      { href: '/leaderboard', label: 'Leaderboard', icon: LeaderboardIcon },
      { href: '/settings', label: 'Settings', icon: SettingsIcon },
    ],
    COUNSELLOR: [
      { href: '/counsellor', label: 'Overview', icon: HomeIcon },
      { href: '/counsellor', label: 'Appointments', icon: CalendarIcon, disabled: true },
      { href: '/counsellor', label: 'Clients', icon: UsersIcon, disabled: true },
      { href: '/counsellor', label: 'Availability', icon: ClockIcon, disabled: true },
    ],
    ADMIN: [
      { href: '/admin', label: 'Overview', icon: HomeIcon },
      { href: '/admin', label: 'Users', icon: UsersIcon, disabled: true },
      { href: '/admin', label: 'Counsellors', icon: CounsellorIcon, disabled: true },
      { href: '/admin', label: 'System', icon: SystemIcon, disabled: true },
      { href: '/admin', label: 'Settings', icon: SettingsIcon, disabled: true },
    ],
  }

  const currentNav = navItems[user.role as keyof typeof navItems] ?? navItems.USER

  const roleBadge = {
    USER: { label: 'Member', color: '#6C63FF', bg: '#EEF0FF' },
    COUNSELLOR: { label: 'Counsellor', color: '#0EA5E9', bg: '#E0F5FF' },
    ADMIN: { label: 'Admin', color: '#8B5CF6', bg: '#F3E8FF' },
  }[user.role] ?? { label: user.role, color: '#6B7280', bg: '#F3F4F6' }

  const isDashboardRoute = pathname === '/dashboard'
  const isTalkRoute = pathname === '/talk-to-mitra'
  const isLeaderboardRoute = pathname === '/leaderboard'
  const isDarkRoute = isTalkRoute || isLeaderboardRoute

  // ── Sync iOS Status Bar / PWA theme-color & Root Background ──────
  useEffect(() => {
    if (typeof window === 'undefined') return
    const metaTheme = document.querySelector('meta[name="theme-color"]')
    const html = document.documentElement
    if (isDashboardRoute) {
      html.style.setProperty('--app-bg', '#CCEBF8')
      if (metaTheme) metaTheme.setAttribute('content', '#CCEBF8')
    } else if (isTalkRoute) {
      html.style.setProperty('--app-bg', '#0A1F4D')
      if (metaTheme) metaTheme.setAttribute('content', '#0A1F4D')
    } else if (isLeaderboardRoute) {
      html.style.setProperty('--app-bg', '#000000')
      if (metaTheme) metaTheme.setAttribute('content', '#000000')
    } else {
      html.style.setProperty('--app-bg', '#FAF9F6')
      if (metaTheme) metaTheme.setAttribute('content', '#FAF9F6')
    }
  }, [isDashboardRoute, isTalkRoute, isLeaderboardRoute])

  return (
    <div
      style={{
        display: 'flex',
        height: '100%',
        width: '100%',
        background: isDashboardRoute ? '#FAF9F6' : (isDarkRoute ? '#000000' : '#F9F8FF'),
        position: 'relative',
        overflow: 'hidden',
      }}
      className="app-shell"
    >
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(30,27,58,0.4)',
            backdropFilter: 'blur(2px)',
            zIndex: 40,
            transition: 'opacity 200ms ease',
          }}
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Desktop reopen sidebar button (hidden on mobile <= 768px) */}
      {!desktopSidebarOpen && (
        <button
          type="button"
          onClick={() => setDesktopSidebarOpen(true)}
          className="desktop-sidebar-open-btn"
          aria-label="Open navigation sidebar"
          title="Open sidebar"
          style={{
            position: 'fixed',
            top: '16px',
            left: pathname === '/talk-to-mitra' ? '64px' : '16px',
            zIndex: 60,
            width: '36px',
            height: '36px',
            borderRadius: '999px',
            background: '#111113',
            border: '1px solid rgba(255, 255, 255, 0.14)',
            color: '#F4F4F5',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            boxShadow: '0 4px 16px rgba(0, 0, 0, 0.35)',
            transition: 'background 150ms, border-color 150ms',
          }}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="9 18 15 12 9 6" />
          </svg>
        </button>
      )}

      {/* Sidebar */}
      <aside
        style={{
          width: '248px',
          flexShrink: 0,
          background: '#000000',
          borderRight: '1px solid #1C1C1E',
          display: 'flex',
          flexDirection: 'column',
          position: 'fixed',
          top: 0,
          left: 0,
          bottom: 0,
          zIndex: 50,
          transform: sidebarOpen
            ? 'translateX(0)'
            : !desktopSidebarOpen
              ? 'translateX(-100%)'
              : 'translateX(0)',
          transition: 'transform 240ms cubic-bezier(0.16, 1, 0.3, 1)',
        }}
        className={`sidebar ${sidebarOpen ? 'open' : ''}`}
      >
        {/* Minimal Top Header with Apple-style Close Button */}
        <div
          style={{
            padding: '16px 16px 10px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'flex-end',
          }}
        >
          {/* Desktop close button */}
          <button
            type="button"
            onClick={() => setDesktopSidebarOpen(false)}
            className="desktop-close-btn"
            aria-label="Close navigation sidebar"
            title="Close sidebar"
            style={{
              width: '32px',
              height: '32px',
              borderRadius: '999px',
              background: '#141416',
              border: '1px solid #27272A',
              color: '#D4D4D8',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              transition: 'background 150ms, color 150ms',
            }}
          >
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="15 18 9 12 15 6" />
            </svg>
          </button>

          {/* Close button on mobile drawer */}
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="mobile-close-btn"
            aria-label="Close navigation drawer"
            style={{
              background: '#141416',
              border: '1px solid #27272A',
              borderRadius: '999px',
              width: '32px',
              height: '32px',
              cursor: 'pointer',
              color: '#D4D4D8',
              display: 'none',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            ✕
          </button>
        </div>

        {/* Clean Nav Links (No Icons, Solid Active Selection) */}
        <nav style={{ flex: 1, padding: '8px 14px', overflowY: 'auto' }}>
          {currentNav.map((item) => {
            const isActive = pathname === item.href && !item.disabled
            return (
              <Link
                key={item.label}
                href={item.disabled ? '#' : item.href}
                onClick={() => setSidebarOpen(false)}
                className={`sidebar-nav-item ${isActive ? 'is-active' : ''}`}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  padding: '11px 14px',
                  borderRadius: '10px',
                  marginBottom: '4px',
                  color: item.disabled ? '#52525B' : isActive ? '#000000' : '#A1A1AA',
                  background: isActive ? '#FFFFFF' : 'transparent',
                  fontWeight: isActive ? 600 : 500,
                  fontSize: '14px',
                  letterSpacing: '-0.01em',
                  textDecoration: 'none',
                  cursor: item.disabled ? 'not-allowed' : 'pointer',
                  transition: 'background 150ms, color 150ms',
                }}
              >
                <span style={{ flex: 1 }}>{item.label}</span>
              </Link>
            )
          })}
        </nav>

        {/* PWA Install Button inside sidebar if available */}
        {canInstall && (
          <div style={{ padding: '12px 14px', borderTop: '1px solid #1C1C1E' }}>
            <button
              onClick={handleInstallPwa}
              style={{
                width: '100%',
                padding: '10px 12px',
                background: '#FFFFFF',
                color: '#000000',
                border: 'none',
                borderRadius: '10px',
                fontSize: '13px',
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              Install Mitra App
            </button>
          </div>
        )}

      </aside>

      {/* Main content */}
      <div
        style={{
          flex: 1,
          marginLeft: desktopSidebarOpen ? '248px' : '0px',
          display: 'flex',
          flexDirection: 'column',
          minHeight: 0,
          overflow: 'hidden',
          position: 'relative',
          transition: 'margin-left 240ms cubic-bezier(0.16, 1, 0.3, 1)',
          background: isDarkRoute ? '#000000' : '#F9F8FF',
        }}
        className="main-content"
      >
        {/* Mobile Header (Hidden on dashboard, talk-to-mitra & leaderboard to allow native immersive experience) */}
        {!isDarkRoute && !isDashboardRoute && (
          <header
            style={{
              display: 'none',
              alignItems: 'center',
              justifyContent: 'space-between',
              paddingTop: 'max(12px, env(safe-area-inset-top, 0px))',
              paddingBottom: '12px',
              paddingLeft: '16px',
              paddingRight: '16px',
              background: '#ffffff',
              borderBottom: '1px solid #E5E3F5',
              flexShrink: 0,
              zIndex: 30,
            }}
            className="mobile-header"
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <div
                style={{
                  width: '30px',
                  height: '30px',
                  background: 'linear-gradient(135deg, #6C63FF, #8B85FF)',
                  borderRadius: '8px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: 'white',
                  fontWeight: 700,
                  fontSize: '15px',
                }}
              >
                M
              </div>
              <span style={{ fontWeight: 700, fontSize: '15px', color: '#1E1B3A' }}>Mitra AI</span>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              {canInstall && (
                <button
                  onClick={handleInstallPwa}
                  style={{
                    background: '#EEF0FF',
                    color: '#6C63FF',
                    border: 'none',
                    borderRadius: '8px',
                    padding: '5px 10px',
                    fontSize: '11.5px',
                    fontWeight: 600,
                  }}
                >
                  Install
                </button>
              )}
              <button
                onClick={() => setSidebarOpen(true)}
                style={{ background: 'none', border: 'none', padding: '6px', cursor: 'pointer', color: '#4B5563' }}
                aria-label="Open menu"
              >
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <line x1="3" y1="6" x2="21" y2="6" />
                  <line x1="3" y1="12" x2="21" y2="12" />
                  <line x1="3" y1="18" x2="21" y2="18" />
                </svg>
              </button>
            </div>
          </header>
        )}

        {/* Page Content */}
        <main
          style={{
            flex: 1,
            minHeight: 0,
            width: '100%',
            padding: isDarkRoute ? '0' : '28px 32px',
            background: isDarkRoute ? '#000000' : 'transparent',
            overflow: isDarkRoute ? 'hidden' : 'auto',
            display: 'flex',
            flexDirection: 'column',
          }}
          className={`app-main-view ${isTalkRoute ? 'talk-immersive-view' : ''} ${isDashboardRoute ? 'dashboard-immersive-view' : ''} ${isLeaderboardRoute ? 'leaderboard-immersive-view' : ''}`}
        >
          {children}
        </main>

        {/* Mobile Bottom Navigation Bar (Matching Reference Image Exactly) */}
        {!isTalkRoute && (
          <nav
            className="mobile-bottom-nav"
            style={{
              display: 'none',
              position: 'relative',
              flexShrink: 0,
              width: '100%',
              background: '#FFFFFF',
              borderTop: '1px solid rgba(241, 245, 249, 0.95)',
              paddingTop: '8px',
              paddingBottom: 'max(12px, calc(env(safe-area-inset-bottom, 0px) + 6px))',
              zIndex: 35,
              justifyContent: 'space-between',
              alignItems: 'center',
              boxSizing: 'border-box',
              boxShadow: '0 -4px 24px rgba(15, 23, 42, 0.03)',
            }}
          >
            {/* 1. Home */}
            <Link
              href="/dashboard"
              aria-label="Home"
              style={{
                flex: 1,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '3px',
                textDecoration: 'none',
                color: isDashboardRoute ? '#0284C7' : '#64748B',
                padding: '2px 0',
                transition: 'color 140ms ease',
              }}
            >
              <RefHomeIcon size={22} active={isDashboardRoute} />
              <span style={{ fontSize: '11px', fontWeight: isDashboardRoute ? 600 : 500, color: isDashboardRoute ? '#0284C7' : '#64748B', lineHeight: 1.2 }}>
                Home
              </span>
            </Link>

            {/* 2. Bookmark (Talk to Mitra) */}
            <Link
              href="/talk-to-mitra"
              aria-label="Bookmark"
              style={{
                flex: 1,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '3px',
                textDecoration: 'none',
                color: pathname === '/talk-to-mitra' ? '#0284C7' : '#64748B',
                padding: '2px 0',
                transition: 'color 140ms ease',
              }}
            >
              <RefBookmarkIcon size={22} active={pathname === '/talk-to-mitra'} />
              <span style={{ fontSize: '11px', fontWeight: pathname === '/talk-to-mitra' ? 600 : 500, color: pathname === '/talk-to-mitra' ? '#0284C7' : '#64748B', lineHeight: 1.2 }}>
                Bookmark
              </span>
            </Link>

            {/* 3. Calender */}
            <Link
              href="/dashboard"
              aria-label="Calender"
              style={{
                flex: 1,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '3px',
                textDecoration: 'none',
                color: '#64748B',
                padding: '2px 0',
                transition: 'color 140ms ease',
              }}
            >
              <RefCalendarIcon size={22} active={false} />
              <span style={{ fontSize: '11px', fontWeight: 500, color: '#64748B', lineHeight: 1.2 }}>
                Calender
              </span>
            </Link>

            {/* 4. Challenge (Leaderboard) */}
            <Link
              href="/leaderboard"
              aria-label="Challenge"
              style={{
                flex: 1,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '3px',
                textDecoration: 'none',
                color: isLeaderboardRoute ? '#0284C7' : '#64748B',
                padding: '2px 0',
                transition: 'color 140ms ease',
              }}
            >
              <RefTrophyIcon size={22} active={isLeaderboardRoute} />
              <span style={{ fontSize: '11px', fontWeight: isLeaderboardRoute ? 600 : 500, color: isLeaderboardRoute ? '#0284C7' : '#64748B', lineHeight: 1.2 }}>
                Challenge
              </span>
            </Link>

            {/* 5. Profile */}
            <Link
              href="/settings"
              aria-label="Profile"
              style={{
                flex: 1,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '3px',
                textDecoration: 'none',
                color: pathname === '/settings' ? '#0284C7' : '#64748B',
                padding: '2px 0',
                transition: 'color 140ms ease',
              }}
            >
              <RefProfileIcon size={22} active={pathname === '/settings'} />
              <span style={{ fontSize: '11px', fontWeight: pathname === '/settings' ? 600 : 500, color: pathname === '/settings' ? '#0284C7' : '#64748B', lineHeight: 1.2 }}>
                Profile
              </span>
            </Link>
          </nav>
        )}
      </div>

      <style>{`
        .sidebar-nav-item:not(.is-active):hover {
          background: rgba(255, 255, 255, 0.08) !important;
          color: #FFFFFF !important;
        }
        .desktop-close-btn:hover,
        .desktop-sidebar-open-btn:hover {
          background: #27272A !important;
          color: #FFFFFF !important;
        }
        @media (max-width: 768px) {
          .desktop-close-btn,
          .desktop-sidebar-open-btn {
            display: none !important;
          }
          .sidebar {
            transform: translateX(-100%) !important;
            box-shadow: 4px 0 24px rgba(0, 0, 0, 0.45) !important;
          }
          .sidebar.open {
            transform: translateX(0) !important;
          }
          .main-content {
            margin-left: 0 !important;
            height: 100% !important;
            min-height: 0 !important;
          }
          .mobile-header {
            display: flex !important;
          }
          .mobile-close-btn {
            display: flex !important;
          }
          .mobile-bottom-nav {
            display: flex !important;
          }
          .app-main-view {
            padding: 16px 14px !important;
            overflow-y: auto !important;
            -webkit-overflow-scrolling: touch !important;
          }
          .app-main-view.talk-immersive-view,
          .app-main-view.dashboard-immersive-view,
          .app-main-view.leaderboard-immersive-view {
            padding: 0 !important;
            overflow: hidden !important;
          }
        }
      `}</style>
    </div>
  )
}

// ── Icons ───────────────────────────────────────────────────

function HomeIcon({ size = 20 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
      <polyline points="9 22 9 12 15 12 15 22" />
    </svg>
  )
}

function ChatIcon({ size = 20 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
    </svg>
  )
}

function JournalIcon({ size = 20 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" />
      <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" />
    </svg>
  )
}

function MoodIcon({ size = 20 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" />
      <path d="M8 14s1.5 2 4 2 4-2 4-2" />
      <line x1="9" y1="9" x2="9.01" y2="9" />
      <line x1="15" y1="9" x2="15.01" y2="9" />
    </svg>
  )
}

function ScreeningIcon({ size = 20 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M9 11l3 3L22 4" />
      <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" />
    </svg>
  )
}

function CommunityIcon({ size = 20 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
      <path d="M16 3.13a4 4 0 0 1 0 7.75" />
    </svg>
  )
}

function CalendarIcon({ size = 20 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="4" width="18" height="18" rx="2" />
      <line x1="16" y1="2" x2="16" y2="6" />
      <line x1="8" y1="2" x2="8" y2="6" />
      <line x1="3" y1="10" x2="21" y2="10" />
    </svg>
  )
}

function UsersIcon({ size = 20 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
      <path d="M16 3.13a4 4 0 0 1 0 7.75" />
    </svg>
  )
}

function ClockIcon({ size = 20 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" />
      <polyline points="12 6 12 12 16 14" />
    </svg>
  )
}

function CounsellorIcon({ size = 20 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
      <circle cx="12" cy="7" r="4" />
    </svg>
  )
}

function SystemIcon({ size = 20 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="2" y="3" width="20" height="14" rx="2" />
      <line x1="8" y1="21" x2="16" y2="21" />
      <line x1="12" y1="17" x2="12" y2="21" />
    </svg>
  )
}

function SettingsIcon({ size = 20 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="3" />
      <path d="M19.07 4.93l-1.41 1.41M6.34 17.66l-1.41 1.41M2 12h2M20 12h2M6.34 6.34L4.93 4.93M17.66 17.66l1.41 1.41M12 2v2M12 20v2" />
    </svg>
  )
}

function MenuIcon({ size = 20 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="3" y1="6" x2="21" y2="6" />
      <line x1="3" y1="12" x2="21" y2="12" />
      <line x1="3" y1="18" x2="21" y2="18" />
    </svg>
  )
}


function InsightsBarIcon({ size = 20 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="18" y1="20" x2="18" y2="10" />
      <line x1="12" y1="20" x2="12" y2="4" />
      <line x1="6" y1="20" x2="6" y2="14" />
    </svg>
  )
}

function LeaderboardIcon({ size = 20 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M6 9H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h2" />
      <path d="M18 9h2a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2h-2" />
      <path d="M4 22h16" />
      <path d="M10 14.66V17c0 .55-.45 1-1 1H7v4h10v-4h-2c-.55 0-1-.45-1-1v-2.34" />
      <path d="M18 2H6v7a6 6 0 0 0 12 0V2Z" />
    </svg>
  )
}

function RefHomeIcon({ size = 22, active = false }: { size?: number; active?: boolean }) {
  if (active) {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
        <path
          d="M3 10.5L12 3L21 10.5V20C21 20.5523 20.5523 21 20 21H15V14H9V21H4C3.44772 21 3 20.5523 3 20V10.5Z"
          fill="#0284C7"
        />
      </svg>
    )
  }
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="#64748B" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 9.5L12 2.5L21 9.5V20C21 20.5523 20.5523 21 20 21H15V14H9V21H4C3.44772 21 3 20.5523 3 20V9.5Z" />
    </svg>
  )
}

function RefBookmarkIcon({ size = 22, active = false }: { size?: number; active?: boolean }) {
  const color = active ? '#0284C7' : '#64748B'
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <path d="M7 12H9.5L11 9L13.5 15L15 12H17" />
    </svg>
  )
}

function RefCalendarIcon({ size = 22, active = false }: { size?: number; active?: boolean }) {
  const color = active ? '#0284C7' : '#64748B'
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="4" width="18" height="17" rx="4" />
      <line x1="8" y1="2" x2="8" y2="5" />
      <line x1="16" y1="2" x2="16" y2="5" />
      <line x1="3" y1="9" x2="21" y2="9" />
      <circle cx="8" cy="13" r="0.8" fill={color} />
      <circle cx="12" cy="13" r="0.8" fill={color} />
      <circle cx="16" cy="13" r="0.8" fill={color} />
      <circle cx="8" cy="17" r="0.8" fill={color} />
      <circle cx="12" cy="17" r="0.8" fill={color} />
      <circle cx="16" cy="17" r="0.8" fill={color} />
    </svg>
  )
}

function RefTrophyIcon({ size = 22, active = false }: { size?: number; active?: boolean }) {
  const color = active ? '#0284C7' : '#64748B'
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M6 9H4.5A2.5 2.5 0 0 1 2 6.5V6A2 2 0 0 1 4 4H6" />
      <path d="M18 9H19.5A2.5 2.5 0 0 0 22 6.5V6A2 2 0 0 0 20 4H18" />
      <path d="M6 4H18V10C18 13.3137 15.3137 16 12 16C8.68629 16 6 13.3137 6 10V4Z" />
      <path d="M12 16V19" />
      <path d="M8 21H16" />
    </svg>
  )
}

function RefProfileIcon({ size = 22, active = false }: { size?: number; active?: boolean }) {
  const color = active ? '#0284C7' : '#64748B'
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="9.5" />
      <circle cx="12" cy="9" r="3" />
      <path d="M6.8 18.2C7.8 15.8 9.7 14.5 12 14.5C14.3 14.5 16.2 15.8 17.2 18.2" />
    </svg>
  )
}


