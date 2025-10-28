'use client'

import { useState } from 'react'

interface EventSearchFiltersProps {
  onFiltersChange: (filters: EventFilters) => void
  metroAreas: MetroArea[]
  loading?: boolean
}

interface MetroArea {
  id: number
  name: string
  state: string
  country: string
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

export default function EventSearchFilters({ onFiltersChange, metroAreas, loading = false }: EventSearchFiltersProps) {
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

  const [showAdvanced, setShowAdvanced] = useState(false)

  const handleFilterChange = (key: keyof EventFilters, value: any) => {
    const newFilters = { ...filters, [key]: value, page: 1 } // Reset to page 1 when filters change
    setFilters(newFilters)
    onFiltersChange(newFilters)
  }

  const clearFilters = () => {
    const clearedFilters = {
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
    }
    setFilters(clearedFilters)
    onFiltersChange(clearedFilters)
  }

  const hasActiveFilters = () => {
    return filters.search_query || 
           filters.metro_area_id || 
           filters.start_date || 
           filters.end_date || 
           filters.is_free !== undefined || 
           filters.min_price !== undefined || 
           filters.max_price !== undefined
  }

  return (
    <div className="punk-card mb-6">
      <div className="punk-card-header">
        <h3 className="punk-card-title">SEARCH & FILTER EVENTS</h3>
      </div>
      
      <div className="space-y-4">
        {/* Search Query */}
        <div>
          <label className="punk-label">SEARCH:</label>
          <input
            type="text"
            value={filters.search_query || ''}
            onChange={(e) => handleFilterChange('search_query', e.target.value)}
            placeholder="Search events, venues, cities..."
            className="punk-input w-full"
            disabled={loading}
          />
        </div>

        {/* Metro Area Filter */}
        <div>
          <label className="punk-label">METRO AREA:</label>
          <select
            value={filters.metro_area_id || ''}
            onChange={(e) => handleFilterChange('metro_area_id', e.target.value ? parseInt(e.target.value) : undefined)}
            className="punk-select w-full"
            disabled={loading}
          >
            <option value="">ALL METRO AREAS</option>
            {metroAreas.map((area) => (
              <option key={area.id} value={area.id}>
                {area.name.toUpperCase()}, {area.state}
              </option>
            ))}
          </select>
        </div>

        {/* Date Range */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="punk-label">START DATE:</label>
            <input
              type="date"
              value={filters.start_date || ''}
              onChange={(e) => handleFilterChange('start_date', e.target.value)}
              className="punk-input w-full"
              disabled={loading}
            />
          </div>
          <div>
            <label className="punk-label">END DATE:</label>
            <input
              type="date"
              value={filters.end_date || ''}
              onChange={(e) => handleFilterChange('end_date', e.target.value)}
              className="punk-input w-full"
              disabled={loading}
            />
          </div>
        </div>

        {/* Advanced Filters Toggle */}
        <div className="flex justify-between items-center">
          <button
            onClick={() => setShowAdvanced(!showAdvanced)}
            className="punk-button-secondary text-punk-sm"
            disabled={loading}
          >
            {showAdvanced ? 'HIDE ADVANCED' : 'SHOW ADVANCED'}
          </button>
          
          {hasActiveFilters() && (
            <button
              onClick={clearFilters}
              className="punk-button text-punk-sm"
              disabled={loading}
            >
              CLEAR ALL
            </button>
          )}
        </div>

        {/* Advanced Filters */}
        {showAdvanced && (
          <div className="space-y-4 pt-4 border-t border-punk-pink">
            {/* Price Type Filter */}
            <div>
              <label className="punk-label">EVENT TYPE:</label>
              <div className="flex space-x-4">
                <label className="flex items-center space-x-2">
                  <input
                    type="radio"
                    name="is_free"
                    checked={filters.is_free === true}
                    onChange={() => handleFilterChange('is_free', true)}
                    className="punk-radio"
                    disabled={loading}
                  />
                  <span className="text-punk-yellow text-punk-sm">FREE ONLY</span>
                </label>
                <label className="flex items-center space-x-2">
                  <input
                    type="radio"
                    name="is_free"
                    checked={filters.is_free === false}
                    onChange={() => handleFilterChange('is_free', false)}
                    className="punk-radio"
                    disabled={loading}
                  />
                  <span className="text-punk-yellow text-punk-sm">PAID ONLY</span>
                </label>
                <label className="flex items-center space-x-2">
                  <input
                    type="radio"
                    name="is_free"
                    checked={filters.is_free === undefined}
                    onChange={() => handleFilterChange('is_free', undefined)}
                    className="punk-radio"
                    disabled={loading}
                  />
                  <span className="text-punk-yellow text-punk-sm">ALL EVENTS</span>
                </label>
              </div>
            </div>

            {/* Price Range */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="punk-label">MIN PRICE ($):</label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  value={filters.min_price || ''}
                  onChange={(e) => handleFilterChange('min_price', e.target.value ? parseFloat(e.target.value) : undefined)}
                  placeholder="0.00"
                  className="punk-input w-full"
                  disabled={loading}
                />
              </div>
              <div>
                <label className="punk-label">MAX PRICE ($):</label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  value={filters.max_price || ''}
                  onChange={(e) => handleFilterChange('max_price', e.target.value ? parseFloat(e.target.value) : undefined)}
                  placeholder="100.00"
                  className="punk-input w-full"
                  disabled={loading}
                />
              </div>
            </div>

            {/* Sorting Options */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="punk-label">SORT BY:</label>
                <select
                  value={filters.sort_by || 'event_date'}
                  onChange={(e) => handleFilterChange('sort_by', e.target.value)}
                  className="punk-select w-full"
                  disabled={loading}
                >
                  <option value="event_date">EVENT DATE</option>
                  <option value="title">TITLE</option>
                  <option value="created_at">DATE POSTED</option>
                  <option value="ticket_price">PRICE</option>
                </select>
              </div>
              <div>
                <label className="punk-label">ORDER:</label>
                <select
                  value={filters.sort_order || 'asc'}
                  onChange={(e) => handleFilterChange('sort_order', e.target.value)}
                  className="punk-select w-full"
                  disabled={loading}
                >
                  <option value="asc">ASCENDING</option>
                  <option value="desc">DESCENDING</option>
                </select>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
