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

function getAuthHeaders() {
  const token = sessionStorage.getItem('access_token')

  return {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${token}`,
  }
}

export async function getMyDeliveries() {
  const response = await fetch(
    `${DELIVERY_API_URL}/assignments/my-deliveries`,
    {
      method: 'GET',
      headers: getAuthHeaders(),
    }
  )

  return handleResponse(response)
}

export async function acceptDelivery(orderId) {
  const response = await fetch(
    `${DELIVERY_API_URL}/assignments/${orderId}/accept`,
    {
      method: 'PATCH',
      headers: getAuthHeaders(),
    }
  )

  return handleResponse(response)
}

export async function declineDelivery(orderId) {
  const response = await fetch(
    `${DELIVERY_API_URL}/assignments/${orderId}/decline`,
    {
      method: 'PATCH',
      headers: getAuthHeaders(),
    }
  )

  return handleResponse(response)
}

export async function updateDeliveryStatus(orderId, status) {
  const response = await fetch(
    `${DELIVERY_API_URL}/assignments/${orderId}/status`,
    {
      method: 'PATCH',
      headers: getAuthHeaders(),
      body: JSON.stringify({ status }),
    }
  )

  return handleResponse(response)
}