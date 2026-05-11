const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:4000'

// ── Base request ──────────────────────────────────────────────────────────────

async function apiRequest<T>(path: string, options?: RequestInit): Promise<T> {
  const sessionStr = localStorage.getItem('mf_session')
  const session = sessionStr ? (JSON.parse(sessionStr) as { access_token?: string }) : null
  const token = session?.access_token

  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options?.headers ?? {}),
    },
  })

  if (response.status === 401) {
    localStorage.removeItem('mf_session')
    window.location.reload()
    throw new Error('Unauthorized')
  }

  if (!response.ok) {
    const err = await response.json().catch(() => ({ error: 'Request failed' })) as { error?: string }
    throw new Error(err.error ?? 'Request failed')
  }

  return response.json() as Promise<T>
}

// ── Toast ─────────────────────────────────────────────────────────────────────

export function showToast(message: string, type: 'success' | 'error' | 'info' = 'info') {
  document.querySelector('.mf-toast')?.remove()
  const toast = document.createElement('div')
  toast.className = `mf-toast mf-toast-${type}`
  toast.textContent = message
  document.body.appendChild(toast)
  requestAnimationFrame(() => toast.classList.add('mf-toast-visible'))
  setTimeout(() => {
    toast.classList.remove('mf-toast-visible')
    setTimeout(() => toast.remove(), 300)
  }, 3000)
}

// ── Media ─────────────────────────────────────────────────────────────────────

export async function uploadMedia(
  file: File,
  type: 'photo' | 'audio' | 'video',
  isPrimary: boolean,
  token: string,
): Promise<{ url: string; id: string }> {
  const formData = new FormData()
  formData.append('file', file)
  formData.append('type', type)
  formData.append('is_primary', isPrimary.toString())

  const response = await fetch(`${API_BASE}/media/upload`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
    body: formData,
  })

  if (!response.ok) {
    const err = await response.json().catch(() => ({ error: 'Upload failed' })) as { error?: string }
    throw new Error(err.error ?? 'Upload failed')
  }

  return response.json() as Promise<{ url: string; id: string }>
}

// ── Profile ───────────────────────────────────────────────────────────────────

export async function createProfile(
  data: {
    name: string; age: number; city: string; neighborhood: string
    instrument: string; skill_level: string; genres: string[]
    looking_for: string[]; bio: string; influences: string
    availability: string[]; is_available_for_session: boolean
  },
  token: string,
): Promise<unknown> {
  const response = await fetch(`${API_BASE}/profile/create`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  })
  if (!response.ok) {
    const err = await response.json().catch(() => ({ error: 'Profile creation failed' })) as { error?: string }
    throw new Error(err.error ?? 'Profile creation failed')
  }
  return response.json()
}

export async function createSocialLinks(
  links: { platform: string; url: string }[],
  token: string,
): Promise<unknown> {
  const response = await fetch(`${API_BASE}/profile/social-links`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ links }),
  })
  if (!response.ok) {
    const err = await response.json().catch(() => ({ error: 'Social links creation failed' })) as { error?: string }
    throw new Error(err.error ?? 'Social links creation failed')
  }
  return response.json()
}

// ── Gigs ──────────────────────────────────────────────────────────────────────

export interface BackendGig {
  id: string
  title: string
  description: string
  instrument_needed: string
  genre: string
  city: string
  location: string
  pay_type: string
  is_urgent: boolean
  posted_by: string
  created_at: string
  poster?: { id: string; name: string }
}

export interface GigFilters {
  city?: string
  instrument?: string
  genre?: string
  pay_type?: string
  is_urgent?: boolean
}

export async function fetchGigs(filters: GigFilters = {}): Promise<BackendGig[]> {
  const params = new URLSearchParams()
  if (filters.city) params.set('city', filters.city)
  if (filters.instrument) params.set('instrument', filters.instrument)
  if (filters.genre) params.set('genre', filters.genre)
  if (filters.pay_type) params.set('pay_type', filters.pay_type)
  if (filters.is_urgent) params.set('is_urgent', 'true')
  const qs = params.toString()
  return apiRequest<BackendGig[]>(`/gigs${qs ? `?${qs}` : ''}`)
}

export async function applyToGig(gigId: string): Promise<{ message: string; gig_id: string }> {
  return apiRequest<{ message: string; gig_id: string }>(`/gigs/apply/${gigId}`, { method: 'POST' })
}

export interface CreateGigData {
  title: string
  description: string
  instrument_needed: string
  genre: string
  city: string
  location: string
  pay_type: string
  is_urgent: boolean
}

export async function createGig(data: CreateGigData): Promise<BackendGig> {
  return apiRequest<BackendGig>('/gigs/create', {
    method: 'POST',
    body: JSON.stringify(data),
  })
}

// ── Discover ──────────────────────────────────────────────────────────────────

export interface BackendProfile {
  user_id: string
  instrument: string
  genres: string[]
  looking_for: string[]
  skill_level: string
  bio: string
  influences: string
  availability: string[]
  is_available_for_session: boolean
  users: {
    id: string
    name: string
    age: number
    city: string
    neighborhood: string
    is_verified: boolean
    is_premium: boolean
  }
  media: { url: string; type: string; is_primary: boolean }[]
}

export interface DiscoverFilters {
  city?: string
  instrument?: string
  genre?: string
  looking_for?: string
  page?: number
  limit?: number
}

export async function fetchProfiles(
  filters: DiscoverFilters = {},
): Promise<{ profiles: BackendProfile[]; page: number }> {
  const params = new URLSearchParams()
  if (filters.city) params.set('city', filters.city)
  if (filters.instrument) params.set('instrument', filters.instrument)
  if (filters.genre) params.set('genre', filters.genre)
  if (filters.looking_for) params.set('looking_for', filters.looking_for)
  params.set('page', String(filters.page ?? 1))
  params.set('limit', String(filters.limit ?? 10))
  return apiRequest<{ profiles: BackendProfile[]; page: number }>(`/discover?${params.toString()}`)
}

export async function likeUser(
  toUserId: string,
  isSuperLike = false,
): Promise<{ liked: boolean; match: { id: string } | null }> {
  return apiRequest<{ liked: boolean; match: { id: string } | null }>('/like', {
    method: 'POST',
    body: JSON.stringify({ to_user_id: toUserId, is_super_like: isSuperLike }),
  })
}

export async function passUser(toUserId: string): Promise<{ passed: boolean }> {
  return apiRequest<{ passed: boolean }>('/pass', {
    method: 'POST',
    body: JSON.stringify({ to_user_id: toUserId }),
  })
}

// ── Matches & Messages ────────────────────────────────────────────────────────

export interface BackendMatch {
  id: string
  user1_id: string
  user2_id: string
  matched_at: string
  user1?: { id: string; name: string }
  user2?: { id: string; name: string }
}

export async function fetchMatches(): Promise<BackendMatch[]> {
  return apiRequest<BackendMatch[]>('/matches')
}

export interface BackendMessage {
  id: string
  match_id: string
  sender_id: string
  content: string
  type: 'text' | 'audio'
  created_at: string
}

export async function fetchMessages(matchId: string): Promise<BackendMessage[]> {
  return apiRequest<BackendMessage[]>(`/messages/${matchId}`)
}

export async function sendMessage(
  matchId: string,
  content: string,
  type: 'text' | 'audio' = 'text',
): Promise<BackendMessage> {
  return apiRequest<BackendMessage>(`/messages/${matchId}`, {
    method: 'POST',
    body: JSON.stringify({ content, type }),
  })
}
