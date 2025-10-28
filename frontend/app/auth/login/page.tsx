'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { useAuth } from '@/lib/auth-context'

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  
  const { login } = useAuth()
  const router = useRouter()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    const success = await login(email, password)
    if (success) {
      router.push('/')
    } else {
      setError('Invalid email or password')
    }
    setLoading(false)
  }

  return (
    <div className="max-w-md mx-auto punk-card">
      <div className="punk-card-header">
        <h1 className="punk-card-title text-center">
          LOGIN
        </h1>
        <p className="text-punk-pink text-punk-sm text-center mt-2">
          ENTER THE UNDERGROUND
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
          {loading ? 'LOGGING IN...' : 'LOGIN'}
        </button>
      </form>
      
      <div className="punk-divider"></div>
      
      <div className="text-center">
        <p className="text-punk-pink text-punk-sm font-bold mb-2">
          DON'T HAVE AN ACCOUNT?
        </p>
        <Link href="/auth/register" className="punk-button-secondary w-full">
          REGISTER HERE
        </Link>
      </div>
    </div>
  )
}
