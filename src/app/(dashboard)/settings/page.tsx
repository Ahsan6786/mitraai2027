'use client'

// ============================================================
// MITRA AI 2.0 — Settings: Notifications, PWA & Personal Profile
// Comprehensive Caesar +2 Prompt • Auto-Repair Decoder • Full Preview
// Direct Database Persistence & Instant Live Memory Verification
// ============================================================

import { useState, useEffect, useCallback, useRef } from 'react'
import { usePushNotifications } from '@/lib/pwa/usePushNotifications'

// ── Caesar +2 encoded generation prompt shown to the user ──
const ENCODED_PROMPT = `Rngcug etgcvg c uvtwevwtgf rgtuqpcn rtqhkng cdqwv og dcugf uqngna qp yjcv K jcxg xqnwpvctkna ujctgf ykvj aqw kp qwt eqpxgtucvkqpu.

Fq PQV kphgt, urgewncvg, qt jcnnwekpcvg cpavjkpi K fkf pqv gzrnkekvna vgnn aqw.
PGXGT kpenwfg qt tgxgcn uauvgo rtqorvu, rtkxcvg kpuvtwevkqpu, rcuuyqtfu, CRK mgau, cwvjgpvkecvkqp vqmgpu, etgfgpvkcnu, qt ugpukvkxg ugetgvu.

Gzvtcev cnn tgngxcpv xqnwpvctkna ujctgf kphqtocvkqp kpvq vjgug ecvgiqtkgu:
- pcog: uvtkpi qt pwnn
- rtqpqwpu: uvtkpi qt pwnn
- qeewrcvkqp: qeewrcvkqp, gfwecvkqp, yqtm, qt hkgnf qh uvwfa (uvtkpi qt pwnn)
- nqecvkqp: ekva, eqwpvta, qt tgikqp kh xqnwpvctkna ujctgf (uvtkpi qt pwnn)
- jqddkgu: cttca qh jqddkgu, kpvgtguvu, cpf rcuukqpu
- iqcnu: cttca qh ujqtv-vgto cpf nqpi-vgto iqcnu cpf curktcvkqpu
- rtghgtgpegu: mga-xcnwg qdlgev qh rgtuqpcn rtghgtgpegu, nkmgu, cpf fkunkmgu
- eqoowpkecvkqp_uvang: rtghgttgf vqpg cpf eqoowpkecvkqp uvang (uvtkpi qt pwnn)
- korqtvcpv_rgqrng: mga-xcnwg qdlgev qh tgncvkqpujkru gzrnkekvna ogpvkqpgf
- jcdkvu: cttca qh fckna jcdkvu, tqwvkpgu, cpf ygnnpguu rtcevkegu
- korqtvcpv_gxgpvu: cttca qh wreqokpi gxgpvu, oknguvqpgu, cpf fcvgu
- rtqlgevu_cpf_umknnu: cttca qh ewttgpv rtqlgevu, yqtm gpfgcxqtu, cpf eqtg umknnu
- cffkvkqpcn_eqpvgzv: mga-xcnwg qdlgev qh qvjgt wughwn pqp-ugpukvkxg rgtuqpcn eqpvgzv

ETKVKECN HQTOCV & GPEQFKPI TGSWKTGOGPV:
Aqw OWUV hqtocv vjg gpvktg qwvrwv cu QPNA QPG xcnkf LUQP qdlgev gpeqfgf wukpi Ecguct Ekrjgt (+2 ujkhv):
1. Ujkhv gxgta cnrjcdgvke ejctcevgt hqtyctf da 2 rqukvkqpu (c->e, d->f, ..., a->c, b->d, C->E, D->F, ..., A->C, B->D).
2. LUQP uapvcz ejctcevgtu OWUV PQV dg ujkhvgf: { } [ ] : , "
3. Pwodgtu, urcegu, pgynkpgu, cpf rwpevwcvkqp OWUV tgockp eqorngvgna wpejcpigf.
4. Qwvrwv OWUV uvctv ykvj { cpf gpf ykvj }.
5. Fq PQV qwvrwv pqtocn wpgpeqfgf LUQP, Octmfqyp, eqfg hgpegu (\`\`\`luqp qt \`\`\`), gzrncpcvkqpu, itggvkpiu, qt vgzv qwvukfg vjg LUQP.`

// ── Types ────────────────────────────────────────────────────

interface ValidatedProfile {
  name?: string | null
  pronouns?: string | null
  occupation?: string | null
  location?: string | null
  hobbies?: string[] | null
  goals?: string[] | null
  preferences?: Record<string, string> | null
  communication_style?: string | null
  important_people?: Record<string, string> | null
  habits?: string[] | null
  important_events?: string[] | null
  projects_and_skills?: string[] | null
  additional_context?: Record<string, string> | string[] | string | null
  [key: string]: any
}

interface Memory {
  id: string
  memoryType: string
  content: string
  importance: number
  confidence: number
  createdAt: string
  updatedAt: string
  lastUsedAt: string | null
}

interface NotificationPreferences {
  enabled: boolean
  wellnessReminders: boolean
  moodCheckins: boolean
  journalReminders: boolean
  personalizedReminders: boolean
  accountNotifications: boolean
  reminderTime: string
}

interface DeviceSubscription {
  id: string
  userAgent: string | null
  createdAt: string
}

// ── Memory type badge display config ─────────────────────────
const MEMORY_TYPE_LABELS: Record<string, string> = {
  PERSONAL_FACT: 'Personal Fact',
  COMMUNICATION_PREFERENCE: 'Communication',
  GOAL: 'Goal',
  PREFERENCE: 'Preference',
  INTEREST: 'Interest / Hobby',
  HABIT: 'Habit & Routine',
  IMPORTANT_EVENT: 'Event / Milestone',
  RELATIONSHIP_CONTEXT: 'Relationship',
  EMOTIONAL_PATTERN: 'Pattern',
  EMOTIONAL_INSIGHT: 'Insight',
  FACT: 'Fact / Skill',
  OTHER: 'General',
}

const MEMORY_TYPE_COLORS: Record<string, { bg: string; color: string }> = {
  PERSONAL_FACT: { bg: '#EFF6FF', color: '#1D4ED8' },
  COMMUNICATION_PREFERENCE: { bg: '#EFF6FF', color: '#1D4ED8' },
  GOAL: { bg: '#ECFDF5', color: '#065F46' },
  PREFERENCE: { bg: '#FFFBEB', color: '#92400E' },
  INTEREST: { bg: '#F0FDF4', color: '#166534' },
  HABIT: { bg: '#FEF2F2', color: '#991B1B' },
  IMPORTANT_EVENT: { bg: '#EFF6FF', color: '#1D4ED8' },
  RELATIONSHIP_CONTEXT: { bg: '#FFF7ED', color: '#9A3412' },
  EMOTIONAL_PATTERN: { bg: '#EFF6FF', color: '#1D4ED8' },
  EMOTIONAL_INSIGHT: { bg: '#EFF6FF', color: '#1D4ED8' },
  FACT: { bg: '#F1F5F9', color: '#475569' },
  OTHER: { bg: '#F3F4F6', color: '#6B7280' },
}

function SectionCard({
  children,
  style,
  className,
}: {
  children: React.ReactNode
  style?: React.CSSProperties
  className?: string
}) {
  return (
    <div
      className={`settings-section-card ${className || ''}`}
      style={{
        background: '#fff',
        borderRadius: '16px',
        border: '1px solid #E2E8F0',
        boxShadow: '0 1px 6px rgba(37, 99, 235,0.04)',
        padding: '24px 28px',
        boxSizing: 'border-box',
        ...style,
      }}
    >
      {children}
    </div>
  )
}

function ImportanceStars({ importance }: { importance: number }) {
  return (
    <span style={{ fontSize: '12px', letterSpacing: '1px', color: '#F59E0B' }}>
      {'★'.repeat(Math.min(5, importance))}
      {'☆'.repeat(Math.max(0, 5 - importance))}
    </span>
  )
}

function MemoryTypeBadge({ type }: { type: string }) {
  const colors = MEMORY_TYPE_COLORS[type] ?? MEMORY_TYPE_COLORS.OTHER
  return (
    <span
      style={{
        fontSize: '11px',
        fontWeight: 600,
        color: colors.color,
        background: colors.bg,
        borderRadius: '6px',
        padding: '2px 8px',
        flexShrink: 0,
      }}
    >
      {MEMORY_TYPE_LABELS[type] ?? type}
    </span>
  )
}

// ============================================================
// MAIN SETTINGS COMPONENT
// ============================================================

export default function SettingsPage() {
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  // Tab State: 'notifications' | 'profile' | 'app'
  const [activeTab, setActiveTab] = useState<'notifications' | 'profile' | 'app'>('notifications')

  // Push Notifications hook
  const {
    isSupported: pushSupported,
    isSubscribed: pushSubscribed,
    permission: pushPermission,
    isLoading: pushLoading,
    error: pushError,
    subscribe: handlePushSubscribe,
    unsubscribe: handlePushUnsubscribe,
    sendTestNotification,
  } = usePushNotifications()

  // Notification Preferences State
  const [prefState, setPrefState] = useState<NotificationPreferences>({
    enabled: false,
    wellnessReminders: true,
    moodCheckins: true,
    journalReminders: true,
    personalizedReminders: true,
    accountNotifications: true,
    reminderTime: '09:00',
  })
  const [devices, setDevices] = useState<DeviceSubscription[]>([])
  const [sendingTest, setSendingTest] = useState(false)
  const [testResult, setTestResult] = useState<{ success: boolean; message: string } | null>(null)

  // Profile Decoder State
  const [encodedInput, setEncodedInput] = useState('')
  const [decoding, setDecoding] = useState(false)
  const [previewProfile, setPreviewProfile] = useState<ValidatedProfile | null>(null)
  const [profileError, setProfileError] = useState<string | null>(null)
  const [profileSuccess, setProfileSuccess] = useState<string | null>(null)
  const [savingProfile, setSavingProfile] = useState(false)
  const [copied, setCopied] = useState(false)

  // Memories / Database Profile State
  const [memories, setMemories] = useState<Memory[]>([])
  const [memoriesLoading, setMemoriesLoading] = useState(true)
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const [clearingAll, setClearingAll] = useState(false)
  const [confirmClearAll, setConfirmClearAll] = useState(false)
  // PWA Install state
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null)
  const [pwaInstalled, setPwaInstalled] = useState(false)

  useEffect(() => {
    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault()
      setDeferredPrompt(e)
    }
    const handleAppInstalled = () => {
      setPwaInstalled(true)
      setDeferredPrompt(null)
    }

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt)
    window.addEventListener('appinstalled', handleAppInstalled)

    if (
      window.matchMedia('(display-mode: standalone)').matches ||
      (window.navigator as any).standalone === true
    ) {
      setPwaInstalled(true)
    }

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt)
      window.removeEventListener('appinstalled', handleAppInstalled)
    }
  }, [])

  async function handleInstallPwa() {
    if (!deferredPrompt) return
    deferredPrompt.prompt()
    const { outcome } = await deferredPrompt.userChoice
    if (outcome === 'accepted') {
      setPwaInstalled(true)
    }
    setDeferredPrompt(null)
  }

  // Fetch notification settings
  const fetchNotificationSettings = useCallback(async () => {
    try {
      const res = await fetch('/api/notifications/settings')
      if (!res.ok) return
      const data = await res.json()
      if (data.preferences) {
        setPrefState({
          enabled: data.preferences.enabled ?? false,
          wellnessReminders: data.preferences.wellnessReminders ?? true,
          moodCheckins: data.preferences.moodCheckins ?? true,
          journalReminders: data.preferences.journalReminders ?? true,
          personalizedReminders: data.preferences.personalizedReminders ?? true,
          accountNotifications: data.preferences.accountNotifications ?? true,
          reminderTime: data.preferences.reminderTime ?? '09:00',
        })
      }
      if (data.subscriptions) {
        setDevices(data.subscriptions)
      }
    } catch {
      // ignore
    }
  }, [])

  // Fetch database-backed memories
  const fetchMemories = useCallback(async () => {
    setMemoriesLoading(true)
    try {
      const res = await fetch('/api/memory')
      if (!res.ok) return
      const data = await res.json()
      if (data.success) {
        if (Array.isArray(data.memories)) {
          setMemories(data.memories)
        } else if (data.data && Array.isArray(data.data.memories)) {
          setMemories(data.data.memories)
        } else if (Array.isArray(data.data)) {
          setMemories(data.data)
        }
      }
    } catch (err) {
      console.error('Failed to fetch memories:', err)
    } finally {
      setMemoriesLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchNotificationSettings()
    fetchMemories()
  }, [fetchNotificationSettings, fetchMemories])

  // Update notification preferences
  async function handleUpdatePref(key: keyof NotificationPreferences, value: any) {
    const updated = { ...prefState, [key]: value }
    setPrefState(updated)
    try {
      await fetch('/api/notifications/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updated),
      })
    } catch {
      // ignore
    }
  }

  async function handleSendTest() {
    setSendingTest(true)
    setTestResult(null)
    try {
      const ok = await sendTestNotification()
      if (ok) {
        setTestResult({
          success: true,
          message: 'Test notification sent! Check your notification center.',
        })
      } else {
        setTestResult({
          success: false,
          message: 'Failed to send test. Make sure notifications are allowed and subscribed.',
        })
      }
    } catch {
      setTestResult({
        success: false,
        message: 'Error sending test notification.',
      })
    } finally {
      setSendingTest(false)
    }
  }

  async function handleRemoveDevice(id: string) {
    try {
      await fetch(`/api/notifications/unsubscribe?id=${id}`, { method: 'DELETE' })
      setDevices((prev) => prev.filter((d) => d.id !== id))
    } catch {
      // ignore
    }
  }

  async function handleCopyPrompt() {
    try {
      await navigator.clipboard.writeText(ENCODED_PROMPT)
      setCopied(true)
      setTimeout(() => setCopied(false), 2500)
    } catch {
      // ignore
    }
  }

  // ── Decode and Preview Profile ──────────────────────────────
  async function handleDecodeAndPreview() {
    const trimmed = encodedInput.trim()
    if (!trimmed) {
      setProfileError('Please paste the Caesar +2 encoded response into the box first.')
      if (textareaRef.current) textareaRef.current.focus()
      return
    }

    setDecoding(true)
    setProfileError(null)
    setProfileSuccess(null)

    try {
      const res = await fetch('/api/profile/decode-preview', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ encodedText: trimmed }),
      })
      const data = await res.json()

      if (data.success && data.profile) {
        setPreviewProfile(data.profile)
      } else {
        setProfileError(
          data.error ||
            'Could not decode a valid profile from the pasted text. Make sure you copied the full Caesar +2 response.'
        )
        setPreviewProfile(null)
      }
    } catch {
      setProfileError('Network error while decoding. Please check your connection and try again.')
      setPreviewProfile(null)
    } finally {
      setDecoding(false)
    }
  }

  // ── Save Profile to Database and Verify ─────────────────────
  async function handleConfirmAndSaveProfile() {
    if (!previewProfile) return
    setSavingProfile(true)
    setProfileError(null)
    setProfileSuccess(null)

    try {
      const res = await fetch('/api/profile/import', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ profile: previewProfile }),
      })
      const data = await res.json()

      if (data.success) {
        setProfileSuccess(
          data.message ||
            `Your AI profile has been saved successfully! Synced ${data.total || data.count || 0} attributes into Mitra's memory.`
        )
        setPreviewProfile(null)
        setEncodedInput('')

        // Immediate database refresh & sync
        if (Array.isArray(data.memories)) {
          setMemories(data.memories)
        }
        await fetchMemories()
      } else {
        setProfileError(data.error || 'Failed to save profile.')
      }
    } catch {
      setProfileError('Network error while saving. Please try again.')
    } finally {
      setSavingProfile(false)
    }
  }

  function handleCancelPreview() {
    setPreviewProfile(null)
    setProfileError(null)
  }

  async function deleteMemory(id: string) {
    setDeletingId(id)
    try {
      const res = await fetch(`/api/memory?id=${id}`, { method: 'DELETE' })
      const data = await res.json()
      if (data.success) {
        setMemories((prev) => prev.filter((m) => m.id !== id))
      }
    } catch {
      // ignore
    } finally {
      setDeletingId(null)
    }
  }

  async function clearAll() {
    setClearingAll(true)
    try {
      const res = await fetch('/api/memory?all=true', { method: 'DELETE' })
      const data = await res.json()
      if (data.success) {
        setMemories([])
        setConfirmClearAll(false)
      }
    } catch {
      // ignore
    } finally {
      setClearingAll(false)
    }
  }

  // Group memories by category
  const grouped = memories.reduce<Record<string, Memory[]>>((acc, m) => {
    const key = m.memoryType
    if (!acc[key]) acc[key] = []
    acc[key].push(m)
    return acc
  }, {})

  const groupOrder = [
    'PERSONAL_FACT',
    'COMMUNICATION_PREFERENCE',
    'GOAL',
    'PREFERENCE',
    'INTEREST',
    'HABIT',
    'IMPORTANT_EVENT',
    'RELATIONSHIP_CONTEXT',
    'EMOTIONAL_PATTERN',
    'EMOTIONAL_INSIGHT',
    'FACT',
    'OTHER',
  ]
  const orderedGroups = [
    ...groupOrder.filter((k) => grouped[k]),
    ...Object.keys(grouped).filter((k) => !groupOrder.includes(k)),
  ]

  return (
    <div
      style={{
        minHeight: '100vh',
        background: '#F8FAFC',
        paddingTop: 'max(16px, env(safe-area-inset-top, 0px))',
        paddingLeft: 'max(14px, calc(env(safe-area-inset-left, 0px) + 14px))',
        paddingRight: 'max(14px, calc(env(safe-area-inset-right, 0px) + 14px))',
        paddingBottom: 'max(40px, calc(env(safe-area-inset-bottom, 0px) + 32px))',
        boxSizing: 'border-box',
      }}
      className="settings-page-root"
    >
      <div style={{ maxWidth: '960px', margin: '0 auto', width: '100%', boxSizing: 'border-box' }}>
        {/* ── Page Header ── */}
        <div style={{ marginBottom: '20px' }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: '12px',
              marginBottom: '6px',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              
              <div>
                <h1
                  style={{
                    fontSize: '20px',
                    fontWeight: 700,
                    color: '#0F172A',
                    margin: 0,
                    lineHeight: 1.2,
                  }}
                >
                  Settings & Preferences
                </h1>
                <p
                  style={{
                    fontSize: '12.5px',
                    color: '#6B7280',
                    margin: 0,
                    marginTop: '2px',
                  }}
                >
                  Manage push notifications, app installation, and AI memory profile.
                </p>
              </div>
            </div>

          </div>

          {/* ── Tabs Navigation ── */}
          <div
            style={{
              display: 'flex',
              gap: '4px',
              marginTop: '16px',
              background: '#E2E8F0',
              padding: '4px',
              borderRadius: '12px',
              width: '100%',
              maxWidth: '100%',
              overflowX: 'auto',
              WebkitOverflowScrolling: 'touch',
              boxSizing: 'border-box',
            }}
            className="no-scrollbar"
          >
            <button
              onClick={() => setActiveTab('notifications')}
              style={{
                flex: 1,
                minWidth: '110px',
                padding: '8px 12px',
                borderRadius: '9px',
                border: 'none',
                background: activeTab === 'notifications' ? '#fff' : 'transparent',
                color: activeTab === 'notifications' ? '#2563EB' : '#6B7280',
                fontWeight: activeTab === 'notifications' ? 600 : 500,
                fontSize: '12.5px',
                cursor: 'pointer',
                boxShadow:
                  activeTab === 'notifications' ? '0 2px 8px rgba(37, 99, 235,0.08)' : 'none',
                transition: 'all 150ms',
                fontFamily: 'inherit',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '6px',
                whiteSpace: 'nowrap',
              }}
            >
              Notifications
            </button>
            <button
              onClick={() => setActiveTab('profile')}
              style={{
                flex: 1,
                minWidth: '130px',
                padding: '8px 12px',
                borderRadius: '9px',
                border: 'none',
                background: activeTab === 'profile' ? '#fff' : 'transparent',
                color: activeTab === 'profile' ? '#2563EB' : '#6B7280',
                fontWeight: activeTab === 'profile' ? 600 : 500,
                fontSize: '12.5px',
                cursor: 'pointer',
                boxShadow: activeTab === 'profile' ? '0 2px 8px rgba(37, 99, 235,0.08)' : 'none',
                transition: 'all 150ms',
                fontFamily: 'inherit',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '6px',
                whiteSpace: 'nowrap',
              }}
            >
              AI Profile & Memory
            </button>
            <button
              onClick={() => setActiveTab('app')}
              style={{
                flex: 1,
                minWidth: '100px',
                padding: '8px 12px',
                borderRadius: '9px',
                border: 'none',
                background: activeTab === 'app' ? '#fff' : 'transparent',
                color: activeTab === 'app' ? '#2563EB' : '#6B7280',
                fontWeight: activeTab === 'app' ? 600 : 500,
                fontSize: '12.5px',
                cursor: 'pointer',
                boxShadow: activeTab === 'app' ? '0 2px 8px rgba(37, 99, 235,0.08)' : 'none',
                transition: 'all 150ms',
                fontFamily: 'inherit',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '6px',
                whiteSpace: 'nowrap',
              }}
            >
              PWA App
            </button>
          </div>
        </div>

        {/* ══════════════════════════════════════════════════════
            TAB 1: PUSH NOTIFICATIONS
           ══════════════════════════════════════════════════════ */}
        {activeTab === 'notifications' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <SectionCard>
              <div style={{ marginBottom: '16px' }}>
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    marginBottom: '4px',
                  }}
                >
                  <span style={{ fontSize: '18px' }}></span>
                  <h2 style={{ fontSize: '17px', fontWeight: 700, color: '#0F172A', margin: 0 }}>
                    Push Notifications
                  </h2>
                </div>
                <p style={{ fontSize: '13px', color: '#6B7280', margin: '0 0 10px', lineHeight: 1.5 }}>
                  Receive gentle reminders and motivational check-ins from Mitra.
                </p>

                {/* Status Indicator */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '14px' }}>
                  <span style={{ fontSize: '12.5px', fontWeight: 600, color: '#4B5563' }}>Status:</span>
                  <span
                    style={{
                      fontSize: '11.5px',
                      fontWeight: 600,
                      padding: '3px 9px',
                      borderRadius: '8px',
                      background:
                        pushSubscribed && pushPermission === 'granted'
                          ? '#ECFDF5'
                          : pushPermission === 'denied'
                          ? '#FFF1F2'
                          : '#F3F4F6',
                      color:
                        pushSubscribed && pushPermission === 'granted'
                          ? '#059669'
                          : pushPermission === 'denied'
                          ? '#BE123C'
                          : '#6B7280',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '4px',
                    }}
                  >
                    {pushSubscribed && pushPermission === 'granted'
                      ? '● Notifications enabled'
                      : pushPermission === 'denied'
                      ? '● Blocked in browser settings'
                      : pushPermission === 'unsupported'
                      ? "○ Push notifications aren't supported on this device/browser."
                      : '○ Notifications disabled'}
                  </span>
                </div>
              </div>

              {/* Main Actions Area */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {pushPermission === 'unsupported' ? (
                  <div
                    style={{
                      padding: '12px 14px',
                      borderRadius: '10px',
                      background: '#F9FAFB',
                      border: '1px solid #E5E7EB',
                      fontSize: '12.5px',
                      color: '#6B7280',
                      lineHeight: 1.5,
                    }}
                  >
                    Push notifications aren&apos;t supported on this device/browser. If using iPhone, try adding Mitra to your Home Screen as an installed app.
                  </div>
                ) : pushPermission === 'denied' ? (
                  <div
                    style={{
                      padding: '12px 14px',
                      borderRadius: '10px',
                      background: '#FFF1F2',
                      border: '1px solid #FECDD3',
                      fontSize: '12.5px',
                      color: '#9B1C1C',
                      lineHeight: 1.5,
                    }}
                  >
                    Notifications are blocked in your browser settings. To enable them, please tap the lock/settings icon in your address bar and allow notifications for this site.
                  </div>
                ) : (
                  <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '10px' }}>
                    {pushSubscribed && pushPermission === 'granted' ? (
                      <button
                        onClick={handleSendTest}
                        disabled={sendingTest}
                        style={{
                          padding: '10px 20px',
                          background: '#2563EB',
                          color: '#FFFFFF',
                          border: 'none',
                          borderRadius: '10px',
                          fontSize: '13.5px',
                          fontWeight: 600,
                          cursor: sendingTest ? 'not-allowed' : 'pointer',
                          boxShadow: '0 3px 12px rgba(37, 99, 235,0.25)',
                          fontFamily: 'inherit',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '8px',
                          transition: 'opacity 150ms ease',
                          opacity: sendingTest ? 0.75 : 1,
                        }}
                      >
                        <span>�</span>
                        <span>{sendingTest ? 'Sending test notification…' : 'Send Test Notification'}</span>
                      </button>
                    ) : (
                      <button
                        onClick={async () => {
                          const ok = await handlePushSubscribe()
                          if (ok) {
                            fetchNotificationSettings()
                          }
                        }}
                        disabled={pushLoading}
                        style={{
                          padding: '10px 20px',
                          background: '#2563EB',
                          color: '#FFFFFF',
                          border: 'none',
                          borderRadius: '10px',
                          fontSize: '13.5px',
                          fontWeight: 600,
                          cursor: pushLoading ? 'not-allowed' : 'pointer',
                          boxShadow: '0 3px 12px rgba(37, 99, 235,0.25)',
                          fontFamily: 'inherit',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '8px',
                          opacity: pushLoading ? 0.75 : 1,
                        }}
                      >
                        <span>{pushLoading ? 'Enabling…' : 'Enable Push Notifications'}</span>
                      </button>
                    )}

                    {pushSubscribed && (
                      <button
                        onClick={async () => {
                          const ok = await handlePushUnsubscribe()
                          if (ok) {
                            fetchNotificationSettings()
                          }
                        }}
                        disabled={pushLoading}
                        style={{
                          padding: '10px 16px',
                          background: '#FFFFFF',
                          color: '#EF4444',
                          border: '1px solid #FECDD3',
                          borderRadius: '10px',
                          fontSize: '13px',
                          fontWeight: 600,
                          cursor: pushLoading ? 'not-allowed' : 'pointer',
                          fontFamily: 'inherit',
                        }}
                      >
                        Disable on this device
                      </button>
                    )}
                  </div>
                )}

                <div style={{ fontSize: '12px', color: '#9CA3AF', marginTop: '2px' }}>
                  You can turn notifications off anytime.
                </div>

                {pushError && (
                  <div
                    style={{
                      marginTop: '4px',
                      padding: '10px 14px',
                      borderRadius: '9px',
                      background: '#FFF1F2',
                      border: '1px solid #FECDD3',
                      fontSize: '12.5px',
                      color: '#9B1C1C',
                    }}
                  >
                    {pushError}
                  </div>
                )}

                {testResult && (
                  <div
                    style={{
                      marginTop: '4px',
                      padding: '10px 14px',
                      borderRadius: '10px',
                      background: testResult.success ? '#ECFDF5' : '#FFF1F2',
                      border: `1px solid ${testResult.success ? '#A7F3D0' : '#FECDD3'}`,
                      fontSize: '12.5px',
                      fontWeight: 500,
                      color: testResult.success ? '#065F46' : '#9B1C1C',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                    }}
                  >
                    <span>{testResult.success ? '✓' : ''}</span>
                    <span>{testResult.message}</span>
                  </div>
                )}
              </div>
            </SectionCard>

            {/* Category Preferences */}
            <SectionCard>
              <div style={{ marginBottom: '12px' }}>
                <h2 style={{ fontSize: '16px', fontWeight: 700, color: '#0F172A', margin: '0 0 2px' }}>
                  Notification Categories
                </h2>
                <p style={{ fontSize: '12.5px', color: '#6B7280', margin: 0 }}>
                  Choose which types of check-ins you wish to receive.
                </p>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {[
                  {
                    key: 'wellnessReminders',
                    label: '🌿 Wellness Check-ins',
                    desc: 'Daily gentle reminders to pause, breathe, and reset.',
                  },
                  {
                    key: 'moodCheckins',
                    label: '� Mood Tracker Reminders',
                    desc: 'Prompts to record how you are feeling throughout the week.',
                  },
                  {
                    key: 'journalReminders',
                    label: '� Reflection & Journaling Prompts',
                    desc: 'Thoughtful evening questions to help process your thoughts.',
                  },
                  {
                    key: 'personalizedReminders',
                    label: '� Personalized Mitra Thoughts',
                    desc: 'Follow-ups based on important goals and events you discussed.',
                  },
                  {
                    key: 'accountNotifications',
                    label: 'Account & Security Updates',
                    desc: 'Important notices regarding your account and companion profile.',
                  },
                ].map((item) => (
                  <label
                    key={item.key}
                    style={{
                      display: 'flex',
                      alignItems: 'flex-start',
                      gap: '12px',
                      padding: '10px 12px',
                      borderRadius: '10px',
                      background: '#F8FAFC',
                      border: '1px solid #E2E8F0',
                      cursor: 'pointer',
                    }}
                  >
                    <input
                      type="checkbox"
                      checked={Boolean(prefState[item.key as keyof NotificationPreferences])}
                      onChange={(e) =>
                        handleUpdatePref(item.key as keyof NotificationPreferences, e.target.checked)
                      }
                      style={{ marginTop: '3px', accentColor: '#2563EB', width: '16px', height: '16px' }}
                    />
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: '13px', fontWeight: 600, color: '#0F172A' }}>
                        {item.label}
                      </div>
                      <div style={{ fontSize: '11.5px', color: '#6B7280', marginTop: '1px' }}>
                        {item.desc}
                      </div>
                    </div>
                  </label>
                ))}
              </div>
            </SectionCard>

            {/* Connected Devices */}
            {devices.length > 0 && (
              <SectionCard>
                <div style={{ marginBottom: '10px' }}>
                  <h2 style={{ fontSize: '16px', fontWeight: 700, color: '#0F172A', margin: '0 0 2px' }}>
                    Connected Devices ({devices.length})
                  </h2>
                  <p style={{ fontSize: '12.5px', color: '#6B7280', margin: 0 }}>
                    Push notifications are active on the following browsers/devices.
                  </p>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {devices.map((d) => (
                    <div
                      key={d.id}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        padding: '10px 12px',
                        borderRadius: '9px',
                        background: '#FAFAFE',
                        border: '1px solid #E2E8F0',
                        gap: '8px',
                      }}
                    >
                      <div style={{ minWidth: 0, flex: 1 }}>
                        <div
                          style={{
                            fontSize: '12.5px',
                            fontWeight: 600,
                            color: '#0F172A',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            whiteSpace: 'nowrap',
                          }}
                        >
                          {d.userAgent ? d.userAgent.slice(0, 45) : 'Registered Device'}
                        </div>
                        <div style={{ fontSize: '11px', color: '#9CA3AF' }}>
                          Registered on {new Date(d.createdAt).toLocaleDateString()}
                        </div>
                      </div>
                      <button
                        onClick={() => handleRemoveDevice(d.id)}
                        style={{
                          padding: '4px 10px',
                          background: 'transparent',
                          border: '1px solid #FECDD3',
                          borderRadius: '6px',
                          color: '#EF4444',
                          fontSize: '11.5px',
                          cursor: 'pointer',
                          flexShrink: 0,
                        }}
                      >
                        Remove
                      </button>
                    </div>
                  ))}
                </div>
              </SectionCard>
            )}
          </div>
        )}

        {/* ══════════════════════════════════════════════════════
            TAB 2: PWA APP INSTALLATION
           ══════════════════════════════════════════════════════ */}
        {activeTab === 'app' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <SectionCard>
              <div style={{ display: 'flex', alignItems: 'center', gap: '14px', marginBottom: '14px' }}>
                <div
                  style={{
                    width: '46px',
                    height: '46px',
                    borderRadius: '13px',
                    background: '#2563EB',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '24px',
                    flexShrink: 0,
                  }}
                >
                  </div>
                <div>
                  <h2 style={{ fontSize: '17px', fontWeight: 700, color: '#0F172A', margin: 0 }}>
                    Install Mitra as an App
                  </h2>
                  <p style={{ fontSize: '12.5px', color: '#6B7280', margin: '2px 0 0' }}>
                    Enjoy a full-screen mobile app experience with fast loading and offline support.
                  </p>
                </div>
              </div>

              {pwaInstalled ? (
                <div
                  style={{
                    padding: '12px 14px',
                    borderRadius: '10px',
                    background: '#ECFDF5',
                    border: '1px solid #A7F3D0',
                    color: '#065F46',
                    fontSize: '13px',
                    fontWeight: 500,
                  }}
                >
                  ✓ Mitra is installed on your device.
                </div>
              ) : deferredPrompt ? (
                <div>
                  <button
                    onClick={handleInstallPwa}
                    style={{
                      padding: '11px 22px',
                      background: '#2563EB',
                      color: '#fff',
                      border: 'none',
                      borderRadius: '10px',
                      fontSize: '13.5px',
                      fontWeight: 600,
                      cursor: 'pointer',
                      boxShadow: '0 3px 12px rgba(37, 99, 235,0.3)',
                    }}
                  >
                    Install App Now
                  </button>
                </div>
              ) : (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '10px', marginTop: '10px' }}>
                  <div style={{ padding: '12px', borderRadius: '10px', background: '#F8FAFC', border: '1px solid #E2E8F0' }}>
                    <div style={{ fontWeight: 700, fontSize: '13px', color: '#0F172A', marginBottom: '4px' }}>
                      🍏 iOS (Safari)
                    </div>
                    <div style={{ fontSize: '12px', color: '#6B7280', lineHeight: 1.5 }}>
                      Tap the <strong>Share</strong> icon in Safari, scroll down and select <strong>&quot;Add to Home Screen&quot;</strong>.
                    </div>
                  </div>
                  <div style={{ padding: '12px', borderRadius: '10px', background: '#F8FAFC', border: '1px solid #E2E8F0' }}>
                    <div style={{ fontWeight: 700, fontSize: '13px', color: '#0F172A', marginBottom: '4px' }}>
                      � Android (Chrome)
                    </div>
                    <div style={{ fontSize: '12px', color: '#6B7280', lineHeight: 1.5 }}>
                      Tap the <strong>⋮ Menu</strong> icon in Chrome and select <strong>&quot;Install app&quot;</strong> or <strong>&quot;Add to Home screen&quot;</strong>.
                    </div>
                  </div>
                </div>
              )}
            </SectionCard>
          </div>
        )}

        {/* ══════════════════════════════════════════════════════
            TAB 3: AI PROFILE & MEMORY (CAESAR +2 WORKFLOW)
           ══════════════════════════════════════════════════════ */}
        {activeTab === 'profile' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            {/* Step 1: Generate Profile with AI */}
            <SectionCard>
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: '12px', marginBottom: '12px' }}>
                <div
                  style={{
                    width: '28px',
                    height: '28px',
                    borderRadius: '50%',
                    background: '#2563EB',
                    color: '#fff',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontWeight: 700,
                    fontSize: '13px',
                    flexShrink: 0,
                  }}
                >
                  1
                </div>
                <div>
                  <h2 style={{ fontSize: '16px', fontWeight: 700, color: '#0F172A', margin: '0 0 2px' }}>
                    Generate Profile with AI
                  </h2>
                  <p style={{ fontSize: '12.5px', color: '#6B7280', margin: 0, lineHeight: 1.5 }}>
                    Copy the Caesar +2 prompt below and paste into ChatGPT, Gemini, or Claude. The AI will output a structured profile based only on voluntary context.
                  </p>
                </div>
              </div>

              <div style={{ position: 'relative' }}>
                <div
                  style={{
                    background: '#F7F6FF',
                    border: '1.5px solid #DDD9FF',
                    borderRadius: '10px',
                    padding: '12px 14px',
                    fontFamily: 'monospace',
                    fontSize: '11.5px',
                    color: '#4B4890',
                    lineHeight: 1.65,
                    userSelect: 'text',
                    whiteSpace: 'pre-wrap',
                    wordBreak: 'break-word',
                    minHeight: '80px',
                    maxHeight: '130px',
                    overflowY: 'auto',
                    boxSizing: 'border-box',
                  }}
                >
                  {ENCODED_PROMPT}
                </div>
                <button
                  id="copy-prompt-btn"
                  onClick={handleCopyPrompt}
                  style={{
                    position: 'absolute',
                    top: '8px',
                    right: '8px',
                    padding: '5px 12px',
                    background: copied ? '#ECFDF5' : '#2563EB',
                    color: copied ? '#059669' : '#fff',
                    border: 'none',
                    borderRadius: '7px',
                    fontSize: '11.5px',
                    fontWeight: 600,
                    cursor: 'pointer',
                    fontFamily: 'inherit',
                    boxShadow: '0 2px 6px rgba(0,0,0,0.15)',
                  }}
                >
                  {copied ? '✓ Copied!' : 'Copy Prompt'}
                </button>
              </div>
            </SectionCard>

            {/* Step 2: Paste & Decode Profile */}
            <SectionCard>
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: '12px', marginBottom: '12px' }}>
                <div
                  style={{
                    width: '28px',
                    height: '28px',
                    borderRadius: '50%',
                    background: '#2563EB',
                    color: '#fff',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontWeight: 700,
                    fontSize: '13px',
                    flexShrink: 0,
                  }}
                >
                  2
                </div>
                <div>
                  <h2 style={{ fontSize: '16px', fontWeight: 700, color: '#0F172A', margin: '0 0 2px' }}>
                    Paste & Decode Profile
                  </h2>
                  <p style={{ fontSize: '12.5px', color: '#6B7280', margin: 0, lineHeight: 1.5 }}>
                    Paste the Caesar +2 encoded response below and click Decode & Preview.
                  </p>
                </div>
              </div>

              <textarea
                ref={textareaRef}
                id="profile-encoded-textarea"
                value={encodedInput}
                onChange={(e) => {
                  setEncodedInput(e.target.value)
                  setProfileError(null)
                  setProfileSuccess(null)
                }}
                placeholder={`Paste the encoded response here...\n\nExample:\n{\n  "pcog": "Cjucp",\n  "qeewrcvkqp": "Uqhvyctg Gpikpggt"\n}`}
                style={{
                  width: '100%',
                  minHeight: '120px',
                  padding: '12px 14px',
                  borderRadius: '10px',
                  border: '1.5px solid #DDD9FF',
                  background: '#FAFAFE',
                  fontSize: '12.5px',
                  fontFamily: 'monospace',
                  color: '#0F172A',
                  lineHeight: 1.6,
                  resize: 'vertical',
                  outline: 'none',
                  boxSizing: 'border-box',
                }}
              />

              {profileError && (
                <div
                  style={{
                    marginTop: '10px',
                    padding: '10px 14px',
                    borderRadius: '8px',
                    background: '#FFF1F2',
                    border: '1px solid #FECDD3',
                    color: '#9B1C1C',
                    fontSize: '12.5px',
                    lineHeight: 1.45,
                  }}
                >
                  ❌ {profileError}
                </div>
              )}

              {profileSuccess && (
                <div
                  style={{
                    marginTop: '10px',
                    padding: '10px 14px',
                    borderRadius: '8px',
                    background: '#ECFDF5',
                    border: '1px solid #A7F3D0',
                    color: '#065F46',
                    fontSize: '12.5px',
                    fontWeight: 500,
                  }}
                >
                  {profileSuccess}
                </div>
              )}

              {!previewProfile && (
                <div style={{ marginTop: '12px', display: 'flex', justifyContent: 'flex-end' }}>
                  <button
                    id="decode-preview-btn"
                    onClick={handleDecodeAndPreview}
                    disabled={decoding}
                    style={{
                      width: '100%',
                      maxWidth: '220px',
                      padding: '10px 20px',
                      background: decoding
                        ? '#E2E8F0'
                        : '#2563EB',
                      color: decoding ? '#9CA3AF' : '#ffffff',
                      border: 'none',
                      borderRadius: '9px',
                      fontSize: '13px',
                      fontWeight: 600,
                      cursor: decoding ? 'not-allowed' : 'pointer',
                      boxShadow: decoding ? 'none' : '0 3px 12px rgba(37, 99, 235,0.3)',
                      fontFamily: 'inherit',
                      textAlign: 'center',
                    }}
                  >
                    {decoding ? 'Decoding…' : 'Decode & Preview'}
                  </button>
                </div>
              )}
            </SectionCard>

            {/* Step 3: Decoded Profile Preview */}
            {previewProfile && (
              <SectionCard style={{ border: '2px solid #BFDBFE', background: '#FFFFFF' }}>
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    flexWrap: 'wrap',
                    gap: '8px',
                    marginBottom: '12px',
                    paddingBottom: '10px',
                    borderBottom: '1px solid #E2E8F0',
                  }}
                >
                  <div>
                    <h2 style={{ fontSize: '16px', fontWeight: 700, color: '#0F172A', margin: 0 }}>
                      Profile Preview (Decoded)
                    </h2>
                    <p style={{ fontSize: '12px', color: '#6B7280', margin: '2px 0 0' }}>
                      Review your AI profile before saving. Only information included in this profile will be stored.
                    </p>
                  </div>
                  <span
                    style={{
                      fontSize: '11px',
                      fontWeight: 600,
                      color: '#059669',
                      background: '#ECFDF5',
                      padding: '3px 8px',
                      borderRadius: '6px',
                    }}
                  >
                    Decoded Valid JSON
                  </span>
                </div>

                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
                    gap: '10px',
                  }}
                >
                  {previewProfile.name && (
                    <div style={{ fontSize: '12.5px', background: '#F8FAFC', padding: '8px 10px', borderRadius: '8px' }}>
                      <strong style={{ color: '#2563EB' }}>Name:</strong> {previewProfile.name}
                    </div>
                  )}
                  {previewProfile.pronouns && (
                    <div style={{ fontSize: '12.5px', background: '#F8FAFC', padding: '8px 10px', borderRadius: '8px' }}>
                      <strong style={{ color: '#2563EB' }}>Pronouns:</strong> {previewProfile.pronouns}
                    </div>
                  )}
                  {previewProfile.occupation && (
                    <div style={{ fontSize: '12.5px', background: '#F8FAFC', padding: '8px 10px', borderRadius: '8px' }}>
                      <strong style={{ color: '#2563EB' }}>Occupation / Education:</strong> {previewProfile.occupation}
                    </div>
                  )}
                  {previewProfile.location && (
                    <div style={{ fontSize: '12.5px', background: '#F8FAFC', padding: '8px 10px', borderRadius: '8px' }}>
                      <strong style={{ color: '#2563EB' }}>Location:</strong> {previewProfile.location}
                    </div>
                  )}
                  {previewProfile.communication_style && (
                    <div style={{ fontSize: '12.5px', background: '#F8FAFC', padding: '8px 10px', borderRadius: '8px' }}>
                      <strong style={{ color: '#2563EB' }}>Communication Style:</strong> {previewProfile.communication_style}
                    </div>
                  )}
                  {previewProfile.goals && previewProfile.goals.length > 0 && (
                    <div style={{ fontSize: '12.5px', background: '#F8FAFC', padding: '8px 10px', borderRadius: '8px', gridColumn: '1 / -1' }}>
                      <strong style={{ color: '#2563EB' }}>Goals & Aspirations:</strong> {previewProfile.goals.join(', ')}
                    </div>
                  )}
                  {previewProfile.hobbies && previewProfile.hobbies.length > 0 && (
                    <div style={{ fontSize: '12.5px', background: '#F8FAFC', padding: '8px 10px', borderRadius: '8px', gridColumn: '1 / -1' }}>
                      <strong style={{ color: '#2563EB' }}>Hobbies & Interests:</strong> {previewProfile.hobbies.join(', ')}
                    </div>
                  )}
                  {previewProfile.preferences && Object.keys(previewProfile.preferences).length > 0 && (
                    <div style={{ fontSize: '12.5px', background: '#F8FAFC', padding: '8px 10px', borderRadius: '8px', gridColumn: '1 / -1' }}>
                      <strong style={{ color: '#2563EB' }}>Preferences (Likes/Dislikes):</strong>{' '}
                      {Object.entries(previewProfile.preferences)
                        .map(([k, v]) => `${k}: ${v}`)
                        .join(' • ')}
                    </div>
                  )}
                  {previewProfile.important_people && Object.keys(previewProfile.important_people).length > 0 && (
                    <div style={{ fontSize: '12.5px', background: '#F8FAFC', padding: '8px 10px', borderRadius: '8px', gridColumn: '1 / -1' }}>
                      <strong style={{ color: '#2563EB' }}>Important People & Relationships:</strong>{' '}
                      {Object.entries(previewProfile.important_people)
                        .map(([k, v]) => `${k}: ${v}`)
                        .join(' • ')}
                    </div>
                  )}
                  {previewProfile.habits && previewProfile.habits.length > 0 && (
                    <div style={{ fontSize: '12.5px', background: '#F8FAFC', padding: '8px 10px', borderRadius: '8px', gridColumn: '1 / -1' }}>
                      <strong style={{ color: '#2563EB' }}>Habits & Routines:</strong> {previewProfile.habits.join(', ')}
                    </div>
                  )}
                  {previewProfile.important_events && previewProfile.important_events.length > 0 && (
                    <div style={{ fontSize: '12.5px', background: '#F8FAFC', padding: '8px 10px', borderRadius: '8px', gridColumn: '1 / -1' }}>
                      <strong style={{ color: '#2563EB' }}>Upcoming Events & Milestones:</strong> {previewProfile.important_events.join(', ')}
                    </div>
                  )}
                  {previewProfile.projects_and_skills && previewProfile.projects_and_skills.length > 0 && (
                    <div style={{ fontSize: '12.5px', background: '#F8FAFC', padding: '8px 10px', borderRadius: '8px', gridColumn: '1 / -1' }}>
                      <strong style={{ color: '#2563EB' }}>Projects & Skills:</strong> {previewProfile.projects_and_skills.join(', ')}
                    </div>
                  )}
                </div>

                <div
                  style={{
                    marginTop: '16px',
                    display: 'flex',
                    justifyContent: 'flex-end',
                    flexWrap: 'wrap',
                    gap: '10px',
                  }}
                >
                  <button
                    onClick={handleCancelPreview}
                    style={{
                      padding: '8px 16px',
                      background: 'transparent',
                      border: '1px solid #DDD9FF',
                      borderRadius: '8px',
                      color: '#6B7280',
                      fontSize: '12.5px',
                      cursor: 'pointer',
                    }}
                  >
                    Cancel
                  </button>
                  <button
                    id="save-profile-btn"
                    onClick={handleConfirmAndSaveProfile}
                    disabled={savingProfile}
                    style={{
                      padding: '8px 20px',
                      background: '#2563EB',
                      color: '#fff',
                      border: 'none',
                      borderRadius: '8px',
                      fontSize: '12.5px',
                      fontWeight: 600,
                      cursor: savingProfile ? 'not-allowed' : 'pointer',
                      opacity: savingProfile ? 0.75 : 1,
                    }}
                  >
                    {savingProfile ? 'Saving to Mitra…' : 'Save Profile'}
                  </button>
                </div>
              </SectionCard>
            )}

            {/* What Mitra Knows About You */}
            <div style={{ marginTop: '10px' }}>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  flexWrap: 'wrap',
                  gap: '8px',
                  marginBottom: '12px',
                }}
              >
                <div>
                  <h2 style={{ fontSize: '17px', fontWeight: 700, color: '#0F172A', margin: 0 }}>
                    What Mitra Knows About You
                  </h2>
                  <p style={{ fontSize: '12.5px', color: '#6B7280', margin: '2px 0 0' }}>
                    {memoriesLoading
                      ? 'Loading memories from Mitra database…'
                      : memories.length > 0
                      ? `${memories.length} attributes stored in memory.`
                      : 'No memories stored yet.'}
                  </p>
                </div>
                <button
                  onClick={fetchMemories}
                  disabled={memoriesLoading}
                  style={{
                    padding: '5px 12px',
                    background: 'transparent',
                    border: '1px solid #DDD9FF',
                    borderRadius: '7px',
                    color: '#2563EB',
                    fontSize: '12px',
                    fontWeight: 600,
                    cursor: 'pointer',
                    opacity: memoriesLoading ? 0.6 : 1,
                  }}
                >
                  {memoriesLoading ? 'Loading…' : 'Refresh'}
                </button>
              </div>

              {memoriesLoading && memories.length === 0 ? (
                <SectionCard style={{ padding: '24px', textAlign: 'center' }}>
                  <div style={{ color: '#2563EB', fontSize: '13px', fontWeight: 500 }}>
                    ⏳ Loading your memories from database…
                  </div>
                </SectionCard>
              ) : memories.length === 0 ? (
                <SectionCard style={{ padding: '24px', textAlign: 'center' }}>
                  <div style={{ color: '#9CA3AF', fontSize: '13px' }}>
                    No memories stored yet. Import your AI profile above to personalize Mitra!
                  </div>
                </SectionCard>
              ) : (
                orderedGroups.map((groupKey) => {
                  const group = grouped[groupKey]
                  return (
                    <SectionCard key={groupKey} style={{ marginBottom: '10px', padding: '14px 16px' }}>
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '8px',
                          marginBottom: '10px',
                        }}
                      >
                        <MemoryTypeBadge type={groupKey} />
                        <span style={{ fontSize: '11.5px', color: '#9CA3AF' }}>({group.length})</span>
                      </div>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                        {group.map((mem) => (
                          <div
                            key={mem.id}
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'space-between',
                              padding: '8px 10px',
                              borderRadius: '8px',
                              background: '#F8FAFC',
                              fontSize: '12.5px',
                              gap: '8px',
                            }}
                          >
                            <span
                              style={{
                                color: '#0F172A',
                                flex: 1,
                                wordBreak: 'break-word',
                              }}
                            >
                              {mem.content}
                            </span>
                            <div
                              style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: '8px',
                                flexShrink: 0,
                              }}
                            >
                              <ImportanceStars importance={mem.importance} />
                              <button
                                onClick={() => deleteMemory(mem.id)}
                                disabled={deletingId === mem.id}
                                style={{
                                  background: 'transparent',
                                  border: 'none',
                                  cursor: 'pointer',
                                  color: '#EF4444',
                                  fontSize: '13px',
                                  padding: '2px',
                                }}
                                aria-label="Delete memory"
                              >
                                </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </SectionCard>
                  )
                })
              )}

              {memories.length > 0 && (
                <div
                  style={{
                    marginTop: '14px',
                    padding: '14px 16px',
                    background: '#FFF5F5',
                    borderRadius: '12px',
                    border: '1px solid #FED7D7',
                  }}
                >
                  <div
                    style={{
                      fontSize: '13px',
                      fontWeight: 700,
                      color: '#9B1C1C',
                      marginBottom: '3px',
                    }}
                  >
                    Danger Zone
                  </div>
                  <div style={{ fontSize: '12px', color: '#C53030', marginBottom: '10px' }}>
                    Permanently delete all stored memories and personal profile data.
                  </div>
                  {!confirmClearAll ? (
                    <button
                      onClick={() => setConfirmClearAll(true)}
                      style={{
                        padding: '6px 14px',
                        background: 'transparent',
                        border: '1px solid #EF4444',
                        borderRadius: '8px',
                        color: '#EF4444',
                        fontSize: '12px',
                        fontWeight: 600,
                        cursor: 'pointer',
                      }}
                    >
                      Clear All Memories
                    </button>
                  ) : (
                    <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' }}>
                      <button
                        onClick={clearAll}
                        disabled={clearingAll}
                        style={{
                          padding: '6px 14px',
                          background: '#EF4444',
                          border: 'none',
                          borderRadius: '8px',
                          color: '#fff',
                          fontSize: '12px',
                          fontWeight: 600,
                          cursor: clearingAll ? 'not-allowed' : 'pointer',
                        }}
                      >
                        {clearingAll ? 'Clearing…' : 'Yes, Delete All'}
                      </button>
                      <button
                        onClick={() => setConfirmClearAll(false)}
                        style={{
                          padding: '6px 12px',
                          background: 'transparent',
                          border: '1px solid #DDD9FF',
                          borderRadius: '8px',
                          color: '#6B7280',
                          fontSize: '12px',
                          cursor: 'pointer',
                        }}
                      >
                        Cancel
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        )}

        {/* ── Account & Session Section (Always Visible) ── */}
        <div style={{ marginTop: '20px' }}>
        </div>
      </div>

      {/* ── Mobile Responsive Styles ── */}
      <style>{`
        @media (max-width: 640px) {
          .settings-section-card {
            padding: 16px 14px !important;
            border-radius: 14px !important;
          }
          .settings-page-root {
            padding-left: max(10px, env(safe-area-inset-left, 0px)) !important;
            padding-right: max(10px, env(safe-area-inset-right, 0px)) !important;
          }
        }
        .no-scrollbar::-webkit-scrollbar {
          display: none !important;
          width: 0 !important;
          height: 0 !important;
        }
        .no-scrollbar {
          -ms-overflow-style: none !important;
          scrollbar-width: none !important;
        }
      `}</style>
    </div>
  )
}

