import express from 'express'
import cors from 'cors'
import { sessionMiddleware } from './session'
import { krakenService } from './services/kraken'
import { fetchMarketHistory } from './services/marketHistory'
import { pool } from './db'
import authRoutes from './routes-auth'
import favoritesRoutes from './routes-favorites'
import helmet from 'helmet'


const app = express()
const PORT = 3001
// add security headers
app.use(helmet())
app.use(cors({
  origin: 'http://localhost:5173',
  credentials: true,
}))
app.use(express.json())

//postgreSQL-backed user sessions
app.use(sessionMiddleware)

//authentication routes
app.use('/api/auth', authRoutes)

//user favorites routes
app.use('/api/favorites', favoritesRoutes)

app.get('/api/health', (_req, res) => {
  res.json({
    status: 'ok',
    message: 'Cryptlive backend is running',
  })
})

// Check whether the PostgreSQL database is available.
app.get('/api/db-health', async (_req, res) => {
  try {
    const result = await pool.query('SELECT NOW() AS current_time')

    res.json({
      status: 'ok',
      database: 'connected',
      time: result.rows[0].current_time,
    })
  } catch (error) {
    console.error('Database connection failed:', error)

    res.status(500).json({
      status: 'error',
      database: 'disconnected',
    })
  }
})

app.get('/api/market', (_req, res) => {
  res.json({
    data: krakenService.getTickers(),
  })
})
//market History API
//retrieves historical cryptocurrency price data from Kraken
//based on the selected trading pair and timeframe.
app.get('/api/market-history', async (req, res) => {
  const symbol = req.query.symbol
  const timeframe = req.query.timeframe

  if (
    typeof symbol !== 'string' ||
    typeof timeframe !== 'string'
  ) {
    res.status(400).json({
      error: 'Symbol and timeframe are required',
    })
    return
  }

  try {
    const candles = await fetchMarketHistory(symbol, timeframe)

    res.json({
      symbol,
      timeframe,
      data: candles,
    })
  } catch (error) {
    console.error('Market history error:', error)

    res.status(502).json({
      error: 'Unable to retrieve market history',
    })
  }
})

krakenService.connect()

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`)
})