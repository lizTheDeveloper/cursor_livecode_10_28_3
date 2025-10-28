'use client'

import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { useAuth } from '@/lib/auth-context'
import axios from 'axios'
import ImageUpload from '@/components/ImageUpload'

interface MetroArea {
  id: number
  name: string
  state: string
  country: string
}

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
  organizer_id: number
  metro_area_id: number
}

export default function EditEventPage() {
  const [event, setEvent] = useState<Event | null>(null)
  const [metroAreas, setMetroAreas] = useState<MetroArea[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  
  // Form state
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [eventDate, setEventDate] = useState('')
  const [venue, setVenue] = useState('')
  const [address, setAddress] = useState('')
  const [city, setCity] = useState('')
  const [state, setState] = useState('')
  const [zipCode, setZipCode] = useState('')
  const [isFree, setIsFree] = useState(true)
  const [ticketPrice, setTicketPrice] = useState('')
  const [maxTickets, setMaxTickets] = useState('')
  const [metroAreaId, setMetroAreaId] = useState('')
  const [posterImageUrl, setPosterImageUrl] = useState('')
  const [posterThumbnailUrl, setPosterThumbnailUrl] = useState('')
  
  const { user } = useAuth()
  const params = useParams()
  const router = useRouter()
  const eventId = params.id

  useEffect(() => {
    if (eventId) {
      fetchEvent()
      fetchMetroAreas()
    }
  }, [eventId])

  const fetchEvent = async () => {
    try {
      const response = await axios.get(`${process.env.NEXT_PUBLIC_API_URL}/events/${eventId}`)
      const eventData = response.data
      setEvent(eventData)
      
      // Populate form with existing data
      setTitle(eventData.title)
      setDescription(eventData.description || '')
      setEventDate(new Date(eventData.event_date).toISOString().slice(0, 16))
      setVenue(eventData.venue)
      setAddress(eventData.address)
      setCity(eventData.city)
      setState(eventData.state)
      setZipCode(eventData.zip_code || '')
      setIsFree(eventData.is_free)
      setTicketPrice(eventData.ticket_price.toString())
      setMaxTickets(eventData.max_tickets?.toString() || '')
      setMetroAreaId(eventData.metro_area_id.toString())
      setPosterImageUrl(eventData.poster_image_url || '')
      setPosterThumbnailUrl(eventData.poster_thumbnail_url || '')
    } catch (error: any) {
      setError(error.response?.data?.detail || 'Failed to fetch event')
    } finally {
      setLoading(false)
    }
  }

  const fetchMetroAreas = async () => {
    try {
      const response = await axios.get(`${process.env.NEXT_PUBLIC_API_URL}/metro-areas`)
      setMetroAreas(response.data)
    } catch (error) {
      console.error('Error fetching metro areas:', error)
    }
  }

  const handleImageUploaded = (imageUrl: string, thumbnailUrl: string) => {
    setPosterImageUrl(imageUrl)
    setPosterThumbnailUrl(thumbnailUrl)
  }

  const handleImageRemoved = () => {
    setPosterImageUrl('')
    setPosterThumbnailUrl('')
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setSaving(true)

    try {
      const eventData = {
        title,
        description,
        event_date: eventDate,
        venue,
        address,
        city,
        state,
        zip_code: zipCode,
        is_free: isFree,
        ticket_price: isFree ? 0 : parseFloat(ticketPrice),
        max_tickets: maxTickets ? parseInt(maxTickets) : null,
        metro_area_id: parseInt(metroAreaId),
        poster_image_url: posterImageUrl || null
      }

      const token = document.cookie
        .split('; ')
        .find(row => row.startsWith('access_token='))
        ?.split('=')[1]

      await axios.put(`${process.env.NEXT_PUBLIC_API_URL}/events/${eventId}`, eventData, {
        headers: { Authorization: `Bearer ${token}` }
      })

      router.push(`/events/${eventId}`)
    } catch (error: any) {
      setError(error.response?.data?.detail || 'Failed to update event')
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="max-w-2xl mx-auto punk-card">
        <p className="text-punk-yellow text-center">Loading event...</p>
      </div>
    )
  }

  if (error || !event) {
    return (
      <div className="max-w-2xl mx-auto punk-card">
        <p className="text-punk-pink text-center">{error || 'Event not found'}</p>
        <div className="text-center mt-4">
          <button onClick={() => router.push('/')} className="punk-button">
            Back to Events
          </button>
        </div>
      </div>
    )
  }

  if (!user || user.id !== event.organizer_id) {
    return (
      <div className="max-w-2xl mx-auto punk-card">
        <p className="text-punk-pink text-center">You don't have permission to edit this event.</p>
        <div className="text-center mt-4">
          <button onClick={() => router.push(`/events/${eventId}`)} className="punk-button">
            View Event
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-2xl mx-auto punk-card">
      <h1 className="text-3xl font-bold text-punk-neon mb-6 text-center">
        EDIT EVENT
      </h1>
      
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-punk-yellow text-sm font-bold mb-2">
            Event Title *
          </label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="punk-input w-full"
            required
          />
        </div>
        
        <div>
          <label className="block text-punk-yellow text-sm font-bold mb-2">
            Description
          </label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="punk-input w-full h-24"
            rows={3}
          />
        </div>

        <ImageUpload
          onImageUploaded={handleImageUploaded}
          onImageRemoved={handleImageRemoved}
          currentImageUrl={posterImageUrl}
          currentThumbnailUrl={posterThumbnailUrl}
        />
        
        <div>
          <label className="block text-punk-yellow text-sm font-bold mb-2">
            Event Date & Time *
          </label>
          <input
            type="datetime-local"
            value={eventDate}
            onChange={(e) => setEventDate(e.target.value)}
            className="punk-input w-full"
            required
          />
        </div>
        
        <div>
          <label className="block text-punk-yellow text-sm font-bold mb-2">
            Metro Area *
          </label>
          <select
            value={metroAreaId}
            onChange={(e) => setMetroAreaId(e.target.value)}
            className="punk-input w-full"
            required
          >
            <option value="">Select Metro Area</option>
            {metroAreas.map((area) => (
              <option key={area.id} value={area.id}>
                {area.name}, {area.state}
              </option>
            ))}
          </select>
        </div>
        
        <div>
          <label className="block text-punk-yellow text-sm font-bold mb-2">
            Venue *
          </label>
          <input
            type="text"
            value={venue}
            onChange={(e) => setVenue(e.target.value)}
            className="punk-input w-full"
            required
          />
        </div>
        
        <div>
          <label className="block text-punk-yellow text-sm font-bold mb-2">
            Address *
          </label>
          <input
            type="text"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            className="punk-input w-full"
            required
          />
        </div>
        
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-punk-yellow text-sm font-bold mb-2">
              City *
            </label>
            <input
              type="text"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className="punk-input w-full"
              required
            />
          </div>
          
          <div>
            <label className="block text-punk-yellow text-sm font-bold mb-2">
              State *
            </label>
            <input
              type="text"
              value={state}
              onChange={(e) => setState(e.target.value)}
              className="punk-input w-full"
              required
            />
          </div>
        </div>
        
        <div>
          <label className="block text-punk-yellow text-sm font-bold mb-2">
            ZIP Code
          </label>
          <input
            type="text"
            value={zipCode}
            onChange={(e) => setZipCode(e.target.value)}
            className="punk-input w-full"
          />
        </div>
        
        <div>
          <label className="flex items-center space-x-2">
            <input
              type="checkbox"
              checked={isFree}
              onChange={(e) => setIsFree(e.target.checked)}
              className="text-punk-neon"
            />
            <span className="text-punk-yellow text-sm font-bold">
              Free Event
            </span>
          </label>
        </div>
        
        {!isFree && (
          <>
            <div>
              <label className="block text-punk-yellow text-sm font-bold mb-2">
                Ticket Price ($)
              </label>
              <input
                type="number"
                step="0.01"
                min="0"
                value={ticketPrice}
                onChange={(e) => setTicketPrice(e.target.value)}
                className="punk-input w-full"
                required={!isFree}
              />
            </div>
            
            <div>
              <label className="block text-punk-yellow text-sm font-bold mb-2">
                Max Tickets
              </label>
              <input
                type="number"
                min="1"
                value={maxTickets}
                onChange={(e) => setMaxTickets(e.target.value)}
                className="punk-input w-full"
              />
            </div>
          </>
        )}
        
        {error && (
          <div className="text-punk-pink text-sm text-center">
            {error}
          </div>
        )}
        
        <div className="flex space-x-4">
          <button
            type="submit"
            disabled={saving}
            className="punk-button flex-1"
          >
            {saving ? 'SAVING...' : 'SAVE CHANGES'}
          </button>
          
          <button
            type="button"
            onClick={() => router.push(`/events/${eventId}`)}
            className="punk-button flex-1"
          >
            CANCEL
          </button>
        </div>
      </form>
    </div>
  )
}
