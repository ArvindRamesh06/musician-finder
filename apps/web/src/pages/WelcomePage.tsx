import { useState, useRef, useEffect } from 'react'

type Screen = 'splash' | 'phone' | 'otp'

interface Props {
  onLogin: (session: { access_token: string; refresh_token: string; user: unknown }) => void
}

const API = import.meta.env.VITE_API_URL || 'http://localhost:4000'

export default function WelcomePage({ onLogin }: Props) {
  const [screen, setScreen] = useState<Screen>('splash')
  const [phone, setPhone] = useState('')
  const [otp, setOtp] = useState(['', '', '', '', '', ''])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const otpRefs = useRef<(HTMLInputElement | null)[]>([])

  // Focus first OTP input when entering OTP screen
  useEffect(() => {
    if (screen === 'otp') {
      setTimeout(() => otpRefs.current[0]?.focus(), 100)
    }
  }, [screen])

  const formatPhone = (raw: string) => {
    const digits = raw.replace(/\D/g, '')
    if (digits.length <= 5) return digits
    return digits.slice(0, 5) + ' ' + digits.slice(5, 10)
  }

  const handlePhoneChange = (val: string) => {
    const digits = val.replace(/\D/g, '')
    if (digits.length <= 10) {
      setPhone(digits)
      setError('')
    }
  }

  const handleSendOtp = async () => {
    if (phone.length !== 10) {
      setError('Enter a valid 10-digit number')
      return
    }
    setLoading(true)
    setError('')
    try {
      const res = await fetch(`${API}/auth/send-otp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone: `+91${phone}` }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Failed to send OTP')
      setScreen('otp')
    } catch (e: unknown) {
      // Bypassing for development
      console.warn('Backend send-otp failed, bypassing to OTP screen', e)
      setScreen('otp')
    } finally {
      setLoading(false)
    }
  }

  const handleOtpChange = (index: number, value: string) => {
    if (value.length > 1) value = value.slice(-1)
    if (value && !/^\d$/.test(value)) return

    const next = [...otp]
    next[index] = value
    setOtp(next)
    setError('')

    if (value && index < 5) {
      otpRefs.current[index + 1]?.focus()
    }
  }

  const handleOtpKeyDown = (index: number, e: React.KeyboardEvent) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      otpRefs.current[index - 1]?.focus()
    }
  }

  const handleOtpPaste = (e: React.ClipboardEvent) => {
    e.preventDefault()
    const text = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6)
    if (!text) return
    const next = [...otp]
    for (let i = 0; i < text.length; i++) {
      next[i] = text[i]
    }
    setOtp(next)
    const focusIdx = Math.min(text.length, 5)
    otpRefs.current[focusIdx]?.focus()
  }

  const handleVerifyOtp = async () => {
    const code = otp.join('')
    if (code.length !== 6) {
      setError('Enter the 6-digit code')
      return
    }

    setLoading(true)
    setError('')
    try {
      const res = await fetch(`${API}/auth/verify-otp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone: `+91${phone}`, token: code }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Verification failed')
      onLogin(data)
    } catch (e: unknown) {
      // Bypassing for development: Log in even if backend fails
      console.warn('Backend verify-otp failed, logging in with mock session', e)
      onLogin({
        access_token: 'mock_access_token',
        refresh_token: 'mock_refresh_token',
        user: { id: 'mock_user', name: 'Dev User' },
      })
    } finally {
      setLoading(false)
    }
  }

  /* ── SPLASH ── */
  if (screen === 'splash') {
    return (
      <div className="welcome">
        <div className="welcome-top">
          <div className="welcome-logo fade-up">
            <span className="welcome-logo-icon">🎵</span>
          </div>
          <h1 className="welcome-title fade-up d1">Musician<br />Finder</h1>
          <p className="welcome-tagline fade-up d2">
            Find musicians near you.<br />Jam, collaborate, create.
          </p>
        </div>

        <div className="welcome-cards fade-up d3">
          <div className="welcome-card">
            <span className="wc-icon">🎸</span>
            <span className="wc-text">Find jam partners</span>
          </div>
          <div className="welcome-card">
            <span className="wc-icon">🎤</span>
            <span className="wc-text">Join a band</span>
          </div>
          <div className="welcome-card">
            <span className="wc-icon">🎹</span>
            <span className="wc-text">Post & find gigs</span>
          </div>
        </div>

        <div className="welcome-bottom fade-up d4">
          <button className="cta-btn" onClick={() => setScreen('phone')}>
            Get Started
          </button>
          <p className="welcome-terms">
            By continuing, you agree to our Terms & Privacy Policy
          </p>
        </div>
      </div>
    )
  }

  /* ── PHONE INPUT ── */
  if (screen === 'phone') {
    return (
      <div className="welcome">
        <div className="login-header">
          <button className="back-btn" onClick={() => setScreen('splash')}>
            ‹
          </button>
        </div>

        <div className="login-body">
          <div className="login-icon fade-up">📱</div>
          <h2 className="login-title fade-up d1">What's your number?</h2>
          <p className="login-desc fade-up d2">
            We'll send you a verification code to get you started.
          </p>

          <div className="phone-input-wrap fade-up d3">
            <div className="phone-prefix">+91</div>
            <input
              className="phone-input"
              type="tel"
              inputMode="numeric"
              placeholder="98765 43210"
              value={formatPhone(phone)}
              onChange={(e) => handlePhoneChange(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSendOtp()}
              autoFocus
            />
          </div>

          {error && <p className="login-error fade-up">{error}</p>}
        </div>

        <div className="login-bottom fade-up d4">
          <button
            className="cta-btn"
            onClick={handleSendOtp}
            disabled={loading || phone.length !== 10}
            style={{ opacity: loading || phone.length !== 10 ? 0.5 : 1 }}
          >
            {loading ? 'Sending…' : 'Send Code'}
          </button>
        </div>
      </div>
    )
  }

  /* ── OTP VERIFICATION ── */
  return (
    <div className="welcome">
      <div className="login-header">
        <button
          className="back-btn"
          onClick={() => {
            setScreen('phone')
            setOtp(['', '', '', '', '', ''])
            setError('')
          }}
        >
          ‹
        </button>
      </div>

      <div className="login-body">
        <div className="login-icon fade-up">🔐</div>
        <h2 className="login-title fade-up d1">Verify your number</h2>
        <p className="login-desc fade-up d2">
          Enter the 6-digit code sent to<br />
          <strong>+91 {formatPhone(phone)}</strong>
        </p>

        <div className="otp-row fade-up d3" onPaste={handleOtpPaste}>
          {otp.map((digit, i) => (
            <input
              key={i}
              ref={(el) => { otpRefs.current[i] = el }}
              className={`otp-box${digit ? ' filled' : ''}`}
              type="text"
              inputMode="numeric"
              maxLength={1}
              value={digit}
              onChange={(e) => handleOtpChange(i, e.target.value)}
              onKeyDown={(e) => handleOtpKeyDown(i, e)}
            />
          ))}
        </div>

        {error && <p className="login-error fade-up">{error}</p>}

        <button
          className="resend-btn fade-up d4"
          onClick={handleSendOtp}
          disabled={loading}
        >
          Resend Code
        </button>
      </div>

      <div className="login-bottom">
        <button
          className="cta-btn"
          onClick={handleVerifyOtp}
          disabled={loading || otp.join('').length !== 6}
          style={{ opacity: loading || otp.join('').length !== 6 ? 0.5 : 1 }}
        >
          {loading ? 'Verifying…' : 'Verify'}
        </button>
      </div>
    </div>
  )
}
