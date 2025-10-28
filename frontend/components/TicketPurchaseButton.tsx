'use client';

import React, { useState } from 'react';
import { Event } from '@/lib/types';
import PaymentForm from './PaymentForm';

interface TicketPurchaseButtonProps {
  event: Event;
  onTicketsPurchased?: (tickets: any[]) => void;
}

export default function TicketPurchaseButton({ event, onTicketsPurchased }: TicketPurchaseButtonProps) {
  const [showPaymentForm, setShowPaymentForm] = useState(false);

  const handlePurchaseClick = () => {
    if (event.is_free) {
      // For free events, just show a message or handle differently
      alert('This is a free event! No payment required.');
      return;
    }
    setShowPaymentForm(true);
  };

  const handlePaymentSuccess = (tickets: any[]) => {
    setShowPaymentForm(false);
    if (onTicketsPurchased) {
      onTicketsPurchased(tickets);
    }
  };

  const handlePaymentCancel = () => {
    setShowPaymentForm(false);
  };

  if (showPaymentForm) {
    return (
      <PaymentForm
        event={event}
        onSuccess={handlePaymentSuccess}
        onCancel={handlePaymentCancel}
      />
    );
  }

  return (
    <div className="space-y-4">
      {event.is_free ? (
        <div className="bg-black border-2 border-neon-pink p-4 rounded-lg text-center">
          <h3 className="text-xl font-bold text-white mb-2">FREE EVENT</h3>
          <p className="text-gray-300">No ticket purchase required</p>
        </div>
      ) : (
        <div className="bg-black border-2 border-neon-green p-4 rounded-lg">
          <div className="flex justify-between items-center mb-4">
            <div>
              <h3 className="text-xl font-bold text-white">Get Your Tickets</h3>
              <p className="text-gray-300 text-sm">Secure payment processing</p>
            </div>
            <div className="text-right">
              <div className="text-2xl font-bold text-neon-green">
                ${event.ticket_price}
              </div>
              <div className="text-gray-400 text-sm">per ticket</div>
            </div>
          </div>
          
          <button
            onClick={handlePurchaseClick}
            className="w-full px-6 py-3 bg-neon-green text-black font-bold rounded hover:bg-green-400 transition-colors"
          >
            Purchase Tickets
          </button>
        </div>
      )}
    </div>
  );
}
