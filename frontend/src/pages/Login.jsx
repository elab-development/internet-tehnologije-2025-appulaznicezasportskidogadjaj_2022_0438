import { useState } from 'react'
import Dugme from '../components/Dugme'
import Forma from '../components/Forma'
import '../styles/Auth.css'

export default function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      // Ensure CSRF cookie is set (for Laravel Sanctum)
      await fetch('/sanctum/csrf-cookie', { credentials: 'include' })

      // Get CSRF token from cookies
      const csrfToken = document.cookie
        .split('; ')
        .find(row => row.startsWith('XSRF-TOKEN='))
        ?.split('=')[1] || ''

      const response = await fetch('/api/login', {
        method: 'POST',
        credentials: 'include',
        headers: { 
          'Content-Type': 'application/json',
          'X-CSRF-TOKEN': decodeURIComponent(csrfToken) || '',
          'Accept': 'application/json'
        },
        body: JSON.stringify({ email, password })
      })
      
      // Check content-type to see if response is JSON
      const contentType = response.headers.get('content-type')
      let data
      if (contentType && contentType.includes('application/json')) {
        data = await response.json()
      } else {
        const text = await response.text()
        console.error('Non-JSON response from /api/login:', text)
        setError('Server error: Invalid response format')
        setLoading(false)
        return
      }
      
      if (!response.ok) {
        // Handle validation errors from backend
        if (data.errors) {
          const errorMessages = Object.values(data.errors).flat().join(', ')
          setError(errorMessages)
        } else {
          setError(data.message || 'Login failed')
        }
      } else {
        console.log('Login successful:', data)
        localStorage.setItem('token', data.access_token)
        window.location.href = '/dashboard'
      }
    } catch (err) {
      console.error('Login error:', err)
      setError('Error: ' + err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <Forma title="Prijava" onSubmit={handleSubmit}>
      {error && <p style={{color: 'red', marginBottom: '10px'}}>{error}</p>}
      <div className="form-group">
        <label htmlFor="email">Email:</label>
        <input
          type="email"
          id="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
      </div>

      <div className="form-group">
        <label htmlFor="password">Lozinka:</label>
        <input
          type="password"
          id="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />
      </div>

      <Dugme type="submit" disabled={loading}>{loading ? 'Učitavanje...' : 'Prijavi se'}</Dugme>
    </Forma>
  )
}
