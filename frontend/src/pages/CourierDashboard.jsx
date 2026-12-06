
import { useEffect, useState } from 'react'
import {
  getMyDeliveries,
  acceptDelivery,
  declineDelivery,
  updateDeliveryStatus,
} from '../services/deliveryService'

import './CourierDashboard.css'

function CourierDashboard({ user, onBack, onLogout }) {
  const [deliveries, setDeliveries] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [processingId, setProcessingId] = useState(null)

  async function loadDeliveries() {
    setLoading(true)
    setError('')

    try {
      const data = await getMyDeliveries()
      setDeliveries(data.deliveries || [])
    } catch (err) {
      setError(err.message || 'Failed to load deliveries.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadDeliveries()
  }, [])

  async function handleAction(orderId, action) {
    setProcessingId(orderId)
    setError('')
    setMessage('')

    try {
      if (action === 'accept') {
        await acceptDelivery(orderId)
        setMessage('Delivery accepted successfully.')
      } else if (action === 'decline') {
        await declineDelivery(orderId)
        setMessage('Delivery declined successfully.')
      } else {
        await updateDeliveryStatus(orderId, action)
        setMessage('Delivery status updated successfully.')
      }

      await loadDeliveries()
    } catch (err) {
      setError(err.message || 'The operation failed.')
    } finally {
      setProcessingId(null)
    }
  }

  function getNextStatus(status) {
    const nextStatuses = {
      accepted: 'picked_up',
      picked_up: 'in_transit',
      in_transit: 'delivered',
    }

    return nextStatuses[status]
  }

  function formatDate(date) {
    if (!date) return 'Not available'
    return new Date(date).toLocaleString()
  }

  return (
    <div className="courier-dashboard">
      <header className="courier-header">
        <div>
          <h2>YAMN</h2>
          <p>Courier Dashboard</p>
        </div>

        <div className="courier-user">
          <span>Welcome, {user?.name || 'Courier'}</span>
          <button onClick={onLogout}>Logout</button>
        </div>
      </header>

      <main className="courier-content">
        <div className="courier-title">
          <div>
            <h1>My Deliveries</h1>
            <p>Manage your assigned shipments and update their status.</p>
          </div>

          <button className="refresh-button" onClick={loadDeliveries}>
            Refresh
          </button>
        </div>

        {message && <div className="courier-success">{message}</div>}
        {error && <div className="courier-error">{error}</div>}

        {loading ? (
          <p className="courier-info">Loading deliveries...</p>
        ) : deliveries.length === 0 ? (
          <div className="courier-empty">
            <h3>No Deliveries Yet</h3>
            <p>You don't have any assigned deliveries at the moment.</p>
          </div>
        ) : (
          <div className="delivery-list">
            {deliveries.map((delivery) => {
              const nextStatus = getNextStatus(delivery.status)

              return (
                <div className="delivery-card" key={delivery.order_id}>
                  <div className="delivery-card-header">
                    <h3>Order #{delivery.order_id}</h3>
                    <span className={`delivery-status ${delivery.status}`}>
                      {delivery.status.replaceAll('_', ' ')}
                    </span>
                  </div>

                  <div className="delivery-details">
                    <div>
                      <span>Pickup Address</span>
                      <p>{delivery.pickup_address}</p>
                    </div>

                    <div>
                      <span>Dropoff Address</span>
                      <p>{delivery.dropoff_address}</p>
                    </div>

                    <div>
                      <span>Package</span>
                      <p>{delivery.package_description}</p>
                    </div>

                    <div>
                      <span>Package Weight</span>
                      <p>{delivery.package_weight} kg</p>
                    </div>

                    <div>
                      <span>Delivery Time</span>
                      <p>{formatDate(delivery.delivery_time)}</p>
                    </div>

                    <div>
                      <span>Assigned At</span>
                      <p>{formatDate(delivery.assigned_at)}</p>
                    </div>
                  </div>

                  <div className="delivery-actions">
                    {delivery.status === 'assigned' && (
                      <>
                        <button
                          className="accept-button"
                          disabled={processingId === delivery.order_id}
                          onClick={() => handleAction(delivery.order_id, 'accept')}
                        >
                          Accept Delivery
                        </button>

                        <button
                          className="decline-button"
                          disabled={processingId === delivery.order_id}
                          onClick={() => handleAction(delivery.order_id, 'decline')}
                        >
                          Decline
                        </button>
                      </>
                    )}

                    {nextStatus && (
                      <button
                        className="status-button"
                        disabled={processingId === delivery.order_id}
                        onClick={() => handleAction(delivery.order_id, nextStatus)}
                      >
                        {processingId === delivery.order_id
                          ? 'Please wait...'
                          : `Mark as ${nextStatus.replaceAll('_', ' ')}`}
                      </button>
                    )}

                    {delivery.status === 'delivered' && (
                      <p className="completed-message">
                        This delivery has been completed.
                      </p>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        )}

        <button className="courier-back" onClick={onBack}>
          Back
        </button>
      </main>
    </div>
  )
}

export default CourierDashboard
