
import { useEffect, useState } from 'react'
import {
  getOrderDetails,
  cancelOrder
} from '../services/orderService'

import './OrderDetails.css'

function OrderDetails({ orderId, onBack }) {
  const [order, setOrder] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [cancelling, setCancelling] = useState(false)

  useEffect(() => {
    async function loadOrder() {
      try {
        const data = await getOrderDetails(orderId)
        setOrder(data)
      } catch (err) {
        setError(err.message || 'Failed to load order details.')
      } finally {
        setLoading(false)
      }
    }

    loadOrder()
  }, [orderId])

  function formatDate(date) {
    if (!date) return 'Not available'

    return new Date(date).toLocaleString()
  }

  async function handleCancel() {
    const confirmed = window.confirm(
      'Are you sure you want to cancel this order?'
    )

    if (!confirmed) return

    setCancelling(true)
    setError('')
    setMessage('')

    try {
      await cancelOrder(orderId)

      setOrder((previous) => ({
        ...previous,
        status: 'cancelled'
      }))

      setMessage('Order cancelled successfully.')
    } catch (err) {
      setError(err.message || 'Failed to cancel order.')
    } finally {
      setCancelling(false)
    }
  }

  if (loading) {
    return (
      <div className="order-details-page">
        <div className="details-container">
          <p className="details-loading">Loading order details...</p>
        </div>
      </div>
    )
  }

  if (error && !order) {
    return (
      <div className="order-details-page">
        <div className="details-container">
          <p className="details-error">{error}</p>
          <button className="details-back-btn" onClick={onBack}>
            ← Back to My Orders
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="order-details-page">
      <div className="details-container">

        <div className="details-header">
          <div>
            <span className="eyebrow">ORDER INFORMATION</span>
            <h1>Order Details</h1>
            <p>View your shipment information and delivery status.</p>
          </div>

          <span className={`details-status ${order.status}`}>
            {order.status?.replaceAll('_', ' ')}
          </span>
        </div>

        <div className="details-card">
          <div className="details-card-heading">
            <h2>Shipment Information</h2>
            <span>Order #{order.order_id}</span>
          </div>

          <div className="details-grid">
            <div className="detail-item">
              <span>Pickup Address</span>
              <p>{order.pickup_address}</p>
            </div>

            <div className="detail-item">
              <span>Dropoff Address</span>
              <p>{order.dropoff_address}</p>
            </div>

            <div className="detail-item">
              <span>Package Description</span>
              <p>{order.package_description}</p>
            </div>

            <div className="detail-item">
              <span>Package Weight</span>
              <p>{order.package_weight} kg</p>
            </div>

            <div className="detail-item">
              <span>Delivery Date & Time</span>
              <p>{formatDate(order.delivery_time)}</p>
            </div>

            <div className="detail-item">
              <span>Order Created At</span>
              <p>{formatDate(order.created_at)}</p>
            </div>
          </div>
        </div>

        <div className="details-card">
          <h2>Courier Information</h2>

          {order.courier ? (
            <div className="details-grid">
              <div className="detail-item">
                <span>Courier Name</span>
                <p>{order.courier.name || 'Not available'}</p>
              </div>

              <div className="detail-item">
                <span>Courier Phone</span>
                <p>{order.courier.phone || 'Not available'}</p>
              </div>
            </div>
          ) : (
            <p className="no-courier">
              No courier has been assigned to this order yet.
            </p>
          )}
        </div>

        {error && <p className="details-error">{error}</p>}
        {message && <p className="details-success">{message}</p>}

        <div className="details-actions">
          {order.status === 'pending' && (
            <button
              className="cancel-order-btn"
              onClick={handleCancel}
              disabled={cancelling}
            >
              {cancelling ? 'Cancelling...' : 'Cancel Order'}
            </button>
          )}

          <button className="details-back-btn" onClick={onBack}>
            ← Back to My Orders
          </button>
        </div>

      </div>
    </div>
  )
}

export default OrderDetails
