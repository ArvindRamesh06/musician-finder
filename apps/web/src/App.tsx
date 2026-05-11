import { useState, useEffect } from 'react'
import { Routes, Route } from 'react-router-dom'
import StatusBar from './components/StatusBar'
import NavBar from './components/NavBar'
import MatchOverlay from './components/MatchOverlay'
import DiscoverPage from './pages/DiscoverPage'
import MessagesPage from './pages/MessagesPage'
import GigBoardPage from './pages/GigBoardPage'
import ProfileSetupPage from './pages/ProfileSetupPage'
import WelcomePage from './pages/WelcomePage'

export interface MatchData {
  name: string
  emoji: string
}

interface Session {
  access_token: string
  refresh_token: string
  user: unknown
  profile_completed?: boolean
}

const SESSION_KEY = 'mf_session'

export default function App() {
  const [match, setMatch] = useState<MatchData | null>(null)
  const [session, setSession] = useState<Session | null>(() => {
    const stored = localStorage.getItem(SESSION_KEY)
    if (stored) return JSON.parse(stored)
    return null
    /* Bypass login by returning a mock session
    return {
      access_token: 'mock_access_token',
      refresh_token: 'mock_refresh_token',
      user: { id: 'mock_user', name: 'Mock User' },
      profile_completed: false  // Set to false to test profile setup flow
    }
    */
  })

  useEffect(() => {
    if (session) {
      localStorage.setItem(SESSION_KEY, JSON.stringify(session))
    } else {
      localStorage.removeItem(SESSION_KEY)
    }
  }, [session])

  const handleLogin = (s: Session) => {
    setSession(s)
  }

  // State 1: Not logged in → show welcome/login
  if (!session) {
    return (
      <div className="scene">
        <div className="phone">
          <StatusBar />
          <div className="screen-area">
            <WelcomePage onLogin={handleLogin} />
          </div>
        </div>
      </div>
    )
  }

  // State 2: Logged in but profile not complete → show profile setup
  if (!session.profile_completed) {
    return (
      <div className="scene">
        <div className="phone">
          <StatusBar />
          <div className="screen-area">
            <ProfileSetupPage
              onComplete={() => {
                setSession({ ...session, profile_completed: true })
              }}
            />
          </div>
        </div>
      </div>
    )
  }

  // State 3: Profile complete → show main app
  return (
    <div className="scene">
      <div className="phone">
        <StatusBar />
        <div className="screen-area">
          <Routes>
            <Route path="/" element={<DiscoverPage onMatch={setMatch} />} />
            <Route path="/messages" element={<MessagesPage />} />
            <Route path="/gigs" element={<GigBoardPage />} />
            <Route path="/profile" element={<ProfileSetupPage />} />
          </Routes>
        </div>
        <NavBar />
        {match && (
          <MatchOverlay
            musician={match}
            onClose={() => setMatch(null)}
          />
        )}
      </div>
    </div>
  )
}
