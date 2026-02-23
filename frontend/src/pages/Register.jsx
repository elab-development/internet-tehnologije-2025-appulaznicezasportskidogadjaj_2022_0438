import { useState } from 'react'
import Dugme from '../components/Dugme'
import Forma from '../components/Forma'
import '../styles/Auth.css'

export default function Register() {
  const [formData, setFormData] = useState({
    ime: '',
    prezime: '',
    email: '',
    password: '',
    passwordConfirm: ''
  })

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: value
    }))
  }

  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')



    if (formData.password !== formData.passwordConfirm) {
      setError('Lozinke se ne poklapaju')
      return
    }

    if (formData.password.length < 8) {
      setError('Lozinka mora biti duža od 8 karaktera')
      return
    }

    setLoading(true)

    try {
      // Ensure CSRF cookie is set (for Laravel Sanctum)
      await fetch('/sanctum/csrf-cookie', { credentials: 'include' })

      // Get CSRF token from cookies
      const csrfToken = document.cookie
        .split('; ')
        .find(row => row.startsWith('XSRF-TOKEN='))
        ?.split('=')[1] || ''

      const response = await fetch('/api/register', {
        method: 'POST',
        credentials: 'include',
        headers: { 
          'Content-Type': 'application/json',
          'X-CSRF-TOKEN': decodeURIComponent(csrfToken) || '',
          'Accept': 'application/json'
        },
        body: JSON.stringify({
          ime: formData.ime,
          prezime: formData.prezime,
          email: formData.email,
          password: formData.password,
          password_confirmation: formData.passwordConfirm
        })
      })
      
      // Check content-type to see if response is JSON
      const contentType = response.headers.get('content-type')
      let data
      if (contentType && contentType.includes('application/json')) {
        data = await response.json()
      } else {
        const text = await response.text()
        console.error('Non-JSON response from /api/register:', text)
        setError('Server error: Invalid response format')
        setLoading(false)
        return
      }
      
      if (!response.ok) {
        setError(data.message || data.errors?.email?.[0] || 'Registration failed')
      } else {
        console.log('Registration successful:', data)
        localStorage.setItem('token', data.token)
        window.location.href = '/dashboard'
      }
    } catch (err) {
      console.error('Registration error:', err)
      setError('Error: ' + err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <Forma title="Registracija" onSubmit={handleSubmit}>
      {error && <p style={{color: 'red', marginBottom: '10px'}}>{error}</p>}
      <div className="form-group">
        <label htmlFor="ime">Ime:</label>
        <input
          type="text"
          id="ime"
          name="ime"
          value={formData.ime}
          onChange={handleChange}
          required
        />
      </div>

      <div className="form-group">
        <label htmlFor="prezime">Prezime:</label>
        <input
          type="text"
          id="prezime"
          name="prezime"
          value={formData.prezime}
          onChange={handleChange}
          required
        />
      </div>

      <div className="form-group">
        <label htmlFor="email">Email:</label>
        <input
          type="email"
          id="email"
          name="email"
          value={formData.email}
          onChange={handleChange}
          required
        />
      </div>

      <div className="form-group">
        <label htmlFor="password">Lozinka:</label>
        <input
          type="password"
          id="password"
          name="password"
          value={formData.password}
          onChange={handleChange}
          required
        />
      </div>

      <div className="form-group">
        <label htmlFor="passwordConfirm">Potvrdi Lozinku:</label>
        <input
          type="password"
          id="passwordConfirm"
          name="passwordConfirm"
          value={formData.passwordConfirm}
          onChange={handleChange}
          required
        />
      </div>

      <Dugme type="submit" disabled={loading}>{loading ? 'Učitavanje...' : 'Registruj se'}</Dugme>
    </Forma>
  )
}
