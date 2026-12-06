
import { useState } from 'react'
import { registerUser } from '../services/authService'
import './Register.css'

function Register({ onBack, onLogin }) {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
  })

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  function handleChange(event) {
    const { name, value } = event.target

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }))
  }

  async function handleSubmit(event) {
    event.preventDefault()

    setError('')
    setSuccess('')
    setLoading(true)

    try {
      await registerUser(formData)
      setSuccess('Account created successfully! You can now log in.')
      setFormData({
        name: '',
        email: '',
        phone: '',
        password: '',
      })
    } catch (err) {
      setError(err.message || 'Registration failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="register-page">
      <div className="register-container">

        <div className="register-brand">
          <span className="brand-icon">Y</span>
          <span>YAMN</span>
        </div>

        <div className="register-heading">
          <span className="eyebrow">JOIN YAMN</span>
          <h1>Create your account</h1>
          <p>Start managing and tracking your deliveries today.</p>
        </div>

        <form onSubmit={handleSubmit} className="register-form">

          <div className="form-group">
            <label htmlFor="name">Full Name</label>
            <input
              id="name"
              type="text"
              name="name"
              placeholder="Enter your full name"
              value={formData.name}
              onChange={handleChange}
              minLength={2}
              maxLength={100}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="register-email">Email Address</label>
            <input
              id="register-email"
              type="email"
              name="email"
              placeholder="Enter your email"
              value={formData.email}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="phone">Phone Number</label>
            <input
              id="phone"
              type="tel"
              name="phone"
              placeholder="Enter your phone number"
              value={formData.phone}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="register-password">Password</label>
            <input
              id="register-password"
              type="password"
              name="password"
              placeholder="Create a password"
              value={formData.password}
              onChange={handleChange}
              minLength={8}
              required
            />
          </div>

          {error && (
            <div className="form-message error">{error}</div>
          )}

          {success && (
            <div className="form-message success">{success}</div>
          )}

          <button
            type="submit"
            className="register-submit"
            disabled={loading}
          >
            {loading ? 'Creating Account...' : 'Create Account'}
          </button>

        </form>

        <p className="register-footer">
          Already have an account?{' '}
          <button type="button" onClick={onLogin}>
            Sign In
          </button>
        </p>

        <button
          type="button"
          className="back-home"
          onClick={onBack}
        >
          ← Back to Home
        </button>

      </div>
    </div>
  )
}

export default Register
