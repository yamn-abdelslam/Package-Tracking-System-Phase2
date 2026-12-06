import { useEffect, useState } from 'react'
import { getMyOrders } from '../services/orderService'
import './MyOrders.css'

function MyOrders({ onBack, onCreateOrder, onViewOrder }) {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    async function loadOrders() {
      try {
        const data = await getMyOrders()
        setOrders(data.orders || [])
      } catch (err) {
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }

    loadOrders()
  }, [])

  function formatDate(date) {
    if (!date) return 'Not specified'

    return new Date(date).toLocaleString()
  }

  return (
    <div className="my-orders-page">
      <div className="my-orders-container">
        <div className="my-orders-header">
          <div>
            <p className="eyebrow">ORDER MANAGEMENT</p>
            <h1>My Orders</h1>
            <p>Track and manage all your shipments.</p>
          </div>

          <button className="new-order-btn" onClick={onCreateOrder}>
            + Create New Order
          </button>
        </div>

        {loading && <p className="orders-message">Loading your orders...</p>}

        {error && <p className="orders-error">{error}</p>}

        {!loading && !error && orders.length === 0 && (
          <div className="empty-orders">
            <h2>No orders yet</h2>
            <p>You haven't created any shipments.</p>
            <button onClick={onCreateOrder}>Create Your First Order</button>
          </div>
        )}

        {!loading && orders.length > 0 && (
          <div className="orders-list">
            {orders.map((order) => (
              <div className="order-card" key={order.order_id}>
                <div className="order-card-header">
                  <strong>Order #{order.order_id}</strong>
                  <span className={`order-status ${order.status}`}>
                    {order.status?.replaceAll('_', ' ')}
                  </span>
                </div>

                <div className="order-card-details">
                  <div>
                    <span>Pickup Address</span>
                    <p>{order.pickup_address}</p>
                  </div>

                  <div>
                    <span>Dropoff Address</span>
                    <p>{order.dropoff_address}</p>
                  </div>

                  <div>
                    <span>Package</span>
                    <p>{order.package_description}</p>
                  </div>

                  <div>
                    <span>Delivery Date</span>
                    <p>{formatDate(order.delivery_time)}</p>
                  </div>
                </div>

                <button
                  className="view-order-btn"
                  onClick={() => onViewOrder?.(order.order_id)}
                >
                  View Details
                </button>
              </div>
            ))}
          </div>
        )}

        <button className="back-home" onClick={onBack}>
          ← Back
        </button>
      </div>
    </div>
  )
}

export default MyOrders