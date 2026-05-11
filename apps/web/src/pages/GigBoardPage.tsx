import { useState, useEffect } from 'react'
import {
  fetchGigs, applyToGig, createGig,
  type BackendGig, type CreateGigData,
} from '../lib/api'
import { showToast } from '../lib/api'

// ── Constants ─────────────────────────────────────────────────────────────────

const GIG_FILTERS = ['All', 'Urgent', 'Paid']
const LOCATIONS = ['Chennai', 'Bangalore']

const INSTRUMENTS = [
  'Drums', 'Guitar', 'Bass', 'Keys', 'Vocals',
  'Violin', 'Sax', 'Trumpet', 'Flute', 'Other',
]
const GENRES = [
  'Rock', 'Metal', 'Blues', 'Jazz', 'Classical Carnatic',
  'Hindustani', 'Pop', 'Hip-Hop', 'Folk', 'Fusion',
  'Electronic', 'Funk', 'R&B', 'Indie', 'Reggae',
]
const PAY_TYPES = ['Paid', 'Free', 'Negotiable']

const INST_EMOJI: Record<string, string> = {
  Drums: '🥁', Guitar: '🎸', Bass: '🎸', Keys: '🎹',
  Vocals: '🎤', Violin: '🎻', Sax: '🎷', Trumpet: '🎺',
  Flute: '🪈', Other: '🎵',
}

function instEmoji(inst: string): string {
  return INST_EMOJI[inst] ?? '🎵'
}

function relativeTime(dateStr: string): string {
  const date = new Date(dateStr)
  const diffMs = Date.now() - date.getTime()
  const mins = Math.floor(diffMs / 60000)
  if (mins < 60) return `${mins}m ago`
  const hrs = Math.floor(mins / 60)
  if (hrs < 24) return `${hrs}h ago`
  const days = Math.floor(hrs / 24)
  if (days === 1) return 'Yesterday'
  if (days < 7) return `${days}d ago`
  return date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })
}

function gigBadge(gig: BackendGig): { text: string; cls: string } {
  if (gig.is_urgent) return { text: 'URGENT', cls: 'gb-urgent' }
  if (gig.pay_type === 'Paid') return { text: 'PAID', cls: 'gb-paid' }
  return { text: 'OPEN', cls: 'gb-open' }
}

// ── Skeleton Cards ─────────────────────────────────────────────────────────────

function GigSkeleton() {
  return (
    <div className="gig-card gig-skeleton">
      <div className="gig-card-inner">
        <div className="gig-card-top">
          <div className="skel skel-row" style={{ width: 120, height: 14 }} />
          <div className="skel" style={{ width: 52, height: 20, borderRadius: 6 }} />
        </div>
        <div className="skel" style={{ width: '75%', height: 16, margin: '10px 0 6px' }} />
        <div className="skel" style={{ width: '100%', height: 13 }} />
        <div className="skel" style={{ width: '85%', height: 13, marginTop: 4 }} />
        <div style={{ display: 'flex', gap: 6, marginTop: 10 }}>
          {[80, 60, 70, 50].map((w, i) => (
            <div key={i} className="skel" style={{ width: w, height: 22, borderRadius: 20 }} />
          ))}
        </div>
      </div>
      <div className="gig-card-foot">
        <div className="skel" style={{ width: 50, height: 12 }} />
        <div className="skel" style={{ width: 90, height: 30, borderRadius: 20 }} />
      </div>
    </div>
  )
}

// ── Gig Detail View ───────────────────────────────────────────────────────────

interface DetailProps {
  gig: BackendGig
  onBack: () => void
}

function GigDetail({ gig, onBack }: DetailProps) {
  const [applying, setApplying] = useState(false)
  const [applied, setApplied] = useState(false)
  const badge = gigBadge(gig)

  async function handleApply() {
    setApplying(true)
    try {
      await applyToGig(gig.id)
      setApplied(true)
      showToast('Application sent!', 'success')
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : 'Failed to apply'
      showToast(msg, 'error')
    } finally {
      setApplying(false)
    }
  }

  return (
    <div className="detail-page">
      <div className="detail-header">
        <button className="back-btn" onClick={onBack}>‹</button>
        <span className="setup-nav-title">Gig Details</span>
        <div style={{ width: 34 }} />
      </div>

      <div className="detail-scroll">
        <div className="gig-detail-hero">
          <div className="gig-detail-badges">
            <span className={`gig-badge ${badge.cls}`}>{badge.text}</span>
            <span className="gig-badge gb-open">{gig.pay_type}</span>
          </div>
          <h2 className="gig-detail-title">{gig.title}</h2>
          <div className="gig-detail-poster">
            <div className="gig-detail-av">{instEmoji(gig.instrument_needed)}</div>
            <div>
              <div className="gig-detail-poster-name">{gig.poster?.name ?? 'Unknown'}</div>
              <div className="gig-detail-poster-sub">
                {gig.instrument_needed} · {gig.location}
              </div>
            </div>
            <span className="gig-time" style={{ marginLeft: 'auto' }}>
              {relativeTime(gig.created_at)}
            </span>
          </div>
        </div>

        <div className="detail-section">
          <div className="detail-section-title">Details</div>
          <div className="detail-chips">
            {[gig.instrument_needed, gig.genre, gig.location, gig.city, gig.pay_type]
              .filter(Boolean)
              .map((m) => (
                <span key={m} className="detail-chip">{m}</span>
              ))}
          </div>
        </div>

        {gig.location && (
          <div className="detail-section">
            <div className="detail-section-title">Location</div>
            <div className="gig-info-row">
              <span className="gig-info-icon">📍</span>
              <span className="gig-info-val">{gig.location}, {gig.city}</span>
            </div>
          </div>
        )}

        <div className="detail-section">
          <div className="detail-section-title">About this Gig</div>
          <p className="detail-bio">{gig.description}</p>
        </div>

        <div style={{ height: 100 }} />
      </div>

      <div className="detail-actions">
        {applied ? (
          <div className="apply-success">✓ Application Sent</div>
        ) : (
          <button
            className="detail-act-like"
            style={{ flex: 1 }}
            onClick={handleApply}
            disabled={applying}
          >
            {applying ? <span className="btn-spinner" /> : 'Apply for this Gig'}
          </button>
        )}
      </div>
    </div>
  )
}

// ── Post Gig Form ─────────────────────────────────────────────────────────────

interface PostGigProps {
  onBack: () => void
  onCreated: () => void
}

function PostGigForm({ onBack, onCreated }: PostGigProps) {
  const [title, setTitle] = useState('')
  const [desc, setDesc] = useState('')
  const [instrument, setInstrument] = useState('')
  const [genre, setGenre] = useState('')
  const [city, setCity] = useState('Chennai')
  const [location, setLocation] = useState('')
  const [payType, setPayType] = useState('Paid')
  const [isUrgent, setIsUrgent] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const canSubmit = title.trim() && desc.trim() && instrument && genre && location.trim()

  async function handleSubmit() {
    if (!canSubmit) return
    setSubmitting(true)
    setError(null)
    try {
      const data: CreateGigData = {
        title: title.trim(),
        description: desc.trim(),
        instrument_needed: instrument,
        genre,
        city,
        location: location.trim(),
        pay_type: payType,
        is_urgent: isUrgent,
      }
      await createGig(data)
      showToast('Gig posted!', 'success')
      onCreated()
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Failed to post gig')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="detail-page">
      <div className="detail-header">
        <button className="back-btn" onClick={onBack}>‹</button>
        <span className="setup-nav-title">Post a Gig</span>
        <div style={{ width: 34 }} />
      </div>

      <div className="detail-scroll" style={{ padding: '0 16px' }}>
        <div style={{ height: 16 }} />

        <div className="pg-field">
          <label className="pg-label">Title <span className="req-badge">Required</span></label>
          <input
            className="pg-input"
            placeholder="e.g. Need a Drummer for Live Gig"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            maxLength={100}
          />
        </div>

        <div className="pg-field">
          <label className="pg-label">Description <span className="req-badge">Required</span></label>
          <textarea
            className="pg-input pg-textarea"
            placeholder="Describe the gig, requirements, what you're looking for..."
            value={desc}
            onChange={(e) => setDesc(e.target.value)}
            maxLength={1000}
            rows={4}
          />
          <div className="pg-char-count">{desc.length}/1000</div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
          <div className="pg-field">
            <label className="pg-label">Instrument Needed</label>
            <select className="pg-input pg-select" value={instrument} onChange={(e) => setInstrument(e.target.value)}>
              <option value="">Select…</option>
              {INSTRUMENTS.map((i) => <option key={i} value={i}>{i}</option>)}
            </select>
          </div>
          <div className="pg-field">
            <label className="pg-label">Genre</label>
            <select className="pg-input pg-select" value={genre} onChange={(e) => setGenre(e.target.value)}>
              <option value="">Select…</option>
              {GENRES.map((g) => <option key={g} value={g}>{g}</option>)}
            </select>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
          <div className="pg-field">
            <label className="pg-label">City</label>
            <select className="pg-input pg-select" value={city} onChange={(e) => setCity(e.target.value)}>
              {LOCATIONS.map((l) => <option key={l} value={l}>{l}</option>)}
            </select>
          </div>
          <div className="pg-field">
            <label className="pg-label">Pay Type</label>
            <select className="pg-input pg-select" value={payType} onChange={(e) => setPayType(e.target.value)}>
              {PAY_TYPES.map((p) => <option key={p} value={p}>{p}</option>)}
            </select>
          </div>
        </div>

        <div className="pg-field">
          <label className="pg-label">Location / Area <span className="req-badge">Required</span></label>
          <input
            className="pg-input"
            placeholder="e.g. Koramangala, Bangalore"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
          />
        </div>

        <div className="pg-field pg-toggle-row">
          <div>
            <div className="pg-label" style={{ marginBottom: 2 }}>Mark as Urgent</div>
            <div style={{ fontSize: 12, color: 'var(--text3)' }}>Shows an URGENT badge on your gig</div>
          </div>
          <button
            className={`ios-toggle${isUrgent ? ' on' : ''}`}
            onClick={() => setIsUrgent((v) => !v)}
            type="button"
          >
            <div className="toggle-knob" />
          </button>
        </div>

        {error && <div className="setup-error">{error}</div>}

        <div style={{ height: 100 }} />
      </div>

      <div className="detail-actions">
        <button
          className="detail-act-like"
          style={{ flex: 1, opacity: canSubmit ? 1 : 0.4 }}
          onClick={handleSubmit}
          disabled={!canSubmit || submitting}
        >
          {submitting ? <span className="btn-spinner" /> : 'Post Gig'}
        </button>
      </div>
    </div>
  )
}

// ── Gig Board Page ─────────────────────────────────────────────────────────────

export default function GigBoardPage() {
  const [activeFilter, setActiveFilter] = useState('All')
  const [locationFilter, setLocationFilter] = useState('Chennai')
  const [gigs, setGigs] = useState<BackendGig[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedGig, setSelectedGig] = useState<BackendGig | null>(null)
  const [showPostForm, setShowPostForm] = useState(false)
  const [applyingId, setApplyingId] = useState<string | null>(null)
  const [appliedIds, setAppliedIds] = useState<Set<string>>(new Set())

  async function loadGigs() {
    setLoading(true)
    try {
      const filters: Parameters<typeof fetchGigs>[0] = { city: locationFilter }
      if (activeFilter === 'Urgent') filters.is_urgent = true
      if (activeFilter === 'Paid') filters.pay_type = 'Paid'
      const data = await fetchGigs(filters)
      setGigs(data)
    } catch (e: unknown) {
      showToast(e instanceof Error ? e.message : 'Failed to load gigs', 'error')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadGigs()
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeFilter, locationFilter])

  async function handleCardApply(e: React.MouseEvent, gigId: string) {
    e.stopPropagation()
    if (appliedIds.has(gigId)) return
    setApplyingId(gigId)
    try {
      await applyToGig(gigId)
      setAppliedIds((prev) => new Set(prev).add(gigId))
      showToast('Application sent!', 'success')
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : 'Failed to apply', 'error')
    } finally {
      setApplyingId(null)
    }
  }

  if (showPostForm) {
    return (
      <PostGigForm
        onBack={() => setShowPostForm(false)}
        onCreated={() => {
          setShowPostForm(false)
          loadGigs()
        }}
      />
    )
  }

  if (selectedGig) {
    return <GigDetail gig={selectedGig} onBack={() => setSelectedGig(null)} />
  }

  return (
    <div>
      {/* Header */}
      <div className="gig-header fade-up d1" style={{ borderBottom: 'none', paddingBottom: '8px' }}>
        <div className="gig-title">Gig Board</div>
        <button className="post-btn" onClick={() => setShowPostForm(true)}>
          <span>+</span> Post Gig
        </button>
      </div>

      {/* Location Selector */}
      <div className="location-row fade-up d1" style={{ paddingTop: 0 }}>
        <span className="location-text">Location:</span>
        <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
          <select
            className="location-city"
            value={locationFilter}
            onChange={(e) => setLocationFilter(e.target.value)}
            style={{
              border: 'none', background: 'transparent', outline: 'none',
              WebkitAppearance: 'none', fontSize: '14px', fontWeight: 500,
              color: 'var(--blue)', fontFamily: 'var(--font)',
              cursor: 'pointer', paddingRight: '12px',
            }}
          >
            {LOCATIONS.map((loc) => (
              <option key={loc} value={loc}>{loc}</option>
            ))}
          </select>
          <span style={{ fontSize: '9px', color: 'var(--blue)', position: 'absolute', right: 0, top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }}>▼</span>
        </div>
      </div>

      {/* Filter pills */}
      <div className="gig-filter-row fade-up d2">
        {GIG_FILTERS.map((f) => (
          <button
            key={f}
            className={`fpill ${activeFilter === f ? 'active' : 'inactive'}`}
            onClick={() => setActiveFilter(f)}
          >
            {f}
          </button>
        ))}
      </div>

      {/* Gig cards */}
      <div className="gig-cards fade-up d3">
        {loading ? (
          <>
            <GigSkeleton />
            <GigSkeleton />
            <GigSkeleton />
          </>
        ) : gigs.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '40px 20px', color: 'var(--text3)' }}>
            <div style={{ fontSize: 32, marginBottom: 10 }}>🎵</div>
            <div style={{ fontWeight: 600, color: 'var(--text2)', marginBottom: 6 }}>
              No gigs posted yet in {locationFilter}
            </div>
            <div style={{ fontSize: 13 }}>Be the first to post a gig!</div>
          </div>
        ) : (
          gigs.map((gig) => {
            const badge = gigBadge(gig)
            const alreadyApplied = appliedIds.has(gig.id)
            const isApplying = applyingId === gig.id
            return (
              <div
                key={gig.id}
                className="gig-card"
                onClick={() => setSelectedGig(gig)}
              >
                <div className="gig-card-inner">
                  <div className="gig-card-top">
                    <div className="gig-poster-row">
                      <div className="gig-poster-av">{instEmoji(gig.instrument_needed)}</div>
                      {gig.poster?.name ?? 'Unknown'}
                    </div>
                    <span className={`gig-badge ${badge.cls}`}>{badge.text}</span>
                  </div>
                  <div className="gig-name">{gig.title}</div>
                  <div className="gig-desc">
                    {gig.description.length > 120
                      ? gig.description.slice(0, 120) + '…'
                      : gig.description}
                  </div>
                  <div className="gig-metas">
                    {[gig.instrument_needed, gig.genre, gig.location, gig.pay_type]
                      .filter(Boolean)
                      .map((m) => (
                        <span key={m} className="gig-meta-chip">{m}</span>
                      ))}
                  </div>
                </div>
                <div className="gig-card-foot">
                  <span className="gig-time">{relativeTime(gig.created_at)}</span>
                  <button
                    className={`apply-btn${alreadyApplied ? ' applied' : ''}`}
                    onClick={(e) => handleCardApply(e, gig.id)}
                    disabled={alreadyApplied || isApplying}
                  >
                    {alreadyApplied
                      ? '✓ Applied'
                      : isApplying
                      ? <span className="btn-spinner btn-spinner-sm" />
                      : 'View & Apply'}
                  </button>
                </div>
              </div>
            )
          })
        )}
      </div>
    </div>
  )
}
