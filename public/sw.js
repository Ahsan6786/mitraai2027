// ============================================================
// MITRA AI 2.0 — Production-Grade Service Worker
// Purpose: Push Notifications, Notification Actions & PWA Lifecycle
// Deployment Strategy: ZERO-STALE-CACHE (Network-First / Bypass)
// ============================================================

const SW_VERSION = 'mitra-sw-v2.0.0'

// ── 1. Install Event: Instantly skip waiting to pick up new deploys ──
self.addEventListener('install', (event) => {
  // Activate new service worker immediately without waiting for old tabs to close
  self.skipWaiting()
})

// ── 2. Activate Event: Claim clients & purge any stale cache versions ──
self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      // Clean up any legacy or obsolete cache stores
      const cacheKeys = await caches.keys()
      await Promise.all(
        cacheKeys.map((key) => {
          if (key !== SW_VERSION) {
            return caches.delete(key)
          }
        })
      )
      // Take immediate control of all open client tabs
      await self.clients.claim()
    })()
  )
})

// ── 3. Fetch Event: Deployment-Safe Strategy ──────────────────
// CRITICAL RULE:
// - Do NOT cache HTML pages (navigation requests always fetch fresh HTML).
// - Do NOT cache API requests (/api/*).
// - Do NOT cache private user data, conversations, or authentication sessions.
// - All dynamic traffic goes directly to the Network so new deployments are received instantly.
self.addEventListener('fetch', (event) => {
  const { request } = event
  const url = new URL(request.url)

  // Strictly pass-through all API calls, authentication, and page navigations
  if (
    request.mode === 'navigate' ||
    url.pathname.startsWith('/api') ||
    request.method !== 'GET' ||
    url.origin !== self.location.origin
  ) {
    // Pure network fetch — zero caching, zero stale pages
    return
  }

  // Optional: For static versioned build chunks, let the browser cache naturally via HTTP headers
  // The service worker does not intercept or trap requests.
})

// ── 4. Push Notification Event ────────────────────────────────
self.addEventListener('push', (event) => {
  if (!event.data) {
    return
  }

  let payload = {
    title: 'Mitra 🌿',
    body: 'Take a moment for yourself.',
    icon: '/icons/icon-192.png',
    badge: '/icons/badge-96.png',
    url: '/talk-to-mitra',
    tag: 'mitra-general',
    data: {},
  }

  try {
    const data = event.data.json()
    payload = {
      title: data.title || payload.title,
      body: data.body || payload.body,
      icon: data.icon || payload.icon,
      badge: data.badge || payload.badge,
      url: data.url || payload.url,
      tag: data.tag || payload.tag,
      data: data.data || { url: data.url || payload.url },
    }
  } catch {
    // If not JSON, treat as plain text body
    payload.body = event.data.text()
  }

  const notificationOptions = {
    body: payload.body,
    icon: payload.icon,
    badge: payload.badge,
    tag: payload.tag,
    data: payload.data || { url: payload.url },
    renotify: true,
    vibrate: [100, 50, 100],
    actions: [
      {
        action: 'open_chat',
        title: 'Open Mitra',
      },
    ],
  }

  event.waitUntil(
    self.registration.showNotification(payload.title, notificationOptions)
  )
})

// ── 5. Notification Click Event ───────────────────────────────
self.addEventListener('notificationclick', (event) => {
  event.notification.close()

  const targetUrl =
    event.notification.data?.url ||
    (event.action === 'open_chat' ? '/talk-to-mitra' : '/dashboard')

  const absoluteTargetUrl = new URL(targetUrl, self.location.origin).href

  event.waitUntil(
    (async () => {
      // Find all open window clients
      const windowClients = await self.clients.matchAll({
        type: 'window',
        includeUncontrolled: true,
      })

      // If an existing Mitra tab is open, focus it and navigate
      for (const client of windowClients) {
        if (client.url.startsWith(self.location.origin) && 'focus' in client) {
          if ('navigate' in client) {
            await client.navigate(absoluteTargetUrl)
          }
          return client.focus()
        }
      }

      // Otherwise open a new window
      if (self.clients.openWindow) {
        return self.clients.openWindow(absoluteTargetUrl)
      }
    })()
  )
})

// ── 6. Message handler (e.g. for manual ping or skipWaiting) ──
self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting()
  }
})
