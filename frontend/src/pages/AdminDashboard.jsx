
import { useEffect, useState } from 'react'
import './AdminDashboard.css'

import {
  getAllOrders,
  updateOrderStatus,
  deleteOrder,
} from '../services/adminService'

import {
  getAllCouriers,
  assignCourier,
  reassignCourier,
} from '../services/deliveryAdminService'

function AdminDashboard({ user, onLogout }) {
  const [activeTab, setActiveTab] = useState('overview')
  const [orders, setOrders] = useState([])
  const [couriers, setCouriers] = useState([])
  const [selectedCouriers, setSelectedCouriers] = useState({})
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [assignmentLoading, setAssignmentLoading] = useState('')

  async function loadOrders() {
    setLoading(true)
    setError('')

    try {
      const data = await getAllOrders()
      setOrders(data.orders || [])
    } catch (err) {
      setError(err.message || 'Failed to load orders')
    } finally {
      setLoading(false)
    }
  }

  async function loadAssignmentsData() {
    setLoading(true)
    setError('')

    try {
      const [ordersData, couriersData] = await Promise.all([
        getAllOrders(),
        getAllCouriers(),
      ])

      setOrders(ordersData.orders || [])
      setCouriers(couriersData.couriers || [])
    } catch (err) {
      setError(err.message || 'Failed to load assignment data')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (activeTab === 'orders') {
      loadOrders()
    }

    if (activeTab === 'assignments') {
      loadAssignmentsData()
    }
  }, [activeTab])

  async function handleStatusChange(orderId, newStatus) {
    setError('')
    setSuccess('')

    try {
      await updateOrderStatus(orderId, newStatus)
      setSuccess('Order status updated successfully.')
      await loadOrders()
    } catch (err) {
      setError(err.message || 'Failed to update order status')
    }
  }

  async function handleDeleteOrder(orderId) {
    const confirmed = window.confirm(
      'Are you sure you want to delete this order?'
    )

    if (!confirmed) return

    setError('')
    setSuccess('')

    try {
      await deleteOrder(orderId)
      setOrders((previousOrders) =>
        previousOrders.filter((order) => order.order_id !== orderId)
      )
      setSuccess('Order deleted successfully.')
    } catch (err) {
      setError(err.message || 'Failed to delete order')
    }
  }

  async function handleAssignment(order) {
    const courierId = selectedCouriers[order.order_id]

    if (!courierId) {
      setError('Please select a courier first.')
      return
    }

    setError('')
    setSuccess('')
    setAssignmentLoading(order.order_id)

    try {
      if (order.status === 'pending') {
        await assignCourier(order.order_id, courierId)
        setSuccess('Courier assigned successfully.')
      } else if (order.status === 'assigned') {
        await reassignCourier(order.order_id, courierId)
        setSuccess('Courier reassigned successfully.')
      }

      await loadAssignmentsData()
    } catch (err) {
      setError(err.message || 'Failed to assign courier')
    } finally {
      setAssignmentLoading('')
    }
  }

  const totalOrders = orders.length

  const pendingOrders = orders.filter(
    (order) => order.status === 'pending'
  ).length

  const activeStatuses = ['assigned', 'accepted', 'picked_up', 'in_transit']

  const activeOrders = orders.filter(
    (order) => activeStatuses.includes(order.status)
  ).length

  const statusOptions = [
    'pending',
    'assigned',
    'accepted',
    'picked_up',
    'in_transit',
    'delivered',
    'cancelled',
  ]

  const assignableOrders = orders.filter(
    (order) => order.status === 'pending' || order.status === 'assigned'
  )

  return (
    <div className="admin-page">
      <aside className="admin-sidebar">
        <div className="admin-brand">
          <span className="brand-icon">Y</span>
          <span>YAMN</span>
        </div>

        <p className="admin-menu-label">MAIN MENU</p>

        <button
          className={activeTab === 'overview' ? 'active' : ''}
          onClick={() => setActiveTab('overview')}
        >
          <span>▦</span> Overview
        </button>

        <button
          className={activeTab === 'orders' ? 'active' : ''}
          onClick={() => setActiveTab('orders')}
        >
          <span>📦</span> Manage Orders
        </button>

        <button
          className={activeTab === 'assignments' ? 'active' : ''}
          onClick={() => setActiveTab('assignments')}
        >
          <span>🚚</span> Courier Assignments
        </button>

        <div className="admin-sidebar-bottom">
          <button onClick={onLogout}>↪ Logout</button>
        </div>
      </aside>

      <main className="admin-main">
        <header className="admin-topbar">
          <div>
            <h2>Admin Panel</h2>
            <p>Package Tracking Management System</p>
          </div>

          <div className="admin-profile">
            <div className="admin-avatar">A</div>
            <div>
              <strong>{user?.name || 'Administrator'}</strong>
              <span>Administrator</span>
            </div>
          </div>
        </header>

        <section className="admin-content">
          {activeTab === 'overview' && (
            <>
              <div className="admin-heading">
                <div>
                  <span className="admin-eyebrow">DASHBOARD</span>
                  <h1>Overview</h1>
                  <p>Welcome back! Here's what's happening with YAMN.</p>
                </div>
              </div>

              <div className="admin-stats">
                <div className="admin-stat-card">
                  <span>📦</span>
                  <p>Total Orders</p>
                  <h2>{totalOrders}</h2>
                </div>

                <div className="admin-stat-card">
                  <span>⏳</span>
                  <p>Pending Orders</p>
                  <h2>{pendingOrders}</h2>
                </div>

                <div className="admin-stat-card">
                  <span>🚚</span>
                  <p>Active Orders</p>
                  <h2>{activeOrders}</h2>
                </div>

                <div className="admin-stat-card">
                  <span>👥</span>
                  <p>Registered Couriers</p>
                  <h2>{couriers.length || '—'}</h2>
                </div>
              </div>

              <div className="admin-welcome-card">
                <div>
                  <span className="admin-eyebrow">YAMN MANAGEMENT</span>
                  <h2>Manage Your Delivery Operations</h2>
                  <p>
                    Monitor orders, manage courier assignments,
                    and keep your delivery operations organized.
                  </p>
                </div>
                <div className="admin-welcome-icon">📊</div>
              </div>
            </>
          )}

          {activeTab === 'orders' && (
            <div className="admin-section">
              <span className="admin-eyebrow">ORDER MANAGEMENT</span>
              <h1>Manage Orders</h1>
              <p>View and manage all customer shipments.</p>

              <div className="admin-orders-toolbar">
                <span>{orders.length} orders found</span>
                <button onClick={loadOrders} disabled={loading}>
                  {loading ? 'Loading...' : '↻ Refresh'}
                </button>
              </div>

              {error && (
                <div className="admin-message admin-error">{error}</div>
              )}

              {success && (
                <div className="admin-message admin-success">{success}</div>
              )}

              {loading ? (
                <div className="admin-empty">
                  <h3>Loading orders...</h3>
                </div>
              ) : orders.length === 0 ? (
                <div className="admin-empty">
                  <span>📦</span>
                  <h3>No Orders Found</h3>
                  <p>There are currently no orders in the system.</p>
                </div>
              ) : (
                <div className="admin-table-container">
                  <table className="admin-orders-table">
                    <thead>
                      <tr>
                        <th>Order ID</th>
                        <th>Pickup</th>
                        <th>Dropoff</th>
                        <th>Package</th>
                        <th>Weight</th>
                        <th>Status</th>
                        <th>Update Status</th>
                        <th>Action</th>
                      </tr>
                    </thead>

                    <tbody>
                      {orders.map((order) => (
                        <tr key={order.order_id}>
                          <td>
                            <span className="admin-order-id">
                              {order.order_id}
                            </span>
                          </td>
                          <td>{order.pickup_address}</td>
                          <td>{order.dropoff_address}</td>
                          <td>{order.package_description}</td>
                          <td>{order.package_weight} kg</td>
                          <td>
                            <span className={`admin-status status-${order.status}`}>
                              {order.status?.replaceAll('_', ' ')}
                            </span>
                          </td>
                          <td>
                            <select
                              value={order.status}
                              onChange={(event) =>
                                handleStatusChange(order.order_id, event.target.value)
                              }
                            >
                              {statusOptions.map((status) => (
                                <option key={status} value={status}>
                                  {status.replaceAll('_', ' ')}
                                </option>
                              ))}
                            </select>
                          </td>
                          <td>
                            <button
                              className="admin-delete-btn"
                              onClick={() => handleDeleteOrder(order.order_id)}
                            >
                              Delete
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {activeTab === 'assignments' && (
            <div className="admin-section">
              <span className="admin-eyebrow">DELIVERY MANAGEMENT</span>
              <h1>Courier Assignments</h1>
              <p>Assign pending orders or change their assigned courier.</p>

              <div className="admin-orders-toolbar">
                <span>{assignableOrders.length} orders available for assignment</span>
                <button onClick={loadAssignmentsData} disabled={loading}>
                  {loading ? 'Loading...' : '↻ Refresh'}
                </button>
              </div>

              {error && (
                <div className="admin-message admin-error">{error}</div>
              )}

              {success && (
                <div className="admin-message admin-success">{success}</div>
              )}

              {loading ? (
                <div className="admin-empty">
                  <h3>Loading assignments...</h3>
                </div>
              ) : (
                <>
                  <div className="admin-courier-list">
                    <h2>Available Couriers ({couriers.length})</h2>

                    {couriers.length === 0 ? (
                      <p>No couriers registered yet.</p>
                    ) : (
                      <div className="admin-courier-grid">
                        {couriers.map((courier) => (
                          <div className="admin-courier-card" key={courier.courier_id}>
                            <strong>{courier.name}</strong>
                            <span>{courier.email}</span>
                            <span>{courier.phone || 'No phone number'}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="admin-table-container">
                    <table className="admin-orders-table">
                      <thead>
                        <tr>
                          <th>Order ID</th>
                          <th>Pickup</th>
                          <th>Dropoff</th>
                          <th>Status</th>
                          <th>Courier</th>
                          <th>Action</th>
                        </tr>
                      </thead>

                      <tbody>
                        {assignableOrders.map((order) => (
                          <tr key={order.order_id}>
                            <td>
                              <span className="admin-order-id">
                                {order.order_id}
                              </span>
                            </td>
                            <td>{order.pickup_address}</td>
                            <td>{order.dropoff_address}</td>
                            <td>
                              <span className={`admin-status status-${order.status}`}>
                                {order.status.replaceAll('_', ' ')}
                              </span>
                            </td>
                            <td>
                              <select
                                value={selectedCouriers[order.order_id] || ''}
                                onChange={(event) =>
                                  setSelectedCouriers((previous) => ({
                                    ...previous,
                                    [order.order_id]: event.target.value,
                                  }))
                                }
                              >
                                <option value="">Select Courier</option>
                                {couriers.map((courier) => (
                                  <option
                                    key={courier.courier_id}
                                    value={courier.courier_id}
                                  >
                                    {courier.name}
                                  </option>
                                ))}
                              </select>
                            </td>
                            <td>
                              <button
                                className="admin-assign-btn"
                                disabled={
                                  !selectedCouriers[order.order_id] ||
                                  assignmentLoading === order.order_id ||
                                  couriers.length === 0
                                }
                                onClick={() => handleAssignment(order)}
                              >
                                {assignmentLoading === order.order_id
                                  ? 'Saving...'
                                  : order.status === 'pending'
                                    ? 'Assign'
                                    : 'Reassign'}
                              </button>
                            </td>
                          </tr>
                        ))}

                        {assignableOrders.length === 0 && (
                          <tr>
                            <td colSpan="6">
                              No pending or assigned orders available.
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </>
              )}
            </div>
          )}
        </section>
      </main>
    </div>
  )
}

export default AdminDashboard
