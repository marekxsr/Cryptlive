export type AuthUser = {
  id: number
  username: string
  email: string
}

type AuthResponse = {
  user: AuthUser
}

async function authRequest<T>(
  path: string,
  options: RequestInit = {},
): Promise<T> {
  const response = await fetch(`/api/auth${path}`, {
    ...options,
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
  })

  const data = await response.json()

  if (!response.ok) {
    throw new Error(data.error || 'Authentication failed')
  }

  return data as T
}

export function getCurrentUser() {
  return authRequest<AuthResponse>('/me')
}

export function loginUser(email: string, password: string) {
  return authRequest<AuthResponse>('/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  })
}

export function registerUser(
  username: string,
  email: string,
  password: string,
) {
  return authRequest<AuthResponse>('/register', {
    method: 'POST',
    body: JSON.stringify({ username, email, password }),
  })
}

export function logoutUser() {
  return authRequest<{ message: string }>('/logout', {
    method: 'POST',
  })
}