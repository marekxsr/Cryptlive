import { useState } from 'react'

type User = {
  id: number
  username: string
  email: string
}

type HeaderProps = {
  view: 'market' | 'portfolio'
  onViewChange: (view: 'market' | 'portfolio') => void
  searchQuery: string
  onSearchChange: (query: string) => void
  user: User | null
  onProfileClick: () => void
  onLogout: () => void
}

export default function Header({
  view,
  onViewChange,
  searchQuery,
  onSearchChange,
  user,
  onProfileClick,
  onLogout,
}: HeaderProps) {
  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false)

  function handleProfileClick() {
    if (!user) {
      onProfileClick()
      return
    }

    setIsProfileMenuOpen((previous) => !previous)
  }

  return (
    <header className="site-header">
      <div className="site-logo">Cryptlive</div>

      <nav className="site-nav" aria-label="Main navigation">
        <button
          type="button"
          className={`nav-tab ${view === 'market' ? 'active' : ''}`}
          onClick={() => onViewChange('market')}
        >
          Market
        </button>

        <button
          type="button"
          className={`nav-tab ${view === 'portfolio' ? 'active' : ''}`}
          onClick={() => onViewChange('portfolio')}
        >
          Watchlist
        </button>
      </nav>

      <div className="header-search">
        <input
          type="search"
          placeholder="Search coins..."
          aria-label="Search coins"
          value={searchQuery}
          onChange={(event) => onSearchChange(event.target.value)}
        />
      </div>

      <div className="profile-container">
        <button
          type="button"
          className="profile-button"
          aria-label={user ? `Profile: ${user.username}` : 'Sign in'}
          aria-expanded={isProfileMenuOpen}
          onClick={handleProfileClick}
        >
          {user ? user.username.charAt(0).toUpperCase() : 'A'}
        </button>

        {user && isProfileMenuOpen && (
          <div className="profile-menu">
            <div className="profile-menu-info">
              <strong>{user.username}</strong>
              <span>{user.email}</span>
            </div>

            <button
              type="button"
              className="profile-logout"
              onClick={() => {
                setIsProfileMenuOpen(false)
                onLogout()
              }}
            >
              Sign out
            </button>
          </div>
        )}
      </div>
    </header>
  )
}
