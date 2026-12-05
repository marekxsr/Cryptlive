import { Router } from 'express'
import bcrypt from 'bcrypt'
import { pool } from './db'
import rateLimit from 'express-rate-limit'

const router = Router()

// limit repeated login attempts
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: true,
  legacyHeaders: false,
  skipSuccessfulRequests: true,
  message: {
    error: 'Too many login attempts. Please try again later.',
  },
})

// Limit account registration requests
const registerLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    error: 'Too many registration attempts. Please try again later.',
  },
})
//register a new user
router.post('/register', registerLimiter, async (req, res) => {
  const { username, email, password } = req.body

  if (
    typeof username !== 'string' ||
    typeof email !== 'string' ||
    typeof password !== 'string'
  ) {
    res.status(400).json({ error: 'All fields are required' })
    return
  }

  const cleanUsername = username.trim()
  const cleanEmail = email.trim().toLowerCase()

  if (cleanUsername.length < 3 || cleanUsername.length > 30) {
    res.status(400).json({
      error: 'Username must be between 3 and 30 characters',
    })
    return
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
    res.status(400).json({ error: 'Invalid email address' })
    return
  }

  if (password.length < 8 || password.length > 72) {
    res.status(400).json({
      error: 'Password must be between 8 and 72 characters',
    })
    return
  }

  try {
    const passwordHash = await bcrypt.hash(password, 12)

    const result = await pool.query(
      `INSERT INTO users (username, email, password_hash)
       VALUES ($1, $2, $3)
       RETURNING id, username, email`,
      [cleanUsername, cleanEmail, passwordHash],
    )

    const user = result.rows[0]

    req.session.regenerate((error) => {
      if (error) {
        console.error('Session regeneration error:', error)
        res.status(500).json({ error: 'Unable to create session' })
        return
      }

      req.session.userId = Number(user.id)

      req.session.save((saveError) => {
        if (saveError) {
          console.error('Session save error:', saveError)
          res.status(500).json({ error: 'Unable to save session' })
          return
        }

        res.status(201).json({ user })
      })
    })
  } catch (error: any) {
    if (error.code === '23505') {
      res.status(409).json({
        error: 'Username or email is already registered',
      })
      return
    }

    console.error('Registration error:', error)
    res.status(500).json({ error: 'Registration failed' })
  }
})

//log in an existing user
router.post('/login', loginLimiter, async (req, res) => {
  const { email, password } = req.body

  if (
    typeof email !== 'string' ||
    typeof password !== 'string'
  ) {
    res.status(400).json({ error: 'Email and password are required' })
    return
  }

  try {
    const result = await pool.query(
      `SELECT id, username, email, password_hash
       FROM users
       WHERE email = $1`,
      [email.trim().toLowerCase()],
    )

    const user = result.rows[0]

    if (!user || !(await bcrypt.compare(password, user.password_hash))) {
      res.status(401).json({ error: 'Invalid email or password' })
      return
    }

    req.session.regenerate((error) => {
      if (error) {
        console.error('Session regeneration error:', error)
        res.status(500).json({ error: 'Unable to create session' })
        return
      }

      req.session.userId = Number(user.id)

      req.session.save((saveError) => {
        if (saveError) {
          console.error('Session save error:', saveError)
          res.status(500).json({ error: 'Unable to save session' })
          return
        }

        res.json({
          user: {
            id: Number(user.id),
            username: user.username,
            email: user.email,
          },
        })
      })
    })
  } catch (error) {
    console.error('Login error:', error)
    res.status(500).json({ error: 'Login failed' })
  }
})

//return the currently authenticated user
router.get('/me', async (req, res) => {
  if (!req.session.userId) {
    res.status(401).json({ error: 'Not authenticated' })
    return
  }

  try {
    const result = await pool.query(
      `SELECT id, username, email
       FROM users
       WHERE id = $1`,
      [req.session.userId],
    )

    const user = result.rows[0]

    if (!user) {
      res.status(401).json({ error: 'User not found' })
      return
    }

    res.json({
      user: {
        ...user,
        id: Number(user.id),
      },
    })
  } catch (error) {
    console.error('Session check error:', error)
    res.status(500).json({ error: 'Unable to check session' })
  }
})

// Log out the current user.
router.post('/logout', (req, res) => {
  req.session.destroy((error) => {
    if (error) {
      console.error('Logout error:', error)
      res.status(500).json({ error: 'Logout failed' })
      return
    }

    res.clearCookie('connect.sid')
    res.json({ message: 'Logged out successfully' })
  })
})

export default router
