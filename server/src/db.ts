import dotenv from 'dotenv'
import path from 'node:path'
import { readFileSync } from 'node:fs'
import { Pool } from 'pg'

// Load environment variables from the project root.
dotenv.config({
  path: path.resolve(__dirname, '../../.env'),
})

if (!process.env.DATABASE_URL) {
  throw new Error('DATABASE_URL is not configured')
}

const databaseUrl = new URL(process.env.DATABASE_URL)

// Use the explicit SSL configuration below.
for (const key of ['sslmode', 'sslcert', 'sslkey', 'sslrootcert']) {
  databaseUrl.searchParams.delete(key)
}

// Create a secure PostgreSQL connection pool.
export const pool = new Pool({
  connectionString: databaseUrl.toString(),
  connectionTimeoutMillis: 10000,
  ssl: {
    ca: readFileSync(
      path.resolve(__dirname, '../certs/prod-ca-2021.crt'),
      'utf8'
    ),
    rejectUnauthorized: true,
  },
})

// Log unexpected database connection errors.
pool.on('error', (error) => {
  console.error('Unexpected PostgreSQL error:', error)
})
