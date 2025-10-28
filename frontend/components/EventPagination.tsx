'use client'

interface EventPaginationProps {
  currentPage: number
  totalPages: number
  totalCount: number
  perPage: number
  onPageChange: (page: number) => void
  loading?: boolean
}

export default function EventPagination({ 
  currentPage, 
  totalPages, 
  totalCount, 
  perPage, 
  onPageChange, 
  loading = false 
}: EventPaginationProps) {
  if (totalPages <= 1) return null

  const getPageNumbers = () => {
    const pages = []
    const maxVisiblePages = 5
    
    if (totalPages <= maxVisiblePages) {
      for (let i = 1; i <= totalPages; i++) {
        pages.push(i)
      }
    } else {
      const startPage = Math.max(1, currentPage - 2)
      const endPage = Math.min(totalPages, startPage + maxVisiblePages - 1)
      
      if (startPage > 1) {
        pages.push(1)
        if (startPage > 2) {
          pages.push('...')
        }
      }
      
      for (let i = startPage; i <= endPage; i++) {
        pages.push(i)
      }
      
      if (endPage < totalPages) {
        if (endPage < totalPages - 1) {
          pages.push('...')
        }
        pages.push(totalPages)
      }
    }
    
    return pages
  }

  const startItem = (currentPage - 1) * perPage + 1
  const endItem = Math.min(currentPage * perPage, totalCount)

  return (
    <div className="punk-card">
      <div className="flex flex-col md:flex-row justify-between items-center space-y-4 md:space-y-0">
        {/* Results Info */}
        <div className="text-punk-yellow text-punk-sm">
          SHOWING {startItem}-{endItem} OF {totalCount} EVENTS
        </div>

        {/* Pagination Controls */}
        <div className="flex items-center space-x-2">
          {/* Previous Button */}
          <button
            onClick={() => onPageChange(currentPage - 1)}
            disabled={currentPage === 1 || loading}
            className={`punk-button text-punk-sm ${
              currentPage === 1 || loading 
                ? 'opacity-50 cursor-not-allowed' 
                : 'hover:bg-punk-pink'
            }`}
          >
            PREV
          </button>

          {/* Page Numbers */}
          <div className="flex space-x-1">
            {getPageNumbers().map((page, index) => (
              <button
                key={index}
                onClick={() => typeof page === 'number' ? onPageChange(page) : null}
                disabled={typeof page !== 'number' || loading}
                className={`punk-button text-punk-sm min-w-[40px] ${
                  page === currentPage
                    ? 'bg-punk-pink text-black'
                    : typeof page === 'number'
                    ? 'hover:bg-punk-pink'
                    : 'opacity-50 cursor-not-allowed'
                }`}
              >
                {page}
              </button>
            ))}
          </div>

          {/* Next Button */}
          <button
            onClick={() => onPageChange(currentPage + 1)}
            disabled={currentPage === totalPages || loading}
            className={`punk-button text-punk-sm ${
              currentPage === totalPages || loading 
                ? 'opacity-50 cursor-not-allowed' 
                : 'hover:bg-punk-pink'
            }`}
          >
            NEXT
          </button>
        </div>
      </div>
    </div>
  )
}
