async function favoritesRequest<T>(
  path: string,
  options: RequestInit = {},
): Promise<T> {
  const response = await fetch(`/api/favorites${path}`, {
    ...options,
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
  })

  const data = await response.json()

  if (!response.ok) {
    throw new Error(data.error || 'Favorites request failed')
  }

  return data as T
}

export function getFavorites() {
  return favoritesRequest<{ favorites: string[] }>('/')
}

export function addFavorite(symbol: string) {
  return favoritesRequest<{ message: string; symbol: string }>('/', {
    method: 'POST',
    body: JSON.stringify({ symbol }),
  })
}

export function removeFavorite(symbol: string) {
  return favoritesRequest<{ message: string; symbol: string }>(
    `/${encodeURIComponent(symbol)}`,
    { method: 'DELETE' },
  )
}
