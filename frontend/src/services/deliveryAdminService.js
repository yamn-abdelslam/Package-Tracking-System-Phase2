const DELIVERY_API_URL = '/api/delivery'

async function handleResponse(response) {
  const data = await response.json()

  if (!response.ok) {
    throw new Error(
      data.detail || data.message || 'Something went wrong'
    )
  }

  return data
}

// Get all couriers (Admin only)
export async function getAllCouriers() {
  const token = sessionStorage.getItem('access_token')

  const response = await fetch(`${DELIVERY_API_URL}/couriers/`, {
    method: 'GET',
    headers: {
      Authorization: `Bearer ${token}`,
    },
  })

  return handleResponse(response)
}

// Assign a courier to an order (Admin only)
export async function assignCourier(orderId, courierId) {
  const token = sessionStorage.getItem('access_token')

  const response = await fetch(
    `${DELIVERY_API_URL}/assignments/${orderId}/assign`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        courier_id: courierId,
      }),
    }
  )

  return handleResponse(response)
}

// Reassign an order to another courier (Admin only)
export async function reassignCourier(orderId, courierId) {
  const token = sessionStorage.getItem('access_token')

  const response = await fetch(
    `${DELIVERY_API_URL}/assignments/${orderId}/reassign`,
    {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        courier_id: courierId,
      }),
    }
  )

  return handleResponse(response)
}