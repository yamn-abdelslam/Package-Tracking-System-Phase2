
import { useState } from 'react'
import { createOrder } from '../services/orderService'
import './CreateOrder.css'

function CreateOrder({ onBack, onOrders }) {
  const [formData, setFormData] = useState({
    pickup_address: '',
    dropoff_address: '',
    package_description: '',
    package_weight: '',
    delivery_time: '',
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
      const orderData = {
        ...formData,
        package_weight: Number(formData.package_weight),
        delivery_time: new Date(formData.delivery_time).toISOString(),
      }

      const result = await createOrder(orderData)

      setSuccess(
        `Order created successfully! Order ID: ${result.order_id}`
      )

      setFormData({
        pickup_address: '',
        dropoff_address: '',
        package_description: '',
        package_weight: '',
        delivery_time: '',
      })
    } catch (err) {
      setError(err.message || 'Failed to create order.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="create-order-page">
      <div className="create-order-container">

        <div className="create-order-brand">
          <span className="brand-icon">Y</span>
          <span>YAMN</span>
        </div>

        <div className="create-order-heading">
          <span className="eyebrow">NEW DELIVERY</span>
          <h1>Create Your Order</h1>
          <p>Enter your package details to arrange a delivery.</p>
        </div>

        <form className="create-order-form" onSubmit={handleSubmit}>

          <div className="form-group">
            <label htmlFor="pickup_address">Pickup Address</label>
            <input
              id="pickup_address"
              name="pickup_address"
              type="text"
              placeholder="Enter pickup address"
              value={formData.pickup_address}
              onChange={handleChange}
              minLength={5}
              maxLength={300}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="dropoff_address">Dropoff Address</label>
            <input
              id="dropoff_address"
              name="dropoff_address"
              type="text"
              placeholder="Enter dropoff address"
              value={formData.dropoff_address}
              onChange={handleChange}
              minLength={5}
              maxLength={300}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="package_description">
              Package Description
            </label>
            <textarea
              id="package_description"
              name="package_description"
              placeholder="Describe your package"
              value={formData.package_description}
              onChange={handleChange}
              minLength={3}
              maxLength={500}
              rows={3}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="package_weight">
              Package Weight (kg)
            </label>
            <input
              id="package_weight"
              name="package_weight"
              type="number"
              placeholder="Enter package weight"
              value={formData.package_weight}
              onChange={handleChange}
              min="0.01"
              max="1000"
              step="any"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="delivery_time">Delivery Date & Time</label>
            <input
              id="delivery_time"
              name="delivery_time"
              type="datetime-local"
              value={formData.delivery_time}
              onChange={handleChange}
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
            className="create-order-submit"
            disabled={loading}
          >
            {loading ? 'Creating Order...' : 'Create Order'}
          </button>

        </form>

        <button
          type="button"
          className="back-home"
          onClick={onBack}
        >
          ← Back
        </button>

      </div>
    </div>
  )
}

export default CreateOrder
