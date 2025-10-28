'use client'

import { useState, useEffect, useCallback } from 'react'

interface MetroArea {
  id: number
  name: string
  state: string
  country: string
}

interface Event {
  id: number
  title: string
  description?: string
  event_date: string
  venue: string
  address: string
  city: string
  state: string
  zip_code?: string
  is_free: boolean
  ticket_price: number
  max_tickets?: number
  poster_image_url?: string
  poster_thumbnail_url?: string
  created_at: string
  updated_at: string
  organizer: {
    id: number
    username: string
    email: string
  }
  metro_area: MetroArea
}

interface EventFilters {
  metro_area_id?: number
  search_query?: string
  start_date?: string
  end_date?: string
  is_free?: boolean
  min_price?: number
  max_price?: number
  sort_by?: string
  sort_order?: string
  page?: number
  per_page?: number
}

interface EventSearchResponse {
  events: Event[]
  total_count: number
  page: number
  per_page: number
  total_pages: number
}

export function useEventSearch() {
  const [events, setEvents] = useState<Event[]>([])
  const [metroAreas, setMetroAreas] = useState<MetroArea[]>([])
  const [loading, setLoading] = useState(true)
  const [searchResponse, setSearchResponse] = useState<EventSearchResponse | null>(null)
  const [filters, setFilters] = useState<EventFilters>({
    search_query: '',
    metro_area_id: undefined,
    start_date: '',
    end_date: '',
    is_free: undefined,
    min_price: undefined,
    max_price: undefined,
    sort_by: 'event_date',
    sort_order: 'asc',
    page: 1,
    per_page: 20
  })

  // Fetch metro areas on mount
  useEffect(() => {
    fetchMetroAreas()
  }, [])

  const fetchMetroAreas = async () => {
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/metro-areas`)
      if (response.ok) {
        const data = await response.json()
        setMetroAreas(data)
      }
    } catch (error) {
      console.error('Error fetching metro areas:', error)
    }
  }

  const searchEvents = useCallback(async (searchFilters: EventFilters) => {
    setLoading(true)
    try {
      const params = new URLSearchParams()
      
      // Add all non-empty filter parameters
      Object.entries(searchFilters).forEach(([key, value]) => {
        if (value !== undefined && value !== '' && value !== null) {
          params.append(key, value.toString())
        }
      })

      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/events/search?${params}`)
      if (response.ok) {
        const data: EventSearchResponse = await response.json()
        setEvents(data.events)
        setSearchResponse(data)
      } else {
        console.error('Error searching events:', response.statusText)
        setEvents([])
        setSearchResponse(null)
      }
    } catch (error) {
      console.error('Error searching events:', error)
      setEvents([])
      setSearchResponse(null)
    } finally {
      setLoading(false)
    }
  }, [])

  const updateFilters = useCallback((newFilters: EventFilters) => {
    setFilters(newFilters)
    searchEvents(newFilters)
  }, [searchEvents])

  const changePage = useCallback((page: number) => {
    const newFilters = { ...filters, page }
    setFilters(newFilters)
    searchEvents(newFilters)
  }, [filters, searchEvents])

  // Initial search on mount
  useEffect(() => {
    searchEvents(filters)
  }, [searchEvents, filters])

  return {
    events,
    metroAreas,
    loading,
    searchResponse,
    filters,
    updateFilters,
    changePage,
    searchEvents
  }
}
