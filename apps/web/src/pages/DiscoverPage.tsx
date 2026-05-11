import { useState, useRef, useEffect, useCallback } from 'react'
import type { MatchData } from '../App'
import {
  fetchProfiles, likeUser, passUser,
  type BackendProfile,
} from '../lib/api'
import { showToast } from '../lib/api'

// ── Types ─────────────────────────────────────────────────────────────────────

interface Musician {
  id: string
  name: string
  age: number
  emoji: string
  inst: string
  genre: string
  area: string
  city: string
  level: string
  looking: string
  bio: string
  influences: string
  genres: string[]
  lookingFor: string[]
  instagram?: string
  youtube?: string
  soundcloud?: string
}

// ── Constants ─────────────────────────────────────────────────────────────────

const FILTERS = ['All', 'Drummers', 'Guitarists', 'Keys', 'Vocalists', 'Bass']

const FILTER_TO_INSTRUMENT: Record<string, string> = {
  Drummers: 'Drums',
  Guitarists: 'Guitar',
  Keys: 'Keys',
  Vocalists: 'Vocals',
  Bass: 'Bass',
}

const INST_EMOJI: Record<string, string> = {
  Drums: '🥁', Guitar: '🎸', Bass: '🎸', Keys: '🎹',
  Vocals: '🎤', Violin: '🎻', Sax: '🎷', Trumpet: '🎺',
  Flute: '🪈',
}

// ── Super Like localStorage ───────────────────────────────────────────────────

const SL_KEY = 'mf_super_likes'

interface SLData { count: number; date: string }

function getSuperLikesLeft(): number {
  const today = new Date().toDateString()
  const raw = localStorage.getItem(SL_KEY)
  if (!raw) return 3
  const data = JSON.parse(raw) as SLData
  return data.date !== today ? 3 : Math.max(0, 3 - data.count)
}

function consumeSuperLike(): boolean {
  const today = new Date().toDateString()
  const raw = localStorage.getItem(SL_KEY)
  const data: SLData = raw ? (JSON.parse(raw) as SLData) : { count: 0, date: today }
  if (data.date !== today) {
    localStorage.setItem(SL_KEY, JSON.stringify({ count: 1, date: today }))
    return true
  }
  if (data.count >= 3) return false
  localStorage.setItem(SL_KEY, JSON.stringify({ count: data.count + 1, date: today }))
  return true
}

// ── Mapping ───────────────────────────────────────────────────────────────────

function mapProfile(p: BackendProfile): Musician {
  const emoji = INST_EMOJI[p.instrument] ?? '🎵'
  return {
    id: p.user_id,
    name: p.users?.name ?? 'Unknown',
    age: p.users?.age ?? 0,
    emoji,
    inst: p.instrument,
    genre: p.genres?.[0] ?? '',
    area: p.users?.neighborhood ?? '',
    city: p.users?.city ?? '',
    level: p.skill_level ?? 'Intermediate',
    looking: p.looking_for?.[0] ?? '',
    bio: p.bio ?? '',
    influences: p.influences ?? '',
    genres: p.genres ?? [],
    lookingFor: p.looking_for ?? [],
  }
}

// ── Musician Detail View ──────────────────────────────────────────────────────

interface DetailProps {
  musician: Musician
  onBack: () => void
  onLike: () => void
  onPass: () => void
  liking: boolean
  passing: boolean
}

function MusicianDetail({ musician, onBack, onLike, onPass, liking, passing }: DetailProps) {
  const [isPlaying, setIsPlaying] = useState(false)

  const levelColor: Record<string, string> = {
    Pro: 'var(--text)',
    Advanced: 'var(--text)',
    Intermediate: 'var(--text2)',
    Beginner: 'var(--text3)',
  }

  return (
    <div className="detail-page">
      <div className="detail-header">
        <button className="back-btn" onClick={onBack}>‹</button>
        <span className="setup-nav-title">Profile</span>
        <div style={{ width: 34 }} />
      </div>

      <div className="detail-scroll">
        <div className="detail-hero">
          <div className="detail-avatar">{musician.emoji}</div>
          <h2 className="detail-name">
            {musician.name}
            <span className="detail-age">, {musician.age}</span>
          </h2>
          <div className="detail-location">
            📍 {musician.area}, {musician.city}
          </div>
          <div className="detail-verified">
            <span className="badge-dot" /> Verified Musician
          </div>
        </div>

        <div className="detail-section">
          <div className="detail-section-title">Instrument</div>
          <div className="detail-inst-row">
            <span className="detail-inst-chip">
              {musician.emoji} {musician.inst}
            </span>
            <span
              className="detail-level-chip"
              style={{ color: levelColor[musician.level] ?? 'var(--text2)' }}
            >
              {musician.level}
            </span>
          </div>
        </div>

        <div className="detail-section">
          <div className="detail-section-title">Sample Clip</div>
          <div className="detail-clip-row">
            <button
              className={`play-btn${isPlaying ? ' playing' : ''}`}
              style={{ width: 48, height: 48, fontSize: 16 }}
              onClick={() => setIsPlaying((p) => !p)}
            >
              {isPlaying ? '⏸' : '▶'}
            </button>
            <div style={{ flex: 1 }}>
              {isPlaying ? (
                <div className="waveform">
                  {[...Array(14)].map((_, i) => (
                    <div key={i} className="wb" />
                  ))}
                </div>
              ) : (
                <div style={{ fontSize: 13, color: 'var(--text3)' }}>
                  Tap to preview their playing
                </div>
              )}
            </div>
          </div>
        </div>

        {musician.genres.length > 0 && (
          <div className="detail-section">
            <div className="detail-section-title">Genres</div>
            <div className="detail-chips">
              {musician.genres.map((g) => (
                <span key={g} className="detail-chip">{g}</span>
              ))}
            </div>
          </div>
        )}

        {musician.lookingFor.length > 0 && (
          <div className="detail-section">
            <div className="detail-section-title">Looking For</div>
            <div className="detail-chips">
              {musician.lookingFor.map((l) => (
                <span key={l} className="detail-chip detail-chip-blue">{l}</span>
              ))}
            </div>
          </div>
        )}

        {musician.bio && (
          <div className="detail-section">
            <div className="detail-section-title">About</div>
            <p className="detail-bio">{musician.bio}</p>
          </div>
        )}

        {musician.influences && (
          <div className="detail-section">
            <div className="detail-section-title">Influences</div>
            <p className="detail-bio">{musician.influences}</p>
          </div>
        )}

        {(musician.instagram || musician.youtube || musician.soundcloud) && (
          <div className="detail-section">
            <div className="detail-section-title">Find them on</div>
            <div className="detail-socials">
              {musician.instagram && (
                <div className="detail-social-row">
                  <span className="detail-social-icon">📷</span>
                  <span className="detail-social-val">{musician.instagram}</span>
                </div>
              )}
              {musician.youtube && (
                <div className="detail-social-row">
                  <span className="detail-social-icon">📺</span>
                  <span className="detail-social-val">{musician.youtube}</span>
                </div>
              )}
              {musician.soundcloud && (
                <div className="detail-social-row">
                  <span className="detail-social-icon">🔊</span>
                  <span className="detail-social-val">{musician.soundcloud}</span>
                </div>
              )}
            </div>
          </div>
        )}

        <div style={{ height: 100 }} />
      </div>

      <div className="detail-actions">
        <button className="detail-act-pass" onClick={onPass} disabled={passing}>
          {passing ? <span className="btn-spinner btn-spinner-dark" /> : '✕ Pass'}
        </button>
        <button className="detail-act-like" onClick={onLike} disabled={liking}>
          {liking ? <span className="btn-spinner" /> : '♥ Like'}
        </button>
      </div>
    </div>
  )
}

// ── Skeleton Card ─────────────────────────────────────────────────────────────

function CardSkeleton() {
  return (
    <div className="card-area fade-up d3">
      <div className="mcard" style={{ cursor: 'default' }}>
        <div className="card-img" style={{ background: 'var(--bg2)' }}>
          <div style={{
            position: 'absolute', inset: 0, display: 'flex',
            alignItems: 'center', justifyContent: 'center',
          }}>
            <div className="skel" style={{ width: 80, height: 80, borderRadius: '50%' }} />
          </div>
        </div>
        <div className="card-body">
          <div className="skel" style={{ width: '60%', height: 20, marginBottom: 8 }} />
          <div className="skel" style={{ width: '80%', height: 14, marginBottom: 12 }} />
          <div className="card-divider" />
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: 12 }}>
            <div>
              <div className="skel" style={{ width: 80, height: 12, marginBottom: 4 }} />
              <div className="skel" style={{ width: 100, height: 16 }} />
            </div>
            <div className="skel" style={{ width: 40, height: 40, borderRadius: '50%' }} />
          </div>
        </div>
      </div>
    </div>
  )
}

// ── Discover Page ─────────────────────────────────────────────────────────────

export default function DiscoverPage({ onMatch }: { onMatch: (data: MatchData) => void }) {
  const [profiles, setProfiles] = useState<Musician[]>([])
  const [page, setPage] = useState(1)
  const [loadingMore, setLoadingMore] = useState(false)
  const [initialLoading, setInitialLoading] = useState(true)
  const [exhausted, setExhausted] = useState(false)
  const [activeFilter, setActiveFilter] = useState('All')
  const [isPlaying, setIsPlaying] = useState(false)
  const [likeOpacity, setLikeOpacity] = useState(0)
  const [nopeOpacity, setNopeOpacity] = useState(0)
  const [viewingMusician, setViewingMusician] = useState<Musician | null>(null)
  const [actionLoading, setActionLoading] = useState<'like' | 'pass' | 'super' | null>(null)
  const [superLikesLeft, setSuperLikesLeft] = useState(getSuperLikesLeft)

  const cardRef = useRef<HTMLDivElement>(null)
  const dragRef = useRef({ active: false, startX: 0, moved: false })

  const musician = profiles[0]

  const loadProfiles = useCallback(async (pageNum: number, filter: string, append: boolean) => {
    const instrumentFilter = filter !== 'All' ? FILTER_TO_INSTRUMENT[filter] : undefined
    try {
      const result = await fetchProfiles({
        instrument: instrumentFilter,
        page: pageNum,
        limit: 10,
      })
      const mapped = result.profiles.map(mapProfile)
      if (mapped.length === 0) {
        setExhausted(true)
      } else {
        setProfiles((prev) => append ? [...prev, ...mapped] : mapped)
        setPage(pageNum)
      }
    } catch (e: unknown) {
      showToast(e instanceof Error ? e.message : 'Failed to load profiles', 'error')
    }
  }, [])

  // Initial load
  useEffect(() => {
    setInitialLoading(true)
    setExhausted(false)
    setProfiles([])
    setPage(1)
    loadProfiles(1, activeFilter, false).finally(() => setInitialLoading(false))
  }, [activeFilter, loadProfiles])

  // Fetch more when queue gets low
  useEffect(() => {
    if (profiles.length <= 3 && !loadingMore && !exhausted && !initialLoading) {
      setLoadingMore(true)
      loadProfiles(page + 1, activeFilter, true).finally(() => setLoadingMore(false))
    }
  }, [profiles.length, loadingMore, exhausted, initialLoading, page, activeFilter, loadProfiles])

  function advanceCard() {
    setProfiles((prev) => prev.slice(1))
    setIsPlaying(false)
  }

  async function handleLike(isSuperLike = false) {
    if (!musician) return
    if (isSuperLike) {
      if (superLikesLeft <= 0) {
        showToast('No super likes left today', 'error')
        return
      }
      if (!consumeSuperLike()) {
        showToast('No super likes left today', 'error')
        return
      }
      setSuperLikesLeft(getSuperLikesLeft())
    }
    setActionLoading(isSuperLike ? 'super' : 'like')
    try {
      const result = await likeUser(musician.id, isSuperLike)
      advanceCard()
      if (result.match) {
        onMatch({ name: musician.name, emoji: musician.emoji })
      }
    } catch (e: unknown) {
      showToast(e instanceof Error ? e.message : 'Failed to like', 'error')
    } finally {
      setActionLoading(null)
    }
  }

  async function handlePass() {
    if (!musician) return
    setActionLoading('pass')
    try {
      await passUser(musician.id)
      advanceCard()
    } catch (e: unknown) {
      showToast(e instanceof Error ? e.message : 'Failed to pass', 'error')
    } finally {
      setActionLoading(null)
    }
  }

  // ── Push to detail if tapped ──
  if (viewingMusician) {
    return (
      <MusicianDetail
        musician={viewingMusician}
        onBack={() => setViewingMusician(null)}
        liking={actionLoading === 'like'}
        passing={actionLoading === 'pass'}
        onLike={async () => {
          setViewingMusician(null)
          await handleLike(false)
        }}
        onPass={async () => {
          setViewingMusician(null)
          await handlePass()
        }}
      />
    )
  }

  function applyTransform(dx: number) {
    const card = cardRef.current
    if (!card) return
    card.style.transition = 'none'
    card.style.transform = `translateX(${dx}px) rotate(${dx * 0.055}deg)`
    setLikeOpacity(dx > 40 ? Math.min(1, (dx - 40) / 60) : 0)
    setNopeOpacity(dx < -40 ? Math.min(1, (-dx - 40) / 60) : 0)
  }

  function snapBack() {
    const card = cardRef.current
    if (!card) return
    card.style.transition = 'transform 0.4s cubic-bezier(0.34,1.56,0.64,1)'
    card.style.transform = ''
    setLikeOpacity(0)
    setNopeOpacity(0)
  }

  function doSwipe(dir: 'left' | 'right') {
    const card = cardRef.current
    if (!card || !musician) return
    card.style.transition = 'transform 0.38s cubic-bezier(0.4,0,0.2,1), opacity 0.38s ease'
    card.style.transform = dir === 'right'
      ? 'translateX(130%) rotate(16deg)'
      : 'translateX(-130%) rotate(-16deg)'
    card.style.opacity = '0'
    setLikeOpacity(0)
    setNopeOpacity(0)

    setTimeout(() => {
      if (card) {
        card.style.transition = 'none'
        card.style.transform = ''
        card.style.opacity = '1'
      }
      if (dir === 'right') {
        void handleLike(false)
      } else {
        void handlePass()
      }
    }, 390)
  }

  function onPointerDown(e: React.PointerEvent<HTMLDivElement>) {
    e.currentTarget.setPointerCapture(e.pointerId)
    dragRef.current = { active: true, startX: e.clientX, moved: false }
  }

  function onPointerMove(e: React.PointerEvent) {
    if (!dragRef.current.active) return
    const dx = e.clientX - dragRef.current.startX
    if (Math.abs(dx) > 8) dragRef.current.moved = true
    applyTransform(dx)
  }

  function onPointerUp(e: React.PointerEvent) {
    if (!dragRef.current.active) return
    dragRef.current.active = false
    const dx = e.clientX - dragRef.current.startX

    if (!dragRef.current.moved) {
      snapBack()
      if (musician) setViewingMusician(musician)
      return
    }

    if (Math.abs(dx) > 90) doSwipe(dx > 0 ? 'right' : 'left')
    else snapBack()
  }

  return (
    <div style={{ background: 'var(--white)' }}>
      {/* Header */}
      <div className="disc-header fade-up d1">
        <div className="disc-title">Discover</div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button className="icon-btn">⚙</button>
          <button className="icon-btn">🔍</button>
        </div>
      </div>

      {/* Location */}
      <div className="location-row fade-up d2">
        <svg width="11" height="14" viewBox="0 0 11 14" fill="none">
          <path
            d="M5.5 0C3 0 1 2 1 4.5C1 7.9 5.5 14 5.5 14C5.5 14 10 7.9 10 4.5C10 2 8 0 5.5 0ZM5.5 6.2C4.5 6.2 3.8 5.4 3.8 4.5C3.8 3.6 4.5 2.8 5.5 2.8C6.5 2.8 7.2 3.6 7.2 4.5C7.2 5.4 6.5 6.2 5.5 6.2Z"
            fill="#8e8e93"
          />
        </svg>
        <span className="location-text">Near</span>
        <span className="location-city">Anna Nagar, Chennai ›</span>
      </div>

      {/* Filters */}
      <div className="filter-scroll fade-up d2">
        {FILTERS.map((f) => (
          <button
            key={f}
            className={`fpill ${activeFilter === f ? 'active' : 'inactive'}`}
            onClick={() => setActiveFilter(f)}
          >
            {f}
          </button>
        ))}
      </div>

      {/* Card area */}
      {initialLoading ? (
        <CardSkeleton />
      ) : !musician ? (
        <div className="card-area fade-up d3">
          <div style={{
            width: '100%', textAlign: 'center', padding: '60px 24px',
            color: 'var(--text3)',
          }}>
            <div style={{ fontSize: 40, marginBottom: 12 }}>🎵</div>
            <div style={{ fontWeight: 600, color: 'var(--text2)', marginBottom: 6 }}>
              No more musicians nearby
            </div>
            <div style={{ fontSize: 13, marginBottom: 20 }}>
              Try adjusting your filters
            </div>
            <button
              className="cta-btn"
              style={{ maxWidth: 180, margin: '0 auto', display: 'block', fontSize: 14 }}
              onClick={() => setActiveFilter('All')}
            >
              Clear Filters
            </button>
          </div>
        </div>
      ) : (
        <div className="card-area fade-up d3">
          <div
            className="mcard"
            ref={cardRef}
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
            onPointerCancel={onPointerUp}
          >
            <div className="card-img">
              <div className="card-emoji-bg">{musician.emoji}</div>
              <div className="card-img-gradient" />
              <div className="card-img-badge">
                <div className="badge-dot" /> Verified
              </div>
              <div className="card-img-tags">
                <span className="img-tag">{musician.emoji} {musician.inst}</span>
                {musician.genre && <span className="img-tag">{musician.genre}</span>}
              </div>
            </div>
            <div className="card-body">
              <div className="card-name-row">
                <span className="card-name">{musician.name}</span>
                <span className="card-age">{musician.age}</span>
              </div>
              <div className="card-sub">
                <span>{musician.area}</span>
                <div className="card-sub-dot" />
                <span>{musician.level}</span>
                <div className="card-sub-dot" />
                <span>Tap for profile</span>
              </div>
              <div className="card-divider" />
              <div className="card-bottom">
                <div>
                  <div className="card-looking-label">Looking for</div>
                  <div className="card-looking-val">{musician.looking}</div>
                  {isPlaying && (
                    <div className="waveform">
                      {[...Array(6)].map((_, i) => (
                        <div key={i} className="wb" />
                      ))}
                    </div>
                  )}
                </div>
                <button
                  className={`play-btn${isPlaying ? ' playing' : ''}`}
                  onClick={(e) => {
                    e.stopPropagation()
                    setIsPlaying((p) => !p)
                  }}
                >
                  {isPlaying ? '⏸' : '▶'}
                </button>
              </div>
            </div>

            <div className="swipe-hint sh-like" style={{ opacity: likeOpacity }}>Like</div>
            <div className="swipe-hint sh-nope" style={{ opacity: nopeOpacity }}>Nope</div>
          </div>
        </div>
      )}

      {/* Action buttons */}
      <div className="actions fade-up d4">
        <button
          className="act act-pass"
          onClick={() => void handlePass()}
          disabled={actionLoading !== null || !musician}
        >
          {actionLoading === 'pass' ? <span className="btn-spinner btn-spinner-dark" style={{ width: 18, height: 18 }} /> : '✕'}
        </button>
        <button
          className="act act-super"
          onClick={() => void handleLike(true)}
          disabled={actionLoading !== null || !musician || superLikesLeft <= 0}
          style={{ opacity: superLikesLeft <= 0 ? 0.4 : 1 }}
          title={`${superLikesLeft} super likes left today`}
        >
          {actionLoading === 'super' ? <span className="btn-spinner btn-spinner-dark" style={{ width: 18, height: 18 }} /> : '★'}
        </button>
        <button
          className="act act-like"
          onClick={() => void handleLike(false)}
          disabled={actionLoading !== null || !musician}
        >
          {actionLoading === 'like' ? <span className="btn-spinner" style={{ width: 18, height: 18 }} /> : '♥'}
        </button>
      </div>
    </div>
  )
}
