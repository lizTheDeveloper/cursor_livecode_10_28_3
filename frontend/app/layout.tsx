import type { Metadata } from 'next'
import './globals.css'
import { AuthProvider } from '@/lib/auth-context'

export const metadata: Metadata = {
  title: 'PUNK EVENTS - DIY Local Shows',
  description: 'Discover and post punk rock events in your metro area',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className="font-punk">
        <AuthProvider>
          <div className="min-h-screen bg-punk-black relative">
            {/* Animated background elements */}
            <div className="fixed inset-0 pointer-events-none">
              <div className="absolute top-10 left-10 w-2 h-2 bg-punk-neon animate-punk-pulse"></div>
              <div className="absolute top-32 right-20 w-1 h-1 bg-punk-pink animate-punk-pulse" style={{ animationDelay: '1s' }}></div>
              <div className="absolute bottom-20 left-1/4 w-1 h-1 bg-punk-yellow animate-punk-pulse" style={{ animationDelay: '2s' }}></div>
              <div className="absolute bottom-40 right-1/3 w-2 h-2 bg-punk-purple animate-punk-pulse" style={{ animationDelay: '0.5s' }}></div>
            </div>
            
            <header className="border-b-4 border-punk-neon relative z-10">
              <div className="container mx-auto px-4 py-6">
                <div className="flex items-center justify-between">
                  <div>
                    <h1 className="text-punk-5xl font-punk-alt text-punk-neon punk-glow">
                      PUNK EVENTS
                    </h1>
                    <p className="text-punk-pink text-punk-lg font-bold mt-2">
                      ⚡ DIY Local Shows & Underground Music ⚡
                    </p>
                  </div>
                  <div className="hidden md:block">
                    <div className="text-punk-yellow text-punk-sm font-bold text-right">
                      <div>EST. 2024</div>
                      <div className="text-punk-neon">NO SELLOUTS</div>
                    </div>
                  </div>
                </div>
              </div>
            </header>
            
            <main className="container mx-auto px-4 py-8 relative z-10">
              {children}
            </main>
            
            <footer className="border-t-4 border-punk-pink mt-12 py-6 relative z-10">
              <div className="container mx-auto px-4 text-center">
                <p className="text-punk-yellow text-punk-sm font-bold">
                  KEEP THE SCENE ALIVE • SUPPORT LOCAL VENUES • DIY OR DIE
                </p>
                <div className="mt-2 text-punk-neon text-punk-xs">
                  © 2024 PUNK EVENTS - ALL RIGHTS RESERVED
                </div>
              </div>
            </footer>
          </div>
        </AuthProvider>
      </body>
    </html>
  )
}
