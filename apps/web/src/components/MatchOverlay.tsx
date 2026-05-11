import { useNavigate } from 'react-router-dom'
import type { MatchData } from '../App'

interface Props {
  musician: MatchData
  onClose: () => void
}

export default function MatchOverlay({ musician, onClose }: Props) {
  const navigate = useNavigate()

  function handleSendMessage() {
    onClose()
    navigate('/messages')
  }

  return (
    <div className="match-overlay" onClick={onClose}>
      <div className="match-sheet" onClick={(e) => e.stopPropagation()}>
        <div className="sheet-handle" />
        <div className="match-avis">
          <div className="match-av">🎸</div>
          <div className="match-av-sep">✕</div>
          <div className="match-av">{musician.emoji}</div>
        </div>
        <div className="match-label">It's a match</div>
        <div className="match-title">
          You both want<br />to jam! 🎶
        </div>
        <div className="match-sub">
          You and {musician.name} liked each other.<br />
          Say hello and plan your first jam.
        </div>
        <div className="match-btns">
          <button className="match-btn p" onClick={handleSendMessage}>
            Send a Message
          </button>
          <button className="match-btn s" onClick={onClose}>
            Keep Swiping
          </button>
        </div>
      </div>
    </div>
  )
}
