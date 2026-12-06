const AUTH_API_URL = '/api/auth'

async function handleResponse(response) {
  const data = await response.json()

  if (!response.ok) {
    throw new Error(
      data.detail || data.message || 'Something went wrong'
    )
  }

  return data
}

// Register a new user
export async function registerUser(userData) {
  const response = await fetch(`${AUTH_API_URL}/register`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(userData),
  })

  return handleResponse(response)
}

// Login user
export async function loginUser(credentials) {
  const response = await fetch(`${AUTH_API_URL}/login`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(credentials),
  })

  const data = await handleResponse(response)

  if (data.access_token) {
    sessionStorage.setItem('access_token', data.access_token)
  }

  return data
}

// Get current logged-in user
export async function getCurrentUser() {
  const token = sessionStorage.getItem('access_token')

  if (!token) {
    throw new Error('You are not logged in')
  }

  const response = await fetch(`${AUTH_API_URL}/me`, {
    method: 'GET',
    headers: {
      Authorization: `Bearer ${token}`,
    },
  })

  return handleResponse(response)
}

// Logout user
export function logoutUser() {
  sessionStorage.removeItem('access_token')
}