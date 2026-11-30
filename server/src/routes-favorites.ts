import { Router } from 'express'
import { pool } from './db'

const router = Router()

// Get the current user's favorites.
router.get('/', async (req, res) => {
  const userId = req.session.userId

  if (!userId) {
    res.status(401).json({ error: 'Not authenticated' })
    return
  }

  try {
    const result = await pool.query(
      `SELECT symbol
       FROM user_favorites
       WHERE user_id = $1
       ORDER BY created_at DESC`,
      [userId],
    )

    res.json({
      favorites: result.rows.map((row) => row.symbol),
    })
  } catch (error) {
    console.error('Get favorites error:', error)
    res.status(500).json({ error: 'Unable to load favorites' })
  }
})

// add a favorite for the current user.
router.post('/', async (req, res) => {
  const userId = req.session.userId

  if (!userId) {
    res.status(401).json({ error: 'Not authenticated' })
    return
  }

  const { symbol } = req.body

  if (
    typeof symbol !== 'string' ||
    !/^[A-Z0-9._-]+\/[A-Z0-9._-]+$/.test(symbol.trim().toUpperCase())
  ) {
    res.status(400).json({ error: 'Invalid symbol' })
    return
  }

  const cleanSymbol = symbol.trim().toUpperCase()

  try {
    await pool.query(
      `INSERT INTO user_favorites (user_id, symbol)
       VALUES ($1, $2)
       ON CONFLICT (user_id, symbol) DO NOTHING`,
      [userId, cleanSymbol],
    )

    res.status(200).json({
      message: 'Favorite saved',
      symbol: cleanSymbol,
    })
  } catch (error) {
    console.error('Add favorite error:', error)
    res.status(500).json({ error: 'Unable to save favorite' })
  }
})

//remove a favorite belonging to the current user.
router.delete('/:symbol', async (req, res) => {
  const userId = req.session.userId

  if (!userId) {
    res.status(401).json({ error: 'Not authenticated' })
    return
  }

  const symbol = req.params.symbol.trim().toUpperCase()

  try {
    await pool.query(
      `DELETE FROM user_favorites
       WHERE user_id = $1 AND symbol = $2`,
      [userId, symbol],
    )

    res.json({
      message: 'Favorite removed',
      symbol,
    })
  } catch (error) {
    console.error('Remove favorite error:', error)
    res.status(500).json({ error: 'Unable to remove favorite' })
  }
})

export default router
