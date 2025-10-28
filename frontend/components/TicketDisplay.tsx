'use client';

import React from 'react';
import { Event } from '@/lib/types';

interface Ticket {
  id: number;
  ticket_code: string;
  event: Event;
  status: string;
  created_at: string;
  used_at?: string;
}

interface TicketDisplayProps {
  tickets: Ticket[];
}

export default function TicketDisplay({ tickets }: TicketDisplayProps) {
  if (tickets.length === 0) {
    return (
      <div className="bg-black border-2 border-gray-700 p-6 rounded-lg text-center">
        <p className="text-gray-400">No tickets found</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {tickets.map((ticket) => (
        <div key={ticket.id} className="bg-black border-2 border-neon-green p-4 rounded-lg">
          <div className="flex justify-between items-start mb-3">
            <div>
              <h4 className="text-lg font-bold text-white">{ticket.event.title}</h4>
              <p className="text-gray-300 text-sm">
                {new Date(ticket.event.event_date).toLocaleDateString()} at {ticket.event.venue}
              </p>
            </div>
            <div className="text-right">
              <div className="text-neon-green font-bold text-lg">
                {ticket.ticket_code}
              </div>
              <div className={`text-xs px-2 py-1 rounded ${
                ticket.status === 'active' 
                  ? 'bg-green-900 text-green-200' 
                  : ticket.status === 'used'
                  ? 'bg-blue-900 text-blue-200'
                  : 'bg-gray-700 text-gray-300'
              }`}>
                {ticket.status.toUpperCase()}
              </div>
            </div>
          </div>
          
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <span className="text-gray-400">Date:</span>
              <span className="text-white ml-2">
                {new Date(ticket.event.event_date).toLocaleDateString()}
              </span>
            </div>
            <div>
              <span className="text-gray-400">Time:</span>
              <span className="text-white ml-2">
                {new Date(ticket.event.event_date).toLocaleTimeString()}
              </span>
            </div>
            <div>
              <span className="text-gray-400">Venue:</span>
              <span className="text-white ml-2">{ticket.event.venue}</span>
            </div>
            <div>
              <span className="text-gray-400">City:</span>
              <span className="text-white ml-2">{ticket.event.city}</span>
            </div>
          </div>

          {ticket.used_at && (
            <div className="mt-3 pt-3 border-t border-gray-700">
              <p className="text-gray-400 text-sm">
                Used on: {new Date(ticket.used_at).toLocaleString()}
              </p>
            </div>
          )}

          <div className="mt-4 flex justify-between items-center">
            <div className="text-xs text-gray-500">
              Purchased: {new Date(ticket.created_at).toLocaleDateString()}
            </div>
            <div className="text-neon-pink text-xs">
              Keep this ticket safe!
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
