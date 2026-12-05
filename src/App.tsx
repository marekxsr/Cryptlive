import { useEffect, useState } from 'react'
import Header from './components/Header'
import MarketChart from './components/MarketChart'
import { fetchMarketData } from './services/market'
import type { MarketTicker } from './types/market'
import Portfolio from './pages/Portfolio'
import { fetchMarketHistory } from './services/marketHistory'
import type { LivelinePoint } from 'liveline'
import AuthModal from './components/AuthModal'
import {getCurrentUser,logoutUser,type AuthUser,} from './services/auth'
import './styles/auth.css'
import {getFavorites,addFavorite,removeFavorite,} from './services/favorites'

// Define a type for asset details, including name, icon, and CSS class name.
type AssetDetails = {
  name: string
  icon: string
  className: string
}

// Names and icons used to display Kraken market symbols in the dashboard.
const assetDetails: Record<string, AssetDetails> = {
  'BTC/USD': { name: 'Bitcoin', icon: '₿', className: 'btc' },
  'ETH/USD': { name: 'Ethereum', icon: '◆', className: 'eth' },
  'SOL/USD': { name: 'Solana', icon: '≋', className: 'sol' },
  'XRP/USD': { name: 'XRP', icon: 'X', className: 'xrp' },
  'BNB/USD': { name: 'BNB', icon: '◆', className: 'bnb' },
  'DOGE/USD': { name: 'Dogecoin', icon: 'Ð', className: 'doge' },
  'ADA/USD': { name: 'Cardano', icon: '✣', className: 'ada' },
  'AVAX/USD': { name: 'Avalanche', icon: 'A', className: 'avax' },
  'LINK/USD': { name: 'Chainlink', icon: '⬡', className: 'link' },
}

// Format prices with more decimal places for cheaper coins.
function formatPrice(price: number): string {
  return price < 1
    ? `$${price.toFixed(4)}`
    : `$${price.toLocaleString('en-US', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      })}`
}


function App() {
  // Store the currently logged-in user or null if not logged in
  const [user, setUser] = useState<AuthUser | null>(null)
  const [authMode, setAuthMode] = useState<'login' | 'register' | null>(null)
  const [isAuthLoading, setIsAuthLoading] = useState(true)
  useEffect(() => {
  let isActive = true

  getCurrentUser()
    .then((response) => {
      if (isActive) {
        setUser(response.user)
      }
    })
    .catch(() => {
      if (isActive) {
        setUser(null)
      }
    })
    .finally(() => {
      if (isActive) setIsAuthLoading(false)
    })

  return () => {
    isActive = false
  }
}, [])
    // Store historical chart data and the selected timeframe.
  const [chartData, setChartData] = useState<LivelinePoint[]>([])
  const [selectedTimeframe, setSelectedTimeframe] = useState('5m')
  const [chartError, setChartError] = useState('')
  // Store the currently selected cryptocurrency
  const [selectedSymbol, setSelectedSymbol] = useState('BTC/USD')
  // Store the cryptocurrency symbols saved to the watchlist.
  const [favorites, setFavorites] = useState<string[]>([])

  //load the authenticated user's favorites from the database.
useEffect(() => {
  let isActive = true

  if (!user) {
    setFavorites([])
    return
  }

  getFavorites()
    .then((response) => {
      if (isActive) {
        setFavorites(response.favorites)
      }
    })
    .catch((error) => {
      console.error('Failed to load favorites:', error)
    })

  return () => {
    isActive = false
  }
}, [user])
  
  const [view, setView] = useState<'market' | 'portfolio'>('market')// State to manage the current view
  // Store the text entered in the coin search field.
  const [searchQuery, setSearchQuery] = useState('')
  //store the latest market prices received from our backend.
  const [marketData, setMarketData] = useState<MarketTicker[]>([])
    // Find the currently selected cryptocurrency.
  const selectedTicker = marketData.find(
    (ticker) => ticker.symbol === selectedSymbol,
  )

  // Select the top five assets by 24-hour price change.
const trendingAssets = [...marketData]
  .filter((ticker) => assetDetails[ticker.symbol])
  .sort((a, b) => b.changePct - a.changePct)
  .slice(0, 5)

  // Filter available cryptocurrencies by symbol or name.
const filteredMarketData = marketData.filter((ticker) => {
  const asset = assetDetails[ticker.symbol]

  if (!asset) return false

  const query = searchQuery.trim().toLowerCase()

  return (
    ticker.symbol.toLowerCase().includes(query) ||
    asset.name.toLowerCase().includes(query)
  )
})
  //store an error message if the market data request fails.
  const [marketError, setMarketError] = useState('')
  


  // Load market data when the component opens and refresh it every 5 seconds.
  useEffect(() => {
    let isActive = true

    const loadMarketData = async () => {
      try {
        const response = await fetchMarketData()

        // Update the state only while this component is active.
        if (isActive) {
          setMarketData(response.data)
          setMarketError('')
        }
      } catch (error) {
        // Show an error if the backend cannot provide market data.
        if (isActive) {
          setMarketError(
            error instanceof Error ? error.message : 'Failed to load market data',
          )
        }
      }
    }

    // Fetch data immediately when the component opens.
    void loadMarketData()

    // Refresh the data every 5 seconds.
    const intervalId = window.setInterval(() => {
      void loadMarketData()
    }, 5000)
    // Stop refreshing when the component is removed.
    return () => {
      isActive = false
      window.clearInterval(intervalId)
    }
    
  }, [])

    // Load historical Bitcoin prices when the selected timeframe changes.
  useEffect(() => {
    let isActive = true

    const loadChartData = async () => {
      try {
          const history = await fetchMarketHistory(
            selectedSymbol,
            selectedTimeframe,
          )

        if (isActive) {
          console.log(
            `Loaded ${history.length} chart points for ${selectedTimeframe}`,
          )

          setChartData(history)
          setChartError('')
        }
      } catch (error) {
        if (isActive) {
          setChartError(
            error instanceof Error
              ? error.message
              : 'Failed to load chart data',
          )
        }
      }
    }

    void loadChartData()

    return () => {
      isActive = false
    }
  }, [selectedSymbol,selectedTimeframe])

  return (
     <>
      <Header
        view={view}
        onViewChange={setView}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        user={user}
        onProfileClick={() => setAuthMode('login')}
        onLogout={async () => {
        try {
          await logoutUser()
          setUser(null)
        } catch (error) {
          console.error('Failed to log out:', error)
        }
      }}
      />
        {authMode && (
          <AuthModal
            initialMode={authMode}
            onClose={() => setAuthMode(null)}
            onSuccess={(loggedInUser) => {
              setUser(loggedInUser)
              setAuthMode(null)
            }}
          />
        )}

      {/* Pass the current view and the function to change it as props to the Header component */}
      {view === 'portfolio' ? (
      isAuthLoading ? (
        <main className="watchlist-gate">
          <p role="status">Loading your watchlist...</p>
        </main>
      ) : !user ? (
        <main className="watchlist-gate">
          <section className="watchlist-gate-content">
            <div className="watchlist-gate-icon" aria-hidden="true">☆</div>
            <h1>Your personal watchlist</h1>
            <p>
              Sign in or create an account to save your favorite
              cryptocurrencies and access them across devices.
            </p>
            <div className="watchlist-gate-actions">
              <button
                type="button"
                className="watchlist-sign-in"
                onClick={() => setAuthMode('login')}
              >
                Sign in
              </button>
              <button
                type="button"
                className="watchlist-register"
                onClick={() => setAuthMode('register')}
              >
                Create account
              </button>
              <button
                type="button"
                className="watchlist-back"
                onClick={() => setView('market')}
              >
                Continue exploring the market
              </button>
            </div>
          </section>
        </main>
      ) : (
      <Portfolio
        favorites={favorites}
        marketData={marketData}
        onSelectAsset={(symbol) => {
          setSelectedSymbol(symbol)
          setView('market')
        }}
        onRemoveFavorite={async (symbol) => {
          try {
            if (user) {
              await removeFavorite(symbol)
            }

            setFavorites((previous) =>
              previous.filter((item) => item !== symbol)
            )
          } catch (error) {
            console.error('Failed to remove favorite:', error)
          }
        }}
      />
      )
      ) : (
      <>
      {marketError && <p role="alert">{marketError}</p>}
      <main className="market-page">
        <div className="dashboard-layout">

          <aside className="assets-sidebar">
            <p className="assets-title">ALL ASSETS ({marketData.length})</p>

            <div className="asset-list">
              {filteredMarketData.map((ticker) => {
                const asset = assetDetails[ticker.symbol]

                // Skip symbols that do not have display information yet.
                if (!asset) return null

                const isPositive = ticker.changePct >= 0
                const symbol = ticker.symbol.split('/')[0]

                return (
                    <div
                      className={`asset-row ${ticker.symbol === selectedSymbol ? 'active' : ''}`}
                      key={ticker.symbol}
                      onClick={() => setSelectedSymbol(ticker.symbol)}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(event) => {
                        if (event.key === 'Enter' || event.key === ' ') {
                          event.preventDefault()
                          setSelectedSymbol(ticker.symbol)
                        }
                      }}
                    >
                    <div className={`asset-icon ${asset.className}`}>
                      {asset.icon}
                    </div>

                    <div className="asset-info">
                      <strong>{symbol}</strong>
                      <span>{asset.name}</span>
                    </div>

                    <div className="asset-price">
                      <strong>{formatPrice(ticker.last)}</strong>
                      <span className={isPositive ? 'positive' : 'negative'}>
                        {isPositive ? '+' : ''}{ticker.changePct.toFixed(2)}%
                      </span>
                    </div>

                    <button
                      className={favorites.includes(ticker.symbol) ? 'star active' : 'star'}
                      type="button"
                      aria-label={`Favorite ${symbol}`}
                      aria-pressed={favorites.includes(ticker.symbol)}
                      disabled={isAuthLoading}
                      onKeyDown={(event) => event.stopPropagation()}

                      onClick={async (event) => {
                        event.stopPropagation()

                        if (!user) {
                          setAuthMode('login')
                          return
                        }

                        const symbol = ticker.symbol
                        const isFavorite = favorites.includes(symbol)

                        try {
                          if (user) {
                            if (isFavorite) {
                              await removeFavorite(symbol)
                            } else {
                              await addFavorite(symbol)
                            }
                          }

                          setFavorites((previous) =>
                            isFavorite
                              ? previous.filter((item) => item !== symbol)
                              : [...previous, symbol]
                          )
                        } catch (error) {
                          console.error('Failed to update favorite:', error)
                        }
                      }}
                    >
                      ★
                    </button>
                  </div>
                )
              })}
            </div>
          </aside>

          <section className="chart-section">

            {/* Chart section */}
            <div className="market-info">
              <div className="market-main">
                <div className="market-name">{selectedTicker?.symbol ?? selectedSymbol}</div>

                <div className="market-price">
                  {selectedTicker ? formatPrice(selectedTicker.last) : '—'}
                </div>

                <div className="market-change">
                  {selectedTicker && (
                    <>
                      <span className={selectedTicker.changePct > 0 ? 'positive' : selectedTicker.changePct < 0 ? 'negative' : 'neutral'}>
                        {selectedTicker.changePct > 0 ? '▲' : selectedTicker.changePct < 0 ? '▼' : '—'}{' '}
                        {selectedTicker.changePct >= 0 ? '+' : ''}{selectedTicker.changePct.toFixed(2)}%
                      </span>{' '}
                      <span>24h</span>
                    </>
                  )}
                </div>
              </div>

            <div className="market-stats">
              <div className="market-stat">
                <span>MARKET CAP</span>
                <strong>N/A</strong>
              </div>

              <div className="market-stat">
                <span>24H VOLUME</span>
                <strong>
                  {selectedTicker
                    ? `${selectedTicker.volume.toLocaleString('en-US', {
                        maximumFractionDigits: 2,
                      })} ${selectedTicker.symbol.split('/')[0]}`
                    : '—'}
                </strong>
              </div>

              <div className="market-stat">
                <span>24H HIGH</span>
                <strong>
                  {selectedTicker ? formatPrice(selectedTicker.high) : '—'}
                </strong>
              </div>

              <div className="market-stat">
                <span>24H LOW</span>
                <strong>
                  {selectedTicker ? formatPrice(selectedTicker.low) : '—'}
                </strong>
              </div>
            </div>
            </div>

                        {/* Display historical Bitcoin prices from Kraken */}
            {chartError && <p role="alert">{chartError}</p>}

            <MarketChart
              data={chartData}
              timeframe={selectedTimeframe}
              value={
                chartData.length > 0
                  ? chartData[chartData.length - 1].value
                  : selectedTicker?.last ?? 0
              }
            />

            {/* Render the MarketChart component */}
            <nav className="timeframes" aria-label="Chart timeframe">
              {['1m', '5m', '15m', '1h', '4h', '1D', '1W', '1M'].map(timeframe => (
                <button
                  key={timeframe}
                  type="button"
                  className={selectedTimeframe === timeframe ? 'active' : ''}
                  onClick={() => setSelectedTimeframe(timeframe)}
                >
                  {timeframe}
                </button>
              ))}
            </nav>

          </section>

          <aside className="trending-sidebar">
            <h2 className="trending-title">TRENDING</h2>

            <div className="trending-list">
              {trendingAssets.map((ticker) => {
                const asset = assetDetails[ticker.symbol]
                const isPositive = ticker.changePct >= 0

                return (
                  <div
                    key={ticker.symbol}
                    className="trending-row"
                    onClick={() => setSelectedSymbol(ticker.symbol)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(event) => {
                      if (event.key === 'Enter' || event.key === ' ') {
                        event.preventDefault()
                        setSelectedSymbol(ticker.symbol)
                      }
                    }}
                  >
                    <div className={`trending-icon ${asset.className}`}>
                      {asset.icon}
                    </div>

                    <div className="trending-info">
                      <strong>{ticker.symbol.split('/')[0]}</strong>
                      <span>{asset.name}</span>
                    </div>

                    <span className={isPositive ? 'positive' : 'negative'}>
                      {isPositive ? '+' : ''}
                      {ticker.changePct.toFixed(2)}%
                    </span>
                  </div>
                )
              })}
            </div>
          </aside>

        </div>
      </main>
      </>
      )}
    </>
  )
}

export default App