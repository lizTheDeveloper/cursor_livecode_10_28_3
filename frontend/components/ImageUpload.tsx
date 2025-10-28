'use client'

import { useState, useRef } from 'react'
import axios from 'axios'

interface ImageUploadProps {
  onImageUploaded: (imageUrl: string, thumbnailUrl: string) => void
  onImageRemoved: () => void
  currentImageUrl?: string
  currentThumbnailUrl?: string
}

export default function ImageUpload({ 
  onImageUploaded, 
  onImageRemoved, 
  currentImageUrl, 
  currentThumbnailUrl 
}: ImageUploadProps) {
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState('')
  const [preview, setPreview] = useState<string | null>(currentImageUrl || null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleFileSelect = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return

    // Validate file type
    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp']
    if (!allowedTypes.includes(file.type)) {
      setError('Invalid file type. Please upload JPG, PNG, or WebP images.')
      return
    }

    // Validate file size (5MB max)
    if (file.size > 5 * 1024 * 1024) {
      setError('File too large. Maximum size is 5MB.')
      return
    }

    setError('')
    setUploading(true)

    try {
      // Create preview
      const reader = new FileReader()
      reader.onload = (e) => {
        setPreview(e.target?.result as string)
      }
      reader.readAsDataURL(file)

      // Upload file
      const formData = new FormData()
      formData.append('file', file)

      const token = document.cookie
        .split('; ')
        .find(row => row.startsWith('access_token='))
        ?.split('=')[1]

      const response = await axios.post(
        `${process.env.NEXT_PUBLIC_API_URL}/upload/image`,
        formData,
        {
          headers: {
            'Content-Type': 'multipart/form-data',
            Authorization: `Bearer ${token}`
          }
        }
      )

      onImageUploaded(response.data.original_url, response.data.thumbnail_url)
    } catch (error: any) {
      setError(error.response?.data?.detail || 'Failed to upload image')
      setPreview(null)
    } finally {
      setUploading(false)
    }
  }

  const handleRemoveImage = () => {
    setPreview(null)
    onImageRemoved()
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  const handleClick = () => {
    fileInputRef.current?.click()
  }

  return (
    <div className="space-y-4">
      <label className="punk-label">
        POSTER IMAGE
      </label>
      
      <div className="punk-card border-punk-pink">
        <div className="text-center">
          {preview ? (
            <div className="space-y-4">
              <div className="relative inline-block">
                <img
                  src={preview}
                  alt="Poster preview"
                  className="max-w-full max-h-64 mx-auto border-2 border-punk-neon"
                />
                {uploading && (
                  <div className="absolute inset-0 bg-punk-black bg-opacity-75 flex items-center justify-center">
                    <div className="text-punk-neon font-bold">UPLOADING...</div>
                  </div>
                )}
              </div>
              <div className="flex space-x-4 justify-center">
                <button
                  type="button"
                  onClick={handleClick}
                  disabled={uploading}
                  className="punk-button-secondary text-punk-sm"
                >
                  CHANGE IMAGE
                </button>
                <button
                  type="button"
                  onClick={handleRemoveImage}
                  disabled={uploading}
                  className="punk-button text-punk-sm bg-punk-red border-punk-red hover:bg-punk-red-dark"
                >
                  REMOVE
                </button>
              </div>
            </div>
          ) : (
            <div className="py-8">
              <div className="text-punk-pink text-punk-sm mb-4">
                UPLOAD YOUR DIY POSTER
              </div>
              <button
                type="button"
                onClick={handleClick}
                disabled={uploading}
                className="punk-button"
              >
                {uploading ? 'UPLOADING...' : 'CHOOSE FILE'}
              </button>
              <div className="text-punk-gray text-punk-xs mt-2">
                JPG, PNG, WebP • MAX 5MB
              </div>
            </div>
          )}
        </div>
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/jpg,image/png,image/webp"
        onChange={handleFileSelect}
        className="hidden"
      />

      {error && (
        <div className="punk-card border-punk-red">
          <p className="text-punk-red text-punk-sm text-center font-bold">
            ⚠️ {error.toUpperCase()} ⚠️
          </p>
        </div>
      )}
    </div>
  )
}
