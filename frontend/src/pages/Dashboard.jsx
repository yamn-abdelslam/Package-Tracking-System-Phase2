
import './Dashboard.css'

function Dashboard({ user, onCreateOrder, onShowOrders, onLogout }) {
  return (
    <div className="dashboard-page">
      <nav className="dashboard-navbar">
        <div className="dashboard-brand">
          <span className="brand-icon">Y</span>
          <span>YAMN</span>
        </div>

        <button className="dashboard-logout" onClick={onLogout}>
          Logout
        </button>
      </nav>

      <main className="dashboard-container">
        <div className="dashboard-welcome">
          <span className="eyebrow">YOUR DELIVERY SPACE</span>

          <h1>
            Welcome Back{user?.name ? `, ${user.name}` : ''}!
          </h1>

          <p>
            Manage your shipments and keep track of your deliveries
            from one place.
          </p>
        </div>

        <div className="dashboard-cards">
          <button
            className="dashboard-card"
            onClick={onCreateOrder}
          >
            <div className="dashboard-card-icon">📦</div>

            <h2>Create Order</h2>

            <p>
              Schedule a new delivery by entering your pickup,
              dropoff, and package details.
            </p>

            <span className="dashboard-card-link">
              Create a new shipment →
            </span>
          </button>

          <button
            className="dashboard-card"
            onClick={onShowOrders}
          >
            <div className="dashboard-card-icon">📋</div>

            <h2>Show My Orders</h2>

            <p>
              View all your shipments, check their current status,
              and manage your existing orders.
            </p>

            <span className="dashboard-card-link">
              View your shipments →
            </span>
          </button>
        </div>

        <div className="dashboard-footer">
          <p>YAMN — Package Tracking System</p>
        </div>
      </main>
    </div>
  )
}

export default Dashboard
