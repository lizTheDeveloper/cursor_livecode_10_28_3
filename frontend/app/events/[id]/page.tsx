'use client'

import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { useAuth } from '@/lib/auth-context'
import axios from 'axios'
import SocialShare from '@/components/SocialShare'
import RSVPButton from '@/components/RSVPButton'
import TicketPurchaseButton from '@/components/TicketPurchaseButton'

interface Event {
  id: number
  title: string
  description: string
  event_date: string
  venue: string
  address: string
  city: string
  state: string
  zip_code: string
  is_free: boolean
  ticket_price: number
  max_tickets: number
  poster_image_url: string
  poster_thumbnail_url: string
  created_at: string
  updated_at: string
  organizer: {
    id: number
    username: string
    email: string
  }
  metro_area: {
    id: number
    name: string
    state: string
    country: string
  }
  rsvp_count?: number
  user_rsvp?: {
    id: number
    status: string
  } | null
}

export default function EventDetailPage() {
  const [event, setEvent] = useState<Event | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [deleting, setDeleting] = useState(false)
  const [rsvpCount, setRsvpCount] = useState(0)
  const [userRsvp, setUserRsvp] = useState<{id: number, status: string} | null>(null)
  
  const { user } = useAuth()
  const params = useParams()
  const router = useRouter()
  const eventId = params.id

  useEffect(() => {
    if (eventId) {
      fetchEvent()
    }
  }, [eventId])

  const fetchEvent = async () => {
    try {
      const response = await axios.get(`${process.env.NEXT_PUBLIC_API_URL}/events/${eventId}`)
      setEvent(response.data)
      
      // Fetch RSVP count
      try {
        const rsvpCountResponse = await axios.get(`${process.env.NEXT_PUBLIC_API_URL}/events/${eventId}/rsvp-count`)
        setRsvpCount(rsvpCountResponse.data.rsvp_count)
      } catch (rsvpError) {
        console.log('Could not fetch RSVP count:', rsvpError)
      }
      
      // Fetch user's RSVP if logged in
      if (user) {
        try {
          const token = document.cookie
            .split('; ')
            .find(row => row.startsWith('access_token='))
            ?.split('=')[1]
          
          if (token) {
            const rsvpResponse = await axios.get(`${process.env.NEXT_PUBLIC_API_URL}/events/${eventId}/rsvp`, {
              headers: { Authorization: `Bearer ${token}` }
            })
            setUserRsvp(rsvpResponse.data)
          }
        } catch (rsvpError) {
          console.log('Could not fetch user RSVP:', rsvpError)
        }
      }
    } catch (error: any) {
      setError(error.response?.data?.detail || 'Failed to fetch event')
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async () => {
    if (!confirm('Are you sure you want to delete this event?')) {
      return
    }

    setDeleting(true)
    try {
      const token = document.cookie
        .split('; ')
        .find(row => row.startsWith('access_token='))
        ?.split('=')[1]

      await axios.delete(`${process.env.NEXT_PUBLIC_API_URL}/events/${eventId}`, {
        headers: { Authorization: `Bearer ${token}` }
      })

      router.push('/')
    } catch (error: any) {
      setError(error.response?.data?.detail || 'Failed to delete event')
    } finally {
      setDeleting(false)
    }
  }

  const handleEdit = () => {
    router.push(`/events/${eventId}/edit`)
  }

  const handleRsvpChange = () => {
    // Refresh RSVP data
    fetchEvent()
  }

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto punk-card">
        <p className="text-punk-yellow text-center">Loading event...</p>
      </div>
    )
  }

  if (error || !event) {
    return (
      <div className="max-w-4xl mx-auto punk-card">
        <p className="text-punk-pink text-center">{error || 'Event not found'}</p>
        <div className="text-center mt-4">
          <button onClick={() => router.push('/')} className="punk-button">
            Back to Events
          </button>
        </div>
      </div>
    )
  }

  const isOwner = user && user.id === event.organizer.id
  const eventDate = new Date(event.event_date)
  const isUpcoming = eventDate > new Date()

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Event Header */}
      <div className="punk-card">
        <div className="flex justify-between items-start mb-4">
          <div>
            <h1 className="text-4xl font-bold text-punk-neon mb-2">
              {event.title}
            </h1>
            <p className="text-punk-pink text-lg">
              by {event.organizer.username}
            </p>
          </div>
          
          {isOwner && (
            <div className="flex space-x-2">
              <button
                onClick={handleEdit}
                className="punk-button text-sm"
              >
                EDIT
              </button>
              <button
                onClick={handleDelete}
                disabled={deleting}
                className="punk-button text-sm bg-punk-pink hover:bg-punk-pink/80"
              >
                {deleting ? 'DELETING...' : 'DELETE'}
              </button>
            </div>
          )}
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          {/* Event Info */}
          <div className="space-y-4">
            <div>
              <h3 className="text-punk-yellow font-bold mb-2">Date & Time</h3>
              <p className="text-white">
                {eventDate.toLocaleDateString('en-US', {
                  weekday: 'long',
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric'
                })}
              </p>
              <p className="text-white">
                {eventDate.toLocaleTimeString('en-US', {
                  hour: 'numeric',
                  minute: '2-digit'
                })}
              </p>
              {!isUpcoming && (
                <p className="text-punk-pink text-sm">This event has passed</p>
              )}
            </div>

            <div>
              <h3 className="text-punk-yellow font-bold mb-2">Venue</h3>
              <p className="text-white font-bold">{event.venue}</p>
              <p className="text-white">{event.address}</p>
              <p className="text-white">
                {event.city}, {event.state} {event.zip_code}
              </p>
            </div>

            <div>
              <h3 className="text-punk-yellow font-bold mb-2">Metro Area</h3>
              <p className="text-white">
                {event.metro_area.name}, {event.metro_area.state}
              </p>
            </div>

            <div>
              <h3 className="text-punk-yellow font-bold mb-2">Tickets</h3>
              <p className="text-white">
                {event.is_free ? (
                  <span className="text-punk-neon font-bold">FREE</span>
                ) : (
                  <span className="text-punk-neon font-bold">${event.ticket_price}</span>
                )}
              </p>
              {event.max_tickets && (
                <p className="text-white text-sm">
                  Max {event.max_tickets} tickets
                </p>
              )}
            </div>
          </div>

          {/* Event Description */}
          <div>
            <h3 className="text-punk-yellow font-bold mb-2">Description</h3>
            <div className="text-white whitespace-pre-wrap">
              {event.description || 'No description provided.'}
            </div>
          </div>
        </div>

        {/* Poster Image */}
        {event.poster_image_url && (
          <div className="mt-6">
            <h3 className="text-punk-yellow font-bold mb-2">Poster</h3>
            <img
              src={`${process.env.NEXT_PUBLIC_API_URL}${event.poster_image_url}`}
              alt={`${event.title} poster`}
              className="max-w-full h-auto rounded border-2 border-punk-neon"
            />
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex justify-between items-center mt-6 pt-4 border-t border-punk-pink">
          <button
            onClick={() => router.push('/')}
            className="punk-button"
          >
            Back to Events
          </button>
        </div>
      </div>

      {/* Social Sharing and RSVP Section */}
      <div className="grid md:grid-cols-2 gap-6">
        <SocialShare
          eventTitle={event.title}
          eventUrl={`${window.location.origin}/events/${event.id}`}
          eventDescription={event.description}
          eventDate={eventDate.toLocaleDateString('en-US', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric'
          })}
          eventVenue={event.venue}
        />

        <RSVPButton
          eventId={event.id}
          isUpcoming={isUpcoming}
          currentUserRsvp={userRsvp}
          rsvpCount={rsvpCount}
          onRsvpChange={handleRsvpChange}
        />
      </div>

      {/* Ticket Purchase Section */}
      {isUpcoming && (
        <div className="punk-card">
          <TicketPurchaseButton
            event={event}
            onTicketsPurchased={(tickets) => {
              alert(`Successfully purchased ${tickets.length} ticket${tickets.length > 1 ? 's' : ''}! Check your tickets page.`);
            }}
          />
        </div>
      )}

      {error && (
        <div className="punk-card">
          <p className="text-punk-pink text-center">{error}</p>
        </div>
      )}
    </div>
  )
}
