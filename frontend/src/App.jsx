
import { useState } from 'react'
import './App.css'

import Login from './pages/Login'
import Register from './pages/Register'
import Dashboard from './pages/Dashboard'
import CreateOrder from './pages/CreateOrder'
import MyOrders from './pages/MyOrders'
import OrderDetails from './pages/OrderDetails'
import CourierDashboard from './pages/CourierDashboard'
import AdminDashboard from './pages/AdminDashboard'

import { logoutUser, getCurrentUser } from './services/authService'

function App() {
  const [currentPage, setCurrentPage] = useState('home')
  const [selectedOrderId, setSelectedOrderId] = useState(null)
  const [currentUser, setCurrentUser] = useState(null)

  async function handleLoginSuccess() {
    try {
      const user = await getCurrentUser()
      setCurrentUser(user)

      if (user.role === 'courier') {
        setCurrentPage('courier-dashboard')
      } else if (user.role === 'admin') {
        setCurrentPage('admin-coming-soon')
      } else {
        setCurrentPage('dashboard')
      }
    } catch (error) {
      console.error('Failed to load user information:', error)
      setCurrentPage('login')
    }
  }

  function handleLogout() {
    logoutUser()
    setCurrentUser(null)
    setSelectedOrderId(null)
    setCurrentPage('home')
  }

  function handleViewOrder(orderId) {
    setSelectedOrderId(orderId)
    setCurrentPage('order-details')
  }

  if (currentPage === 'login') {
    return (
      <Login
        onBack={() => setCurrentPage('home')}
        onRegister={() => setCurrentPage('register')}
        onLoginSuccess={handleLoginSuccess}
      />
    )
  }

  if (currentPage === 'register') {
    return (
      <Register
        onBack={() => setCurrentPage('home')}
        onLogin={() => setCurrentPage('login')}
      />
    )
  }

  if (currentPage === 'dashboard') {
    return (
      <Dashboard
        user={currentUser}
        onCreateOrder={() => setCurrentPage('create-order')}
        onShowOrders={() => setCurrentPage('my-orders')}
        onLogout={handleLogout}
      />
    )
  }

  if (currentPage === 'courier-dashboard') {
    return (
      <CourierDashboard
        user={currentUser}
        onBack={handleLogout}
        onLogout={handleLogout}
      />
    )
  }

  if (currentPage === 'admin-coming-soon') {
    return (
      <AdminDashboard
        user={currentUser}
        onLogout={handleLogout}
      />
    )
  }

  if (currentPage === 'create-order') {
    return (
      <CreateOrder
        onBack={() => setCurrentPage('dashboard')}
        onOrders={() => setCurrentPage('my-orders')}
      />
    )
  }

  if (currentPage === 'my-orders') {
    return (
      <MyOrders
        onBack={() => setCurrentPage('dashboard')}
        onCreateOrder={() => setCurrentPage('create-order')}
        onViewOrder={handleViewOrder}
      />
    )
  }

  if (currentPage === 'order-details') {
    return (
      <OrderDetails
        orderId={selectedOrderId}
        onBack={() => setCurrentPage('my-orders')}
      />
    )
  }

  return (
    <div className="app">
      <nav className="navbar">
        <div className="brand">
          <span className="brand-icon">Y</span>
          <span>YAMN</span>
        </div>

        <div className="nav-links">
          <a href="#home">Home</a>
          <a href="#services">Services</a>
        </div>

        <div className="nav-actions">
          <button
            className="login-link"
            onClick={() => setCurrentPage('login')}
          >
            Login
          </button>

          <button
            className="signup-btn"
            onClick={() => setCurrentPage('register')}
          >
            Get Started
          </button>
        </div>
      </nav>

      <main id="home">
        <section className="hero">
          <div className="hero-content">
            <span className="eyebrow">SMART DELIVERY SOLUTIONS</span>

            <h1>
              Delivering Your
              <br />
              World, <span>One Package</span>
              <br />
              at a Time.
            </h1>

            <p>
              A smarter and simpler way to manage your deliveries.
              Track your packages and stay updated every step of the way.
            </p>

            <div className="hero-actions">
              <button
                className="primary-btn"
                onClick={() => setCurrentPage('login')}
              >
                Start Shipping →
              </button>

              <a href="#services" className="secondary-btn">
                Explore Services
              </a>
            </div>

            <div className="hero-stats">
              <div>
                <strong>Fast</strong>
                <span>Delivery Service</span>
              </div>

              <div>
                <strong>Secure</strong>
                <span>Package Handling</span>
              </div>

              <div>
                <strong>Live</strong>
                <span>Package Tracking</span>
              </div>
            </div>
          </div>

          <div className="hero-visual">
            <div className="visual-circle"></div>

            <div className="delivery-card">
              <div className="package-icon">📦</div>
              <span className="card-label">DELIVERY UPDATE</span>
              <h3>Your package is on its way!</h3>

              <p>
                Fast, secure, and reliable delivery.
                Your package is getting closer.
              </p>

              <div className="delivery-progress">
                <span></span>
              </div>

              <div className="progress-labels">
                <span>Order Confirmed</span>
                <span>65%</span>
              </div>
            </div>

            <div className="floating-badge">
              <span>●</span>
              Live Tracking Available
            </div>
          </div>
        </section>

        <section className="tracking-section">
          <div>
            <span className="eyebrow">TRACK YOUR ORDER</span>
            <h2>Track Your Package</h2>

            <p>
              Enter your tracking number to check your delivery status.
            </p>
          </div>

          <form
            className="tracking-form"
            onSubmit={(event) => {
              event.preventDefault()
              setCurrentPage('login')
            }}
          >
            <input
              type="text"
              placeholder="Enter your tracking number"
            />

            <button type="submit">Track Package</button>
          </form>
        </section>

        <section className="services-section" id="services">
          <span className="eyebrow">WHAT WE OFFER</span>
          <h2>Delivery Made Simple</h2>

          <p className="section-description">
            Everything you need for a smooth delivery experience.
          </p>

          <div className="service-grid">
            <div className="service-card">
              <div className="service-icon">🚚</div>
              <h3>Fast Delivery</h3>
              <p>Get your packages delivered safely and on time.</p>
            </div>

            <div className="service-card">
              <div className="service-icon">📍</div>
              <h3>Live Tracking</h3>
              <p>Stay informed about your package at every step.</p>
            </div>

            <div className="service-card">
              <div className="service-icon">🔒</div>
              <h3>Secure Shipping</h3>
              <p>Your packages are handled with care and security.</p>
            </div>
          </div>
        </section>
      </main>

      <footer className="footer">
        <div className="brand">
          <span className="brand-icon">Y</span>
          <span>YAMN</span>
        </div>

        <p>© 2026 YAMN. All rights reserved.</p>
      </footer>
    </div>
  )
}

export default App
