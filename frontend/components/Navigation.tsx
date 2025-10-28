'use client'

import { useAuth } from '@/lib/auth-context'
import Link from 'next/link'
import { useRouter } from 'next/navigation'

export default function Navigation() {
  const { user, logout } = useAuth()
  const router = useRouter()

  const handleLogout = () => {
    logout()
    router.push('/')
  }

  return (
    <nav className="border-b-4 border-punk-neon relative z-10">
      <div className="container mx-auto px-4 py-6">
        <div className="flex items-center justify-between">
          <Link href="/" className="flex items-center space-x-4">
            <div>
              <h1 className="text-punk-5xl font-punk-alt text-punk-neon punk-glow">
                PUNK EVENTS
              </h1>
              <p className="text-punk-pink text-punk-lg font-bold mt-2">
                ⚡ DIY Local Shows & Underground Music ⚡
              </p>
            </div>
          </Link>
          
          <div className="flex items-center space-x-4">
            {user ? (
              <>
                <Link href="/events/create" className="punk-button">
                  CREATE EVENT
                </Link>
                <Link href="/tickets" className="punk-button bg-punk-purple hover:bg-punk-purple/80">
                  MY TICKETS
                </Link>
                <Link href="/profile" className="punk-button bg-punk-yellow hover:bg-punk-yellow/80 text-black">
                  PROFILE
                </Link>
                <button
                  onClick={handleLogout}
                  className="punk-button bg-punk-pink hover:bg-punk-pink/80"
                >
                  LOGOUT
                </button>
              </>
            ) : (
              <>
                <Link href="/auth/login" className="punk-button">
                  LOGIN
                </Link>
                <Link href="/auth/register" className="punk-button bg-punk-neon hover:bg-punk-neon/80 text-black">
                  REGISTER
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  )
}
