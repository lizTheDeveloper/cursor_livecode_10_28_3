'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/lib/auth-context'
import axios from 'axios'
import ImageUpload from '@/components/ImageUpload'

interface MetroArea {
  id: number
  name: string
  state: string
  country: string
}

export default function CreateEventPage() {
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
  const [metroAreas, setMetroAreas] = useState<MetroArea[]>([])
  const [posterImageUrl, setPosterImageUrl] = useState('')
  const [posterThumbnailUrl, setPosterThumbnailUrl] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  
  const { user } = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (!user) {
      router.push('/auth/login')
      return
    }
    fetchMetroAreas()
  }, [user, router])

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
    setLoading(true)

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

      await axios.post(`${process.env.NEXT_PUBLIC_API_URL}/events`, eventData, {
        headers: { Authorization: `Bearer ${token}` }
      })

      router.push('/')
    } catch (error: any) {
      setError(error.response?.data?.detail || 'Failed to create event')
    } finally {
      setLoading(false)
    }
  }

  if (!user) {
    return <div>Loading...</div>
  }

  return (
    <div className="max-w-2xl mx-auto punk-card">
      <div className="punk-card-header">
        <h1 className="punk-card-title text-center">
          POST EVENT
        </h1>
        <p className="text-punk-pink text-punk-sm text-center mt-2">
          SPREAD THE WORD ABOUT YOUR SHOW
        </p>
      </div>
      
      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label className="punk-label">
            EVENT TITLE *
          </label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="punk-input w-full"
            placeholder="YOUR SHOW NAME"
            required
          />
        </div>
        
        <div>
          <label className="punk-label">
            DESCRIPTION
          </label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="punk-textarea w-full h-24"
            placeholder="TELL US ABOUT YOUR SHOW..."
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
          <label className="punk-label">
            EVENT DATE & TIME *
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
          <label className="punk-label">
            METRO AREA *
          </label>
          <select
            value={metroAreaId}
            onChange={(e) => setMetroAreaId(e.target.value)}
            className="punk-select w-full"
            required
          >
            <option value="">SELECT METRO AREA</option>
            {metroAreas.map((area) => (
              <option key={area.id} value={area.id}>
                {area.name.toUpperCase()}, {area.state}
              </option>
            ))}
          </select>
        </div>
        
        <div>
          <label className="punk-label">
            VENUE *
          </label>
          <input
            type="text"
            value={venue}
            onChange={(e) => setVenue(e.target.value)}
            className="punk-input w-full"
            placeholder="VENUE NAME"
            required
          />
        </div>
        
        <div>
          <label className="punk-label">
            ADDRESS *
          </label>
          <input
            type="text"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            className="punk-input w-full"
            placeholder="STREET ADDRESS"
            required
          />
        </div>
        
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="punk-label">
              CITY *
            </label>
            <input
              type="text"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className="punk-input w-full"
              placeholder="CITY"
              required
            />
          </div>
          
          <div>
            <label className="punk-label">
              STATE *
            </label>
            <input
              type="text"
              value={state}
              onChange={(e) => setState(e.target.value)}
              className="punk-input w-full"
              placeholder="STATE"
              required
            />
          </div>
        </div>
        
        <div>
          <label className="punk-label">
            ZIP CODE
          </label>
          <input
            type="text"
            value={zipCode}
            onChange={(e) => setZipCode(e.target.value)}
            className="punk-input w-full"
            placeholder="ZIP CODE"
          />
        </div>
        
        <div className="punk-card border-punk-pink">
          <label className="flex items-center space-x-3">
            <input
              type="checkbox"
              checked={isFree}
              onChange={(e) => setIsFree(e.target.checked)}
              className="w-5 h-5 text-punk-neon bg-punk-black border-2 border-punk-neon focus:ring-punk-pink"
            />
            <span className="punk-label mb-0">
              FREE EVENT
            </span>
          </label>
        </div>
        
        {!isFree && (
          <>
            <div>
              <label className="punk-label">
                TICKET PRICE ($)
              </label>
              <input
                type="number"
                step="0.01"
                min="0"
                value={ticketPrice}
                onChange={(e) => setTicketPrice(e.target.value)}
                className="punk-input w-full"
                placeholder="0.00"
                required={!isFree}
              />
            </div>
            
            <div>
              <label className="punk-label">
                MAX TICKETS
              </label>
              <input
                type="number"
                min="1"
                value={maxTickets}
                onChange={(e) => setMaxTickets(e.target.value)}
                className="punk-input w-full"
                placeholder="UNLIMITED"
              />
            </div>
          </>
        )}
        
        {error && (
          <div className="punk-card border-punk-red">
            <p className="text-punk-red text-punk-sm text-center font-bold">
              ⚠️ {error.toUpperCase()} ⚠️
            </p>
          </div>
        )}
        
        <div className="flex flex-col sm:flex-row space-y-4 sm:space-y-0 sm:space-x-4">
          <button
            type="submit"
            disabled={loading}
            className="punk-button flex-1"
          >
            {loading ? 'POSTING...' : 'POST EVENT'}
          </button>
          
          <button
            type="button"
            onClick={() => router.push('/')}
            className="punk-button-secondary flex-1"
          >
            CANCEL
          </button>
        </div>
      </form>
    </div>
  )
}
