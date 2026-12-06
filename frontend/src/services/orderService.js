const ORDERS_API_URL = '/api/orders'

async function handleResponse(response) {
  const data = await response.json()

  if (!response.ok) {
    throw new Error(
      data.detail || data.message || 'Something went wrong'
    )
  }

  return data
}

// Create a new order
export async function createOrder(orderData) {
  const token = sessionStorage.getItem('access_token')

  if (!token) {
    throw new Error('You are not logged in')
  }

  const response = await fetch(`${ORDERS_API_URL}/`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(orderData),
  })

  return handleResponse(response)
}

// Get orders belonging to the logged-in user
export async function getMyOrders() {
  const token = sessionStorage.getItem('access_token')

  if (!token) {
    throw new Error('You are not logged in')
  }

  const response = await fetch(`${ORDERS_API_URL}/my-orders`, {
    method: 'GET',
    headers: {
      Authorization: `Bearer ${token}`,
    },
  })

  return handleResponse(response)
}

// Get details of a specific order
export async function getOrderDetails(orderId) {
  const token = sessionStorage.getItem('access_token')

  if (!token) {
    throw new Error('You are not logged in')
  }

  const response = await fetch(`${ORDERS_API_URL}/${orderId}`, {
    method: 'GET',
    headers: {
      Authorization: `Bearer ${token}`,
    },
  })

  return handleResponse(response)
}

// Cancel a pending order
export async function cancelOrder(orderId) {
  const token = sessionStorage.getItem('access_token')

  if (!token) {
    throw new Error('You are not logged in')
  }

  const response = await fetch(
    `${ORDERS_API_URL}/${orderId}/cancel`,
    {
      method: 'PATCH',
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  )

  return handleResponse(response)
}