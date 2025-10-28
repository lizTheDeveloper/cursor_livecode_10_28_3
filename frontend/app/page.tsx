'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { useAuth } from '@/lib/auth-context'
import { useEventSearch } from '@/lib/useEventSearch'
import EventSearchFilters from '@/components/EventSearchFilters'
import EventPagination from '@/components/EventPagination'

interface MetroArea {
  id: number
  name: string
  state: string
  country: string
}

export default function Home() {
  const { user, logout } = useAuth()
  const { 
    events, 
    metroAreas, 
    loading, 
    searchResponse, 
    updateFilters, 
    changePage 
  } = useEventSearch()

  return (
    <div className="space-y-8">
      <div className="text-center">
        <div className="mb-8">
          <p className="text-punk-pink text-punk-2xl font-bold mb-2">
            ⚡ DISCOVER DIY SHOWS IN YOUR METRO AREA ⚡
          </p>
          <div className="punk-divider"></div>
        </div>
        
        {user ? (
          <div className="space-y-4">
            <div className="punk-card max-w-md mx-auto">
              <p className="text-punk-yellow text-punk-lg font-bold mb-4">
                WELCOME BACK, {user.username.toUpperCase()}!
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Link href="/events/create" className="punk-button">
                  POST EVENT
                </Link>
                <button onClick={logout} className="punk-button-secondary">
                  LOGOUT
                </button>
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="punk-card max-w-md mx-auto">
              <p className="text-punk-yellow text-punk-lg font-bold mb-4">
                JOIN THE REVOLUTION
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Link href="/auth/login" className="punk-button">
                  LOGIN
                </Link>
                <Link href="/auth/register" className="punk-button-secondary">
                  REGISTER
                </Link>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Advanced Search Filters */}
      <EventSearchFilters
        onFiltersChange={updateFilters}
        metroAreas={metroAreas}
        loading={loading}
      />
      {/* Events Display */}
      <div className="punk-card">
        <div className="punk-card-header">
          <h2 className="punk-card-title">EVENTS</h2>
        </div>
        
        {loading ? (
          <div className="text-center py-12">
            <div className="punk-pulse text-punk-yellow text-punk-lg font-bold">
              LOADING EVENTS...
            </div>
          </div>
        ) : events.length === 0 ? (
          <div className="text-center py-12">
            <div className="punk-card max-w-md mx-auto">
              <p className="text-punk-pink text-punk-lg font-bold mb-4">
                NO EVENTS FOUND
              </p>
              <p className="text-punk-yellow text-punk-sm">
                TRY ADJUSTING YOUR SEARCH FILTERS
              </p>
            </div>
          </div>
        ) : (
          <>
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {events.map((event: any) => {
                const eventDate = new Date(event.event_date)
                const isUpcoming = eventDate > new Date()
                const isPast = !isUpcoming
                
                return (
                  <div 
                    key={event.id} 
                    className={`punk-card cursor-pointer hover:border-punk-pink transition-all duration-300 transform hover:scale-105 ${
                      isPast ? 'opacity-60' : ''
                    }`}
                    onClick={() => window.location.href = `/events/${event.id}`}
                  >
                    {event.poster_thumbnail_url && (
                      <div className="mb-4">
                        <img
                          src={`${process.env.NEXT_PUBLIC_API_URL}${event.poster_thumbnail_url}`}
                          alt={`${event.title} poster`}
                          className="w-full h-48 object-cover border-2 border-punk-neon"
                        />
                      </div>
                    )}
                    
                    <div className="flex justify-between items-start mb-4">
                      <h3 className="text-punk-xl font-punk-alt text-punk-yellow flex-1">
                        {event.title.toUpperCase()}
                      </h3>
                      <div className="flex flex-col items-end space-y-1">
                        {isPast ? (
                          <span className="punk-badge punk-badge-past">
                            PAST
                          </span>
                        ) : (
                          <span className="punk-badge punk-badge-upcoming">
                            UPCOMING
                          </span>
                        )}
                        {event.is_free ? (
                          <span className="punk-badge punk-badge-free">
                            FREE
                          </span>
                        ) : (
                          <span className="punk-badge punk-badge-paid">
                            ${event.ticket_price}
                          </span>
                        )}
                      </div>
                    </div>
                    
                    <div className="space-y-3">
                      <div>
                        <p className="text-punk-pink text-punk-sm font-bold mb-1">
                          VENUE:
                        </p>
                        <p className="text-white text-punk-sm">
                          {event.venue.toUpperCase()}
                        </p>
                        <p className="text-punk-neon text-punk-xs">
                          {event.city.toUpperCase()}, {event.state.toUpperCase()}
                        </p>
                      </div>
                      
                      <div>
                        <p className="text-punk-pink text-punk-sm font-bold mb-1">
                          DATE & TIME:
                        </p>
                        <p className="text-white text-punk-sm font-bold">
                          {eventDate.toLocaleDateString('en-US', {
                            weekday: 'long',
                            month: 'short',
                            day: 'numeric',
                            year: 'numeric'
                          }).toUpperCase()}
                        </p>
                        <p className="text-punk-neon text-punk-sm">
                          {eventDate.toLocaleTimeString('en-US', {
                            hour: 'numeric',
                            minute: '2-digit'
                          })}
                        </p>
                      </div>
                      
                      <div>
                        <p className="text-punk-pink text-punk-sm font-bold mb-1">
                          ORGANIZER:
                        </p>
                        <p className="text-punk-yellow text-punk-sm">
                          {event.organizer.username.toUpperCase()}
                        </p>
                      </div>
                      
                      {event.description && (
                        <div>
                          <p className="text-punk-pink text-punk-sm font-bold mb-1">
                            DESCRIPTION:
                          </p>
                          <p className="text-white text-punk-xs line-clamp-2">
                            {event.description}
                          </p>
                        </div>
                      )}
                    </div>
                    
                    <div className="mt-4 pt-4 border-t border-punk-pink">
                      <p className="text-punk-neon text-punk-xs font-bold text-center">
                        CLICK TO VIEW DETAILS
                      </p>
                    </div>
                  </div>
                )
              })}
            </div>
            
            {/* Pagination */}
            {searchResponse && (
              <div className="mt-8">
                <EventPagination
                  currentPage={searchResponse.page}
                  totalPages={searchResponse.total_pages}
                  totalCount={searchResponse.total_count}
                  perPage={searchResponse.per_page}
                  onPageChange={changePage}
                  loading={loading}
                />
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}
