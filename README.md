# Cryptlive

Cryptlive is a cryptocurrency market dashboard that provides
real-time market prices, interactive charts and personal watchlists.

## Features

- Real-time cryptocurrency prices from Kraken
- Interactive historical price charts
- Multiple chart timeframes
- Cryptocurrency search
- Dynamic market statistics
- Trending cryptocurrencies based on 24-hour price changes
- User registration and login
- Persistent user sessions
- Personal watchlists stored in a database
- Responsive desktop and mobile layout
- SEO optimization
- Backend security mechanisms

## Tech Stack

### Frontend

- React
- TypeScript
- Vite
- CSS
- Liveline

### Backend

- Node.js
- Express
- TypeScript
- WebSocket
- Kraken API

### Database

- Supabase
- PostgreSQL

### Security

- bcrypt
- express-session
- connect-pg-simple
- Helmet
- express-rate-limit

## Architecture

Cryptlive uses a client-server architecture.

The React frontend communicates with the Express backend
through REST API endpoints.

The backend retrieves cryptocurrency market data from Kraken
and communicates with the PostgreSQL database hosted on Supabase.

The database stores user accounts, sessions and personal watchlists.

## Installation

### 1. Clone the repository

```bash
git clone https://github.com/marekxsr/Cryptlive.git
cd Cryptlive
```

### 2. Install dependencies

```bash
npm install
npm --prefix server install
```

### 3. Configure environment variables

Create a `.env` file in the project root:

```env
DATABASE_URL=your_postgresql_connection_string
SESSION_SECRET=your_session_secret
```

Generate a session secret using:

```bash
openssl rand -hex 32
```

The database must contain the following tables:

- users
- session
- user_favorites

Never commit environment variables or database credentials
to the repository.

### 4. Start the application

```bash
npm run dev
```

Frontend: http://localhost:5173

Backend: http://localhost:3001

The development command starts both the frontend and backend.

## Production Build

```bash
npm run build
```

The compiled frontend is generated in the `dist` directory.

## Security

Cryptlive implements several security mechanisms:

- Password hashing using bcrypt
- Server-side session management
- HTTP-only session cookies
- Parameterized SQL queries
- Input validation
- Rate limiting for login and registration requests
- HTTP security headers using Helmet
- User-specific access to watchlist data
- Environment variables for sensitive configuration

## Market Data

Cryptocurrency market data is provided by Kraken.

The backend receives ticker updates through a WebSocket connection.
The frontend requests updated market data every five seconds.

Market statistics include the current price, 24-hour price change,
trading volume, daily high and daily low.

Market capitalization is displayed as unavailable because it is
not provided by the current ticker integration.

## Responsive Design and SEO

The application supports desktop and mobile screen sizes.

SEO improvements include page metadata, Open Graph tags
and a robots.txt file.

## Testing

The application has been tested for:

- User registration and authentication
- Watchlist functionality
- Market data updates
- Responsive layout
- Production build
- HTTP security headers
- Login rate limiting

Lighthouse was used to evaluate performance, accessibility,
best practices and SEO.

## Project Status

Cryptlive provides cryptocurrency market information and does
not execute financial transactions.
