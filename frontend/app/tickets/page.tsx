'use client';

import React, { useState, useEffect } from 'react';
import { useAuth } from '@/lib/auth-context';
import TicketDisplay from '@/components/TicketDisplay';

interface Ticket {
  id: number;
  ticket_code: string;
  event: {
    id: number;
    title: string;
    event_date: string;
    venue: string;
    city: string;
    state: string;
  };
  status: string;
  created_at: string;
  used_at?: string;
}

export default function TicketsPage() {
  const { user } = useAuth();
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (user) {
      fetchTickets();
    }
  }, [user]);

  const fetchTickets = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/tickets/my-tickets', {
        credentials: 'include'
      });

      if (!response.ok) {
        throw new Error('Failed to fetch tickets');
      }

      const data = await response.json();
      setTickets(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load tickets');
    } finally {
      setLoading(false);
    }
  };

  if (!user) {
    return (
      <div className="min-h-screen bg-black text-white p-8">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-3xl font-bold mb-8">My Tickets</h1>
          <div className="bg-red-900 border border-red-500 text-red-200 px-4 py-3 rounded">
            Please log in to view your tickets
          </div>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-black text-white p-8">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-3xl font-bold mb-8">My Tickets</h1>
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-neon-green mx-auto mb-4"></div>
            <p className="text-gray-300">Loading your tickets...</p>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-black text-white p-8">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-3xl font-bold mb-8">My Tickets</h1>
          <div className="bg-red-900 border border-red-500 text-red-200 px-4 py-3 rounded">
            {error}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black text-white p-8">
      <div className="max-w-4xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold">My Tickets</h1>
          <div className="text-neon-pink text-sm">
            {tickets.length} ticket{tickets.length !== 1 ? 's' : ''}
          </div>
        </div>

        {tickets.length === 0 ? (
          <div className="bg-black border-2 border-gray-700 p-8 rounded-lg text-center">
            <div className="text-6xl mb-4">🎫</div>
            <h3 className="text-xl font-bold text-white mb-2">No Tickets Yet</h3>
            <p className="text-gray-300 mb-4">
              You haven't purchased any tickets yet. Check out some events and get your tickets!
            </p>
            <a
              href="/"
              className="inline-block px-6 py-3 bg-neon-green text-black font-bold rounded hover:bg-green-400 transition-colors"
            >
              Browse Events
            </a>
          </div>
        ) : (
          <TicketDisplay tickets={tickets} />
        )}
      </div>
    </div>
  );
}
