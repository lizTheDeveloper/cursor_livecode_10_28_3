'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { useAuth } from '@/lib/auth-context'

export default function RegisterPage() {
  const [email, setEmail] = useState('')
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  
  const { register } = useAuth()
  const router = useRouter()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')

    if (password !== confirmPassword) {
      setError('Passwords do not match')
      return
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters')
      return
    }

    setLoading(true)

    const success = await register(email, username, password)
    if (success) {
      router.push('/')
    } else {
      setError('Registration failed. Email or username may already be taken.')
    }
    setLoading(false)
  }

  return (
    <div className="max-w-md mx-auto punk-card">
      <div className="punk-card-header">
        <h1 className="punk-card-title text-center">
          REGISTER
        </h1>
        <p className="text-punk-pink text-punk-sm text-center mt-2">
          JOIN THE REVOLUTION
        </p>
      </div>
      
      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label className="punk-label">
            EMAIL ADDRESS
          </label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="punk-input w-full"
            placeholder="YOUR@EMAIL.COM"
            required
          />
        </div>
        
        <div>
          <label className="punk-label">
            USERNAME
          </label>
          <input
            type="text"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            className="punk-input w-full"
            placeholder="YOUR PUNK NAME"
            required
          />
        </div>
        
        <div>
          <label className="punk-label">
            PASSWORD
          </label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="punk-input w-full"
            placeholder="YOUR SECRET CODE"
            required
          />
        </div>
        
        <div>
          <label className="punk-label">
            CONFIRM PASSWORD
          </label>
          <input
            type="password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            className="punk-input w-full"
            placeholder="REPEAT YOUR SECRET CODE"
            required
          />
        </div>
        
        {error && (
          <div className="punk-card border-punk-red">
            <p className="text-punk-red text-punk-sm text-center font-bold">
              ⚠️ {error.toUpperCase()} ⚠️
            </p>
          </div>
        )}
        
        <button
          type="submit"
          disabled={loading}
          className="punk-button w-full"
        >
          {loading ? 'REGISTERING...' : 'REGISTER'}
        </button>
      </form>
      
      <div className="punk-divider"></div>
      
      <div className="text-center">
        <p className="text-punk-pink text-punk-sm font-bold mb-2">
          ALREADY HAVE AN ACCOUNT?
        </p>
        <Link href="/auth/login" className="punk-button-secondary w-full">
          LOGIN HERE
        </Link>
      </div>
    </div>
  )
}
