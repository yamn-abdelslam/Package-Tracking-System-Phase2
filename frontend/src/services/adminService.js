const ORDERS_API_URL = '/api/orders'

async function handleResponse(response) {
  const data = await response.json()

  if (!response.ok) {
    throw new Error(data.detail || data.message || 'Something went wrong')
  }

  return data
}

// Get all orders (Admin only)
export async function getAllOrders() {
  const token = sessionStorage.getItem('access_token')

  const response = await fetch(`${ORDERS_API_URL}/admin/all-orders`, {
    method: 'GET',
    headers: {
      Authorization: `Bearer ${token}`,
    },
  })

  return handleResponse(response)
}

// Update order status (Admin only)
export async function updateOrderStatus(orderId, status) {
  const token = sessionStorage.getItem('access_token')

  const response = await fetch(
    `${ORDERS_API_URL}/admin/${orderId}/status`,
    {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ status }),
    }
  )

  return handleResponse(response)
}

// Delete order (Admin only)
export async function deleteOrder(orderId) {
  const token = sessionStorage.getItem('access_token')

  const response = await fetch(
    `${ORDERS_API_URL}/admin/${orderId}`,
    {
      method: 'DELETE',
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  )

  return handleResponse(response)
}