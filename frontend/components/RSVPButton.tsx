'use client';

import React, { useState } from 'react';

interface RSVPButtonProps {
  eventId: number;
  isUpcoming: boolean;
  currentUserRsvp: {
    id: number;
    status: string;
  } | null;
  rsvpCount: number;
  onRsvpChange: () => void;
}

export default function RSVPButton({ 
  eventId, 
  isUpcoming, 
  currentUserRsvp, 
  rsvpCount, 
  onRsvpChange 
}: RSVPButtonProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleRsvp = async (status: string) => {
    if (!isUpcoming) return;
    
    setIsLoading(true);
    setError(null);

    try {
      const token = document.cookie
        .split('; ')
        .find(row => row.startsWith('access_token='))
        ?.split('=')[1];

      if (!token) {
        throw new Error('Not authenticated');
      }

      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/events/${eventId}/rsvp`, {
        method: currentUserRsvp ? 'PUT' : 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ status }),
        credentials: 'include'
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.detail || 'Failed to update RSVP');
      }

      onRsvpChange();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update RSVP');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteRsvp = async () => {
    setIsLoading(true);
    setError(null);

    try {
      const token = document.cookie
        .split('; ')
        .find(row => row.startsWith('access_token='))
        ?.split('=')[1];

      if (!token) {
        throw new Error('Not authenticated');
      }

      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/events/${eventId}/rsvp`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        },
        credentials: 'include'
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.detail || 'Failed to delete RSVP');
      }

      onRsvpChange();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete RSVP');
    } finally {
      setIsLoading(false);
    }
  };

  if (!isUpcoming) {
    return (
      <div className="punk-card">
        <h3 className="text-punk-yellow font-bold mb-2">RSVP</h3>
        <p className="text-gray-300 text-sm">This event has already passed</p>
      </div>
    );
  }

  return (
    <div className="punk-card">
      <h3 className="text-punk-yellow font-bold mb-2">RSVP</h3>
      
      <div className="mb-4">
        <p className="text-white text-sm">
          <span className="text-punk-neon font-bold">{rsvpCount}</span> people going
        </p>
      </div>

      {error && (
        <div className="bg-red-900 border border-red-500 text-red-200 px-3 py-2 rounded mb-4 text-sm">
          {error}
        </div>
      )}

      <div className="space-y-2">
        {currentUserRsvp ? (
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-white text-sm">
                You're <span className="text-punk-neon font-bold">{currentUserRsvp.status}</span>
              </span>
              <button
                onClick={handleDeleteRsvp}
                disabled={isLoading}
                className="text-punk-pink text-sm hover:text-punk-pink/80 disabled:opacity-50"
              >
                Remove RSVP
              </button>
            </div>
            
            <div className="flex space-x-2">
              <button
                onClick={() => handleRsvp('going')}
                disabled={isLoading || currentUserRsvp.status === 'going'}
                className={`flex-1 px-3 py-2 rounded text-sm font-bold transition-colors ${
                  currentUserRsvp.status === 'going'
                    ? 'bg-punk-neon text-black'
                    : 'bg-gray-700 text-white hover:bg-gray-600'
                } disabled:opacity-50`}
              >
                Going
              </button>
              <button
                onClick={() => handleRsvp('maybe')}
                disabled={isLoading || currentUserRsvp.status === 'maybe'}
                className={`flex-1 px-3 py-2 rounded text-sm font-bold transition-colors ${
                  currentUserRsvp.status === 'maybe'
                    ? 'bg-punk-yellow text-black'
                    : 'bg-gray-700 text-white hover:bg-gray-600'
                } disabled:opacity-50`}
              >
                Maybe
              </button>
              <button
                onClick={() => handleRsvp('not_going')}
                disabled={isLoading || currentUserRsvp.status === 'not_going'}
                className={`flex-1 px-3 py-2 rounded text-sm font-bold transition-colors ${
                  currentUserRsvp.status === 'not_going'
                    ? 'bg-punk-pink text-black'
                    : 'bg-gray-700 text-white hover:bg-gray-600'
                } disabled:opacity-50`}
              >
                Not Going
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-2">
            <p className="text-gray-300 text-sm">Are you going to this event?</p>
            <div className="flex space-x-2">
              <button
                onClick={() => handleRsvp('going')}
                disabled={isLoading}
                className="flex-1 px-3 py-2 bg-punk-neon text-black font-bold rounded hover:bg-punk-neon/80 transition-colors disabled:opacity-50"
              >
                Going
              </button>
              <button
                onClick={() => handleRsvp('maybe')}
                disabled={isLoading}
                className="flex-1 px-3 py-2 bg-punk-yellow text-black font-bold rounded hover:bg-punk-yellow/80 transition-colors disabled:opacity-50"
              >
                Maybe
              </button>
              <button
                onClick={() => handleRsvp('not_going')}
                disabled={isLoading}
                className="flex-1 px-3 py-2 bg-punk-pink text-black font-bold rounded hover:bg-punk-pink/80 transition-colors disabled:opacity-50"
              >
                Not Going
              </button>
            </div>
          </div>
        )}
      </div>

      {isLoading && (
        <div className="mt-4 text-center">
          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-punk-neon mx-auto"></div>
        </div>
      )}
    </div>
  );
}
