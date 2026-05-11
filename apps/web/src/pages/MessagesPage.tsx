import { useState, useRef, useEffect, useCallback } from 'react'
import {
  fetchMatches, fetchMessages, sendMessage,
  type BackendMatch, type BackendMessage,
} from '../lib/api'
import { showToast } from '../lib/api'

// ── Types ─────────────────────────────────────────────────────────────────────

interface ChatEntry {
  id: string            // match id
  otherUserId: string
  emoji: string
  name: string
  time: string
  preview: string
  unread: number
  lastMessageAt: string | null
}

interface Message {
  id: string
  text: string
  sent: boolean
  time: string
  type?: 'audio'
  pending?: boolean
}

// ── Helpers ───────────────────────────────────────────────────────────────────

function getCurrentUserId(): string {
  const raw = localStorage.getItem('mf_session')
  if (!raw) return ''
  const s = JSON.parse(raw) as { user?: { id?: string } }
  return s?.user?.id ?? ''
}

function relativeTime(dateStr: string): string {
  const date = new Date(dateStr)
  const diffMs = Date.now() - date.getTime()
  const mins = Math.floor(diffMs / 60000)
  if (mins < 2) return 'now'
  if (mins < 60) return `${mins}m`
  const hrs = Math.floor(mins / 60)
  if (hrs < 24) return `${hrs}h`
  const days = Math.floor(hrs / 24)
  if (days === 1) return 'Yesterday'
  return date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })
}

function mapMessage(m: BackendMessage, currentUserId: string): Message {
  return {
    id: m.id,
    text: m.content,
    sent: m.sender_id === currentUserId,
    time: new Date(m.created_at).toLocaleTimeString('en-IN', {
      hour: '2-digit', minute: '2-digit',
    }),
    type: m.type === 'audio' ? 'audio' : undefined,
  }
}

function buildChatEntry(
  match: BackendMatch,
  currentUserId: string,
  lastMsg: BackendMessage | null,
): ChatEntry {
  const otherUser =
    match.user1_id === currentUserId ? match.user2 : match.user1
  const name = otherUser?.name ?? 'Unknown'
  const preview = lastMsg
    ? lastMsg.type === 'audio'
      ? '🎵 Audio clip'
      : lastMsg.content.slice(0, 60)
    : 'Tap to say hi!'

  return {
    id: match.id,
    otherUserId: otherUser?.id ?? '',
    emoji: '🎵',
    name,
    time: lastMsg
      ? relativeTime(lastMsg.created_at)
      : relativeTime(match.matched_at),
    preview,
    unread: 0,
    lastMessageAt: lastMsg?.created_at ?? null,
  }
}

// ── Chat View ──────────────────────────────────────────────────────────────────

interface ChatViewProps {
  chat: ChatEntry
  onBack: () => void
}

function ChatView({ chat, onBack }: ChatViewProps) {
  const currentUserId = getCurrentUserId()
  const [messages, setMessages] = useState<Message[]>([])
  const [loadingMsgs, setLoadingMsgs] = useState(true)
  const [text, setText] = useState('')
  const [sending, setSending] = useState(false)
  const bottomRef = useRef<HTMLDivElement>(null)
  const pendingRef = useRef<Set<string>>(new Set())

  const loadMessages = useCallback(async () => {
    try {
      const data = await fetchMessages(chat.id)
      setMessages((prev) => {
        const mapped = data.map((m) => mapMessage(m, currentUserId))
        // Keep any pending messages not yet confirmed
        const pending = prev.filter((m) => pendingRef.current.has(m.id))
        const confirmedIds = new Set(mapped.map((m) => m.id))
        // Remove pending that are now confirmed
        pending.forEach((m) => {
          if (confirmedIds.has(m.id)) pendingRef.current.delete(m.id)
        })
        const stillPending = pending.filter((m) => pendingRef.current.has(m.id))
        return [...mapped, ...stillPending]
      })
    } catch {
      // Silently ignore poll errors
    }
  }, [chat.id, currentUserId])

  // Initial load
  useEffect(() => {
    setLoadingMsgs(true)
    loadMessages().finally(() => setLoadingMsgs(false))
  }, [loadMessages])

  // Poll every 10s
  useEffect(() => {
    const interval = setInterval(loadMessages, 10000)
    return () => clearInterval(interval)
  }, [loadMessages])

  // Auto-scroll on new messages
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  async function handleSend() {
    const trimmed = text.trim()
    if (!trimmed || sending) return

    const tempId = `temp-${Date.now()}`
    const timeStr = new Date().toLocaleTimeString('en-IN', {
      hour: '2-digit', minute: '2-digit',
    })
    const optimistic: Message = {
      id: tempId,
      text: trimmed,
      sent: true,
      time: timeStr,
      pending: true,
    }
    pendingRef.current.add(tempId)
    setMessages((prev) => [...prev, optimistic])
    setText('')
    setSending(true)

    try {
      const real = await sendMessage(chat.id, trimmed)
      pendingRef.current.delete(tempId)
      setMessages((prev) =>
        prev.map((m) => (m.id === tempId ? mapMessage(real, currentUserId) : m)),
      )
    } catch (e: unknown) {
      pendingRef.current.delete(tempId)
      setMessages((prev) => prev.filter((m) => m.id !== tempId))
      showToast(e instanceof Error ? e.message : 'Failed to send message', 'error')
    } finally {
      setSending(false)
    }
  }

  function onKeyDown(e: React.KeyboardEvent) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      void handleSend()
    }
  }

  return (
    <div className="chat-page">
      <div className="chat-page-header">
        <button className="back-btn" onClick={onBack}>‹</button>
        <div className="chat-page-identity">
          <div className="chat-page-av">{chat.emoji}</div>
          <div>
            <div className="chat-page-name">{chat.name}</div>
            <div className="chat-page-sub">Matched musician</div>
          </div>
        </div>
        <button className="icon-btn" style={{ fontSize: 14 }}>⋯</button>
      </div>

      <div className="chat-messages">
        {loadingMsgs ? (
          <div style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: 8 }}>
            {[...Array(4)].map((_, i) => (
              <div key={i} className={`skel`} style={{
                width: `${50 + (i % 3) * 15}%`,
                height: 36,
                borderRadius: 18,
                alignSelf: i % 2 === 0 ? 'flex-start' : 'flex-end',
              }} />
            ))}
          </div>
        ) : messages.length === 0 ? (
          <div style={{
            flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center',
            flexDirection: 'column', gap: 8, color: 'var(--text3)', padding: 24,
          }}>
            <div style={{ fontSize: 32 }}>{chat.emoji}</div>
            <div style={{ fontWeight: 600, color: 'var(--text2)' }}>
              You matched with {chat.name}!
            </div>
            <div style={{ fontSize: 13, textAlign: 'center' }}>
              Say hello and start the conversation
            </div>
          </div>
        ) : (
          messages.map((msg) => (
            <div
              key={msg.id}
              className={`bubble-row${msg.sent ? ' sent' : ' recv'}`}
              style={{ opacity: msg.pending ? 0.6 : 1 }}
            >
              {msg.type === 'audio' ? (
                <div className={`bubble bubble-audio${msg.sent ? ' bubble-sent' : ''}`}>
                  <button className="bubble-play">▶</button>
                  <div className="bubble-wave">
                    {[...Array(12)].map((_, i) => (
                      <div key={i} className="wb" style={{ animationPlayState: 'paused', opacity: 0.6 }} />
                    ))}
                  </div>
                </div>
              ) : (
                <div className={`bubble${msg.sent ? ' bubble-sent' : ''}`}>
                  {msg.text}
                </div>
              )}
              <div className={`bubble-time${msg.sent ? ' sent' : ''}`}>{msg.time}</div>
            </div>
          ))
        )}
        <div ref={bottomRef} />
      </div>

      <div className="chat-input-bar">
        <button className="chat-input-icon">🎵</button>
        <input
          className="chat-input"
          placeholder="Message..."
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={onKeyDown}
        />
        <button
          className={`chat-send-btn${text.trim() ? ' active' : ''}`}
          onClick={() => void handleSend()}
          disabled={!text.trim() || sending}
        >
          {sending ? <span className="btn-spinner" style={{ width: 14, height: 14 }} /> : '↑'}
        </button>
      </div>
    </div>
  )
}

// ── Messages Page ──────────────────────────────────────────────────────────────

export default function MessagesPage() {
  const currentUserId = getCurrentUserId()
  const [chats, setChats] = useState<ChatEntry[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedChat, setSelectedChat] = useState<ChatEntry | null>(null)

  useEffect(() => {
    async function load() {
      try {
        const matches = await fetchMatches()
        // Fetch last message for each match in parallel
        const enriched = await Promise.all(
          matches.map(async (match: BackendMatch) => {
            try {
              const msgs = await fetchMessages(match.id)
              return buildChatEntry(match, currentUserId, msgs[msgs.length - 1] ?? null)
            } catch {
              return buildChatEntry(match, currentUserId, null)
            }
          }),
        )
        // Sort: chats with messages first (by most recent), then new matches
        enriched.sort((a, b) => {
          if (a.lastMessageAt && b.lastMessageAt) {
            return new Date(b.lastMessageAt).getTime() - new Date(a.lastMessageAt).getTime()
          }
          if (a.lastMessageAt) return -1
          if (b.lastMessageAt) return 1
          return 0
        })
        setChats(enriched)
      } catch (e: unknown) {
        showToast(e instanceof Error ? e.message : 'Failed to load matches', 'error')
      } finally {
        setLoading(false)
      }
    }
    void load()
  }, [currentUserId])

  if (selectedChat) {
    return <ChatView chat={selectedChat} onBack={() => setSelectedChat(null)} />
  }

  const newMatches = chats.filter((c) => !c.lastMessageAt)
  const chatList = chats.filter((c) => c.lastMessageAt !== null)

  return (
    <div>
      <div className="msgs-header fade-up d1">
        <div className="msgs-title">Messages</div>
        <button className="icon-btn">✏</button>
      </div>

      {loading ? (
        <div style={{ padding: '16px' }}>
          {/* Skeleton: new matches row */}
          <div className="skel" style={{ width: 100, height: 13, marginBottom: 12 }} />
          <div style={{ display: 'flex', gap: 16, marginBottom: 20 }}>
            {[...Array(4)].map((_, i) => (
              <div key={i} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
                <div className="skel" style={{ width: 52, height: 52, borderRadius: '50%' }} />
                <div className="skel" style={{ width: 40, height: 11 }} />
              </div>
            ))}
          </div>
          {/* Skeleton: chat rows */}
          {[...Array(3)].map((_, i) => (
            <div key={i} style={{ display: 'flex', gap: 12, alignItems: 'center', padding: '12px 0', borderBottom: '0.5px solid var(--border)' }}>
              <div className="skel" style={{ width: 48, height: 48, borderRadius: '50%', flexShrink: 0 }} />
              <div style={{ flex: 1 }}>
                <div className="skel" style={{ width: '60%', height: 14, marginBottom: 6 }} />
                <div className="skel" style={{ width: '85%', height: 12 }} />
              </div>
            </div>
          ))}
        </div>
      ) : chats.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '60px 24px', color: 'var(--text3)' }}>
          <div style={{ fontSize: 40, marginBottom: 12 }}>💬</div>
          <div style={{ fontWeight: 600, color: 'var(--text2)', marginBottom: 6 }}>No matches yet</div>
          <div style={{ fontSize: 13 }}>Start swiping to find your bandmates!</div>
        </div>
      ) : (
        <>
          {/* New matches row */}
          {newMatches.length > 0 && (
            <div className="new-matches-section fade-up d2">
              <div className="section-label">New Matches</div>
              <div className="avatars-row">
                {newMatches.map((c) => (
                  <div
                    key={c.id}
                    className="new-m"
                    onClick={() => setSelectedChat(c)}
                  >
                    <div className="av-ring unread">
                      <div className="av-inner">{c.emoji}</div>
                    </div>
                    <span className="av-name">{c.name.split(' ')[0]}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {chatList.length > 0 && (
            <>
              <div className="chat-divider" />
              <div className="fade-up d3">
                {chatList.map((chat) => (
                  <div
                    key={chat.id}
                    className="chat-row"
                    onClick={() => setSelectedChat(chat)}
                  >
                    <div className="chat-av">{chat.emoji}</div>
                    <div className="chat-row-info">
                      <div className="chat-row-top">
                        <span className="chat-rname">{chat.name}</span>
                        <span className="chat-rtime">
                          {chat.time}{' '}
                          <span style={{ color: 'var(--text4)', fontSize: 11 }}>›</span>
                        </span>
                      </div>
                      <div className={`chat-preview${chat.unread > 0 ? ' unread' : ''}`}>
                        {chat.preview}
                      </div>
                    </div>
                    {chat.unread > 0 && (
                      <div className="unread-badge">{chat.unread}</div>
                    )}
                  </div>
                ))}
              </div>
            </>
          )}

          {/* If only new matches (no chat history yet) */}
          {chatList.length === 0 && newMatches.length > 0 && (
            <div style={{ textAlign: 'center', padding: '32px 24px', color: 'var(--text3)', fontSize: 13 }}>
              Say hi to your matches to start chatting!
            </div>
          )}
        </>
      )}
    </div>
  )
}
