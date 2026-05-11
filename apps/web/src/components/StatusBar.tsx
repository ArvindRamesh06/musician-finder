export default function StatusBar() {
  return (
    <div className="status">
      <span className="status-time">9:41</span>
      <div className="status-icons">
        {/* Signal bars */}
        <svg width="17" height="12" viewBox="0 0 17 12" fill="none">
          <rect x="0" y="3" width="3" height="9" rx="1" fill="currentColor" />
          <rect x="4.5" y="2" width="3" height="10" rx="1" fill="currentColor" />
          <rect x="9" y="0" width="3" height="12" rx="1" fill="currentColor" />
          <rect x="13.5" y="0" width="3" height="12" rx="1" fill="currentColor" opacity="0.3" />
        </svg>
        {/* WiFi */}
        <svg width="16" height="12" viewBox="0 0 16 12">
          <path d="M8 2.4C10.8 2.4 13.3 3.5 15.1 5.3L16 4.4C13.9 2.3 11.1 1 8 1 4.9 1 2.1 2.3 0 4.4l.9.9C2.7 3.5 5.2 2.4 8 2.4z" fill="currentColor" />
          <path d="M8 5.2c1.9 0 3.6.8 4.8 2l.9-.9C12.3 4.9 10.3 4 8 4s-4.3.9-5.7 2.3l.9.9C4.4 6 6.1 5.2 8 5.2z" fill="currentColor" />
          <path d="M8 8c1 0 1.9.4 2.5 1.1l.9-.9C10.5 7.2 9.3 6.8 8 6.8s-2.5.4-3.4 1.4l.9.9C6.1 8.4 7 8 8 8z" fill="currentColor" />
          <circle cx="8" cy="11" r="1" fill="currentColor" />
        </svg>
        {/* Battery */}
        <svg width="25" height="12" viewBox="0 0 25 12">
          <rect x="0" y="1" width="22" height="10" rx="3.5" stroke="currentColor" strokeWidth="1.2" fill="none" />
          <rect x="22.5" y="3.5" width="2" height="5" rx="1" fill="currentColor" opacity="0.4" />
          <rect x="1.5" y="2.5" width="17" height="7" rx="2" fill="currentColor" />
        </svg>
      </div>
    </div>
  )
}
