import { useState } from 'react'
import { uploadMedia, createProfile, createSocialLinks } from '../lib/api'

const SKILL_MAP: Record<string, string> = {
  b: 'Beginner',
  i: 'Intermediate',
  p: 'Pro',
}

const INSTRUMENTS = [
  { icon: '🎸', name: 'Guitar' },
  { icon: '🥁', name: 'Drums' },
  { icon: '🎹', name: 'Keys' },
  { icon: '🎤', name: 'Vocals' },
  { icon: '🎺', name: 'Bass' },
  { icon: '🎻', name: 'Violin' },
  { icon: '🪕', name: 'Veena' },
  { icon: '🎷', name: 'Saxophone' },
  { icon: '🥁', name: 'Tabla' },
]

const SKILL_LEVELS = [
  { key: 'b', label: 'Beginner', note: 'Casual' },
  { key: 'i', label: 'Mid', note: 'Gigging' },
  { key: 'p', label: 'Pro', note: 'Performing' },
]

const GENRES = [
  'Rock', 'Metal', 'Blues', 'Jazz', 'Classical Carnatic',
  'Hindustani', 'Pop', 'Hip-Hop', 'Folk', 'Fusion',
  'Electronic', 'Funk', 'R&B', 'Indie', 'Reggae',
]

const CITIES = ['Chennai', 'Bangalore']

const AREAS_BY_CITY: Record<string, string[]> = {
  Chennai: ['Anna Nagar', 'Adyar', 'T. Nagar', 'Mylapore', 'Velachery',
    'Tambaram', 'Porur', 'OMR', 'ECR', 'Nungambakkam', 'Egmore'],
  Bangalore: ['Indiranagar', 'Koramangala', 'Whitefield', 'HSR Layout',
    'JP Nagar', 'Jayanagar', 'MG Road', 'Banaswadi',
    'Hebbal', 'Electronic City'],
}

const LOOKING_FOR_OPTIONS = [
  {
    key: 'Jam Partner',
    icon: '🎸',
    title: 'Jam Partner',
    description: 'Casual jamming and practice sessions',
  },
  {
    key: 'Band Member',
    icon: '🎵',
    title: 'Band Member',
    description: 'Join or form a band',
  },
  {
    key: 'Session Musician',
    icon: '🎹',
    title: 'Session Musician',
    description: 'Studio recordings and live gigs',
  },
  {
    key: 'Collaborator',
    icon: '🤝',
    title: 'Collaborator',
    description: 'Create original music together',
  },
  {
    key: 'Teacher',
    icon: '👨‍🏫',
    title: 'Teacher',
    description: 'Share knowledge with others',
  },
  {
    key: 'Student',
    icon: '📚',
    title: 'Student',
    description: 'Learn from experienced musicians',
  },
]

const AVAILABILITY_OPTIONS = [
  'Weekday Evenings',
  'Weekend Mornings',
  'Weekend Evenings',
  'Flexible',
]

const STEP_TITLES = [
  'What do you play?',
  "What's your sound?",
  'Where are you based?',
  'What are you looking for?',
  'When are you free?',
  'Show your sound',
]

interface Props {
  onComplete?: () => void
}

export default function ProfileSetupPage({ onComplete }: Props) {
  const [step, setStep] = useState(1)

  // Step 1: Name, Age, Instrument, Skill
  const [name, setName] = useState('')
  const [age, setAge] = useState('')
  const [selectedInst, setSelectedInst] = useState<string | null>(null)
  const [selectedSkill, setSelectedSkill] = useState<string>('i')

  // Step 2: Genres
  const [selectedGenres, setSelectedGenres] = useState<Set<string>>(new Set())

  // Step 3: Location
  const [selectedCity, setSelectedCity] = useState<string | null>(null)
  const [selectedNeighborhood, setSelectedNeighborhood] = useState<string | null>(null)

  // Step 4: Looking For
  const [lookingFor, setLookingFor] = useState<Set<string>>(new Set())

  // Step 5: Availability
  const [availability, setAvailability] = useState<Set<string>>(new Set())
  const [isAvailableForSession, setIsAvailableForSession] = useState(false)

  // Step 6: Media & Bio
  const [photoFile, setPhotoFile] = useState<File | null>(null)
  const [photoPreview, setPhotoPreview] = useState<string | null>(null)
  const [clipFile, setClipFile] = useState<File | null>(null)
  const [bio, setBio] = useState('')
  const [influences, setInfluences] = useState('')
  const [socialLinks, setSocialLinks] = useState({
    instagram: '',
    youtube: '',
    soundcloud: '',
  })

  // API state
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const totalSteps = 6

  function next() {
    if (step < totalSteps && isStepValid(step)) {
      setStep((s) => s + 1)
    }
  }

  function prev() {
    if (step > 1) setStep((s) => s - 1)
  }

  function isStepValid(_s: number): boolean {
    // Bypassing validation for development to allow quick skipping
    return true;
    /*
    switch (s) {
      case 1:
        return name.trim() !== '' && age !== '' && parseInt(age) >= 16 && selectedInst !== null
      case 2:
        return selectedGenres.size > 0
      case 3:
        return selectedCity !== null && selectedNeighborhood !== null
      case 4:
        return lookingFor.size > 0
      case 5:
        return availability.size > 0
      case 6:
        return clipFile !== null
      default:
        return false
    }
    */
  }

  function toggleGenre(g: string) {
    setSelectedGenres((prev) => {
      const next = new Set(prev)
      if (next.has(g)) next.delete(g)
      else if (next.size < 5) next.add(g)
      return next
    })
  }

  function toggleLookingFor(key: string) {
    setLookingFor((prev) => {
      const next = new Set(prev)
      if (next.has(key)) next.delete(key)
      else next.add(key)
      return next
    })
  }

  function toggleAvailability(a: string) {
    setAvailability((prev) => {
      const next = new Set(prev)
      if (next.has(a)) next.delete(a)
      else next.add(a)
      return next
    })
  }

  function handlePhotoChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return

    if (file.size > 50 * 1024 * 1024) {
      setError('Photo must be under 50MB')
      return
    }

    setPhotoFile(file)
    setPhotoPreview(URL.createObjectURL(file))
    setError(null)
  }

  function handleClipChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return

    if (file.size > 50 * 1024 * 1024) {
      setError('Clip must be under 50MB')
      return
    }

    setClipFile(file)
    setError(null)
  }

  function removePhoto(e: React.MouseEvent) {
    e.preventDefault()
    e.stopPropagation()
    setPhotoFile(null)
    if (photoPreview) URL.revokeObjectURL(photoPreview)
    setPhotoPreview(null)
  }

  function removeClip(e: React.MouseEvent) {
    e.preventDefault()
    e.stopPropagation()
    setClipFile(null)
  }

  function formatFileSize(bytes: number): string {
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
  }

  async function handleCompleteProfile() {
    setIsSubmitting(true)
    setError(null)

    try {
      const sessionStr = localStorage.getItem('mf_session')
      const session = sessionStr
        ? (JSON.parse(sessionStr) as { access_token?: string })
        : null
      const token = session?.access_token
      if (!token) throw new Error('Not logged in')

      // 1. Upload photo (optional)
      if (photoFile) {
        await uploadMedia(photoFile, 'photo', true, token)
      }

      // 2. Upload clip (optional — skip silently if not provided)
      if (clipFile) {
        const clipType = clipFile.type.startsWith('video/') ? 'video' : 'audio'
        await uploadMedia(clipFile, clipType as 'audio' | 'video', false, token)
      }

      // 3. Create profile record
      await createProfile(
        {
          name: name.trim() || 'Musician',
          age: parseInt(age) || 18,
          city: selectedCity || 'Chennai',
          neighborhood: selectedNeighborhood || '',
          instrument: selectedInst || 'Guitar',
          skill_level: SKILL_MAP[selectedSkill] ?? 'Intermediate',
          genres: [...selectedGenres],
          looking_for: [...lookingFor],
          bio: bio.trim(),
          influences: influences.trim(),
          availability: [...availability],
          is_available_for_session: isAvailableForSession,
        },
        token,
      )

      // 4. Social links (optional)
      const links: { platform: string; url: string }[] = []
      if (socialLinks.instagram.trim())
        links.push({ platform: 'instagram', url: socialLinks.instagram.trim() })
      if (socialLinks.youtube.trim())
        links.push({ platform: 'youtube', url: socialLinks.youtube.trim() })
      if (socialLinks.soundcloud.trim())
        links.push({ platform: 'soundcloud', url: socialLinks.soundcloud.trim() })
      if (links.length > 0) {
        await createSocialLinks(links, token)
      }

      // 5. Mark profile complete in session
      const raw = localStorage.getItem('mf_session')
      if (raw) {
        localStorage.setItem(
          'mf_session',
          JSON.stringify({ ...JSON.parse(raw), profile_completed: true }),
        )
      }

      if (onComplete) onComplete()
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Profile setup failed. Please try again.')
      setIsSubmitting(false)
    }
  }

  return (
    <div>
      {/* Header */}
      <div className="setup-header fade-up d1">
        {step > 1 && <button className="back-btn" onClick={prev}>‹</button>}
        {step === 1 && <div style={{ width: 34 }} />}
        <span className="setup-nav-title">{STEP_TITLES[step - 1]}</span>
        <div style={{ width: 34 }} />
      </div>

      {/* Progress bar */}
      <div className="progress-track">
        <div
          className="progress-fill"
          style={{ width: `${(step / totalSteps) * 100}%` }}
        />
      </div>

      {/* Step 1 — Name, Age, Instrument, Skill */}
      {step === 1 && (
        <div className="setup-body fade-up d2">
          <div className="setup-step-label">Step 1 of 6</div>
          <div className="setup-h">What do<br />you play?</div>
          <div className="setup-desc">Tell us about yourself.</div>

          <div className="input-section">
            <label className="input-label" htmlFor="name">
              Name
            </label>
            <input
              id="name"
              type="text"
              className="text-input"
              placeholder="Your name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              maxLength={50}
            />
          </div>

          <div className="input-section">
            <label className="input-label" htmlFor="age">
              Age
            </label>
            <input
              id="age"
              type="number"
              className="text-input"
              placeholder="Your age"
              value={age}
              onChange={(e) => setAge(e.target.value)}
              min="16"
              max="100"
            />
          </div>

          <div className="input-section">
            <label className="input-label">Primary Instrument</label>
            <div className="inst-grid">
              {INSTRUMENTS.map((inst) => (
                <div
                  key={inst.name}
                  className={`inst-card${selectedInst === inst.name ? ' on' : ''}`}
                  onClick={() => setSelectedInst(inst.name)}
                >
                  <span className="inst-icon">{inst.icon}</span>
                  <div className="inst-name">{inst.name}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="skill-row">
            {SKILL_LEVELS.map((sk) => (
              <div
                key={sk.key}
                className={`sk sk-${sk.key}${selectedSkill === sk.key ? ' on' : ''}`}
                onClick={() => setSelectedSkill(sk.key)}
              >
                <div className="sk-dot" />
                <div className="sk-name">{sk.label}</div>
                <div className="sk-note">{sk.note}</div>
              </div>
            ))}
          </div>

          <button
            className="cta-btn"
            onClick={next}
            disabled={!isStepValid(1)}
            style={{ opacity: isStepValid(1) ? 1 : 0.4 }}
          >
            Continue
          </button>
        </div>
      )}

      {/* Step 2 — Genres */}
      {step === 2 && (
        <div className="setup-body fade-up d2">
          <div className="setup-step-label">Step 2 of 6</div>
          <div className="setup-h">What's your<br />sound?</div>
          <div className="setup-desc">Pick up to 5 genres.</div>

          <div className="genre-wrap">
            {GENRES.map((g) => (
              <div
                key={g}
                className={`gchip${selectedGenres.has(g) ? ' on' : ''}`}
                onClick={() => toggleGenre(g)}
              >
                {g}
              </div>
            ))}
          </div>

          <div className="setup-btn-stack">
            <button className="cta-btn cta-ghost" onClick={prev}>
              ← Back
            </button>
            <button
              className="cta-btn"
              onClick={next}
              disabled={!isStepValid(2)}
              style={{ opacity: isStepValid(2) ? 1 : 0.4 }}
            >
              Continue
            </button>
          </div>
        </div>
      )}

      {/* Step 3 — Location */}
      {step === 3 && (
        <div className="setup-body fade-up d2">
          <div className="setup-step-label">Step 3 of 6</div>
          <div className="setup-h">Where are<br />you based?</div>
          <div className="setup-desc">Select your city and neighborhood.</div>

          {/* City Selection */}
          {!selectedCity && (
            <div className="city-grid">
              {CITIES.map((city) => (
                <div
                  key={city}
                  className="city-card"
                  onClick={() => setSelectedCity(city)}
                >
                  <span className="city-icon">
                    {city === 'Chennai' ? '🏖️' : '🌳'}
                  </span>
                  <div className="city-name">{city}</div>
                </div>
              ))}
            </div>
          )}

          {/* Neighborhood Selection */}
          {selectedCity && (
            <>
              <div className="loc-selected">
                <span className="loc-label">City:</span>
                <span className="loc-val">{selectedCity}</span>
                <button
                  className="loc-change"
                  onClick={() => {
                    setSelectedCity(null)
                    setSelectedNeighborhood(null)
                  }}
                >
                  Change
                </button>
              </div>

              <div className="neighborhood-wrap">
                {AREAS_BY_CITY[selectedCity].map((n) => (
                  <div
                    key={n}
                    className={`gchip${selectedNeighborhood === n ? ' on' : ''}`}
                    onClick={() => setSelectedNeighborhood(n)}
                  >
                    {n}
                  </div>
                ))}
              </div>
            </>
          )}

          <div className="setup-btn-stack">
            <button className="cta-btn cta-ghost" onClick={prev}>
              ← Back
            </button>
            <button
              className="cta-btn"
              onClick={next}
              disabled={!isStepValid(3)}
              style={{ opacity: isStepValid(3) ? 1 : 0.4 }}
            >
              Continue
            </button>
          </div>
        </div>
      )}

      {/* Step 4 — Looking For */}
      {step === 4 && (
        <div className="setup-body fade-up d2">
          <div className="setup-step-label">Step 4 of 6</div>
          <div className="setup-h">What are you<br />looking for?</div>
          <div className="setup-desc">Select all that apply.</div>

          <div className="option-cards">
            {LOOKING_FOR_OPTIONS.map((opt) => (
              <div
                key={opt.key}
                className={`option-card${lookingFor.has(opt.key) ? ' on' : ''}`}
                onClick={() => toggleLookingFor(opt.key)}
              >
                <span className="opt-icon">{opt.icon}</span>
                <div className="opt-content">
                  <div className="opt-title">{opt.title}</div>
                  <div className="opt-desc">{opt.description}</div>
                </div>
                <div className="opt-check">
                  {lookingFor.has(opt.key) ? '✓' : ''}
                </div>
              </div>
            ))}
          </div>

          <div className="setup-btn-stack">
            <button className="cta-btn cta-ghost" onClick={prev}>
              ← Back
            </button>
            <button
              className="cta-btn"
              onClick={next}
              disabled={!isStepValid(4)}
              style={{ opacity: isStepValid(4) ? 1 : 0.4 }}
            >
              Continue
            </button>
          </div>
        </div>
      )}

      {/* Step 5 — Availability */}
      {step === 5 && (
        <div className="setup-body fade-up d2">
          <div className="setup-step-label">Step 5 of 6</div>
          <div className="setup-h">When are you<br />free?</div>
          <div className="setup-desc">Select your typical availability.</div>

          <div className="availability-wrap">
            {AVAILABILITY_OPTIONS.map((a) => (
              <div
                key={a}
                className={`gchip${availability.has(a) ? ' on' : ''}`}
                onClick={() => toggleAvailability(a)}
              >
                {a}
              </div>
            ))}
          </div>

          <div className="session-toggle-section">
            <div className="toggle-row">
              <div className="toggle-content">
                <div className="toggle-title">Available for Session Work</div>
                <div className="toggle-desc">
                  Show up in session musician searches
                </div>
              </div>
              <button
                className={`ios-toggle${isAvailableForSession ? ' on' : ''}`}
                onClick={() => setIsAvailableForSession(!isAvailableForSession)}
                aria-label="Toggle session availability"
              >
                <div className="toggle-knob" />
              </button>
            </div>
          </div>

          <div className="setup-btn-stack">
            <button className="cta-btn cta-ghost" onClick={prev}>
              ← Back
            </button>
            <button
              className="cta-btn"
              onClick={next}
              disabled={!isStepValid(5)}
              style={{ opacity: isStepValid(5) ? 1 : 0.4 }}
            >
              Continue
            </button>
          </div>
        </div>
      )}

      {/* Step 6 — Media & Bio */}
      {step === 6 && (
        <div className="setup-body fade-up d2">
          <div className="setup-step-label">Step 6 of 6</div>
          <div className="setup-h">Show your<br />sound</div>
          <div className="setup-desc">
            Upload a photo and clip to complete your profile.
          </div>

          {/* Photo Upload */}
          <div className="upload-section">
            <div className="upload-label">Profile Photo</div>
            <input
              type="file"
              id="photo-input"
              accept="image/jpeg,image/png"
              onChange={handlePhotoChange}
              style={{ display: 'none' }}
            />
            <label htmlFor="photo-input" className="upload-box">
              {photoPreview ? (
                <div className="photo-preview-wrap">
                  <img
                    src={photoPreview}
                    alt="Preview"
                    className="photo-preview"
                  />
                  <button className="preview-remove" onClick={removePhoto}>
                    ×
                  </button>
                </div>
              ) : (
                <div className="upload-prompt">
                  <span className="upload-icon">📷</span>
                  <div className="upload-text">Tap to upload photo</div>
                  <div className="upload-hint">JPG or PNG, max 50MB</div>
                </div>
              )}
            </label>
          </div>

          {/* Clip Upload */}
          <div className="upload-section">
            <div className="upload-label">
              Audio/Video Clip <span className="req-badge">Required</span>
            </div>
            <input
              type="file"
              id="clip-input"
              accept="audio/mpeg,audio/wav,video/mp4"
              onChange={handleClipChange}
              style={{ display: 'none' }}
            />
            <label htmlFor="clip-input" className="upload-box">
              {clipFile ? (
                <div className="clip-info">
                  <span className="clip-icon">
                    {clipFile.type.startsWith('video') ? '🎥' : '🎵'}
                  </span>
                  <div className="clip-details">
                    <div className="clip-name">{clipFile.name}</div>
                    <div className="clip-size">{formatFileSize(clipFile.size)}</div>
                  </div>
                  <button className="preview-remove" onClick={removeClip}>
                    ×
                  </button>
                </div>
              ) : (
                <div className="upload-prompt">
                  <span className="upload-icon">🎵</span>
                  <div className="upload-text">Tap to upload clip</div>
                  <div className="upload-hint">MP3, WAV, or MP4, max 50MB</div>
                </div>
              )}
            </label>
          </div>

          {/* Bio */}
          <div className="input-section">
            <label className="input-label" htmlFor="bio">
              Bio
            </label>
            <textarea
              id="bio"
              className="text-input"
              placeholder="Tell us about your musical journey..."
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              maxLength={500}
              rows={4}
            />
            <div className="char-count">{bio.length}/500</div>
          </div>

          {/* Influences */}
          <div className="input-section">
            <label className="input-label" htmlFor="influences">
              Musical Influences
            </label>
            <input
              id="influences"
              type="text"
              className="text-input"
              placeholder="e.g., Pink Floyd, A.R. Rahman, John Mayer"
              value={influences}
              onChange={(e) => setInfluences(e.target.value)}
              maxLength={200}
            />
          </div>

          {/* Social Links */}
          <div className="social-section">
            <div className="section-title">
              Social Links <span className="opt-badge">Optional</span>
            </div>
            <div className="social-inputs">
              <div className="social-input-row">
                <span className="social-icon">📷</span>
                <input
                  type="text"
                  className="text-input"
                  placeholder="Instagram username"
                  value={socialLinks.instagram}
                  onChange={(e) =>
                    setSocialLinks({ ...socialLinks, instagram: e.target.value })
                  }
                />
              </div>
              <div className="social-input-row">
                <span className="social-icon">📺</span>
                <input
                  type="text"
                  className="text-input"
                  placeholder="YouTube channel"
                  value={socialLinks.youtube}
                  onChange={(e) =>
                    setSocialLinks({ ...socialLinks, youtube: e.target.value })
                  }
                />
              </div>
              <div className="social-input-row">
                <span className="social-icon">🔊</span>
                <input
                  type="text"
                  className="text-input"
                  placeholder="SoundCloud profile"
                  value={socialLinks.soundcloud}
                  onChange={(e) =>
                    setSocialLinks({ ...socialLinks, soundcloud: e.target.value })
                  }
                />
              </div>
            </div>
          </div>

          {error && <div className="setup-error">{error}</div>}

          <div className="setup-btn-stack">
            <button
              className="cta-btn cta-ghost"
              onClick={prev}
              disabled={isSubmitting}
            >
              ← Back
            </button>
            <button
              className="cta-btn"
              onClick={handleCompleteProfile}
              disabled={!isStepValid(6) || isSubmitting}
              style={{ opacity: !isStepValid(6) || isSubmitting ? 0.4 : 1 }}
            >
              {isSubmitting ? 'Creating Profile...' : 'Complete Profile ✓'}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
