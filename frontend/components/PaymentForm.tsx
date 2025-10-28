'use client';

import React, { useState } from 'react';
import { Event } from '@/lib/types';

interface PaymentFormProps {
  event: Event;
  onSuccess: (tickets: any[]) => void;
  onCancel: () => void;
}

interface PaymentData {
  event_id: number;
  quantity: number;
}

interface PaymentConfirmation {
  payment_intent_id: string;
  payment_method: string;
}

export default function PaymentForm({ event, onSuccess, onCancel }: PaymentFormProps) {
  const [quantity, setQuantity] = useState(1);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [step, setStep] = useState<'form' | 'processing' | 'success'>('form');
  const [paymentIntent, setPaymentIntent] = useState<any>(null);

  const handleQuantityChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newQuantity = parseInt(e.target.value);
    if (newQuantity >= 1 && newQuantity <= 10) {
      setQuantity(newQuantity);
    }
  };

  const handlePayment = async () => {
    if (!event || event.is_free) {
      setError('This event is free, no payment required');
      return;
    }

    setIsProcessing(true);
    setError(null);

    try {
      // Step 1: Create payment intent
      const paymentData: PaymentData = {
        event_id: event.id,
        quantity: quantity
      };

      const response = await fetch('/api/payments/create-intent', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(paymentData),
        credentials: 'include'
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.detail || 'Failed to create payment intent');
      }

      const paymentIntentData = await response.json();
      setPaymentIntent(paymentIntentData);
      setStep('processing');

      // Step 2: Simulate payment processing (mock)
      await new Promise(resolve => setTimeout(resolve, 2000));

      // Step 3: Confirm payment
      const confirmation: PaymentConfirmation = {
        payment_intent_id: paymentIntentData.payment_intent_id,
        payment_method: 'card' // Mock payment method
      };

      const confirmResponse = await fetch('/api/payments/confirm', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(confirmation),
        credentials: 'include'
      });

      if (!confirmResponse.ok) {
        const errorData = await confirmResponse.json();
        throw new Error(errorData.detail || 'Payment confirmation failed');
      }

      const paymentResult = await confirmResponse.json();
      setStep('success');
      
      // Simulate ticket creation
      const mockTickets = Array.from({ length: quantity }, (_, i) => ({
        id: i + 1,
        ticket_code: `TICKET-${Math.random().toString(36).substr(2, 8).toUpperCase()}`,
        event: event,
        status: 'active'
      }));

      onSuccess(mockTickets);

    } catch (err) {
      setError(err instanceof Error ? err.message : 'Payment failed');
      setIsProcessing(false);
      setStep('form');
    }
  };

  const totalPrice = event.ticket_price * quantity;

  if (step === 'success') {
    return (
      <div className="bg-black border-2 border-neon-green p-6 rounded-lg">
        <div className="text-center">
          <div className="text-neon-green text-4xl mb-4">✓</div>
          <h3 className="text-2xl font-bold text-white mb-2">Payment Successful!</h3>
          <p className="text-gray-300 mb-4">
            You've successfully purchased {quantity} ticket{quantity > 1 ? 's' : ''} for {event.title}
          </p>
          <p className="text-neon-pink text-sm">
            Check your email for confirmation details
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-black border-2 border-neon-green p-6 rounded-lg">
      <h3 className="text-2xl font-bold text-white mb-4">Purchase Tickets</h3>
      
      <div className="space-y-4">
        <div>
          <label className="block text-white text-sm font-bold mb-2">
            Quantity
          </label>
          <input
            type="number"
            min="1"
            max="10"
            value={quantity}
            onChange={handleQuantityChange}
            className="w-full px-3 py-2 bg-gray-900 border border-neon-green text-white rounded focus:outline-none focus:border-neon-pink"
            disabled={isProcessing}
          />
        </div>

        <div className="bg-gray-900 p-4 rounded border border-gray-700">
          <div className="flex justify-between items-center mb-2">
            <span className="text-white">Price per ticket:</span>
            <span className="text-neon-green font-bold">${event.ticket_price}</span>
          </div>
          <div className="flex justify-between items-center mb-2">
            <span className="text-white">Quantity:</span>
            <span className="text-white">{quantity}</span>
          </div>
          <hr className="border-gray-600 my-2" />
          <div className="flex justify-between items-center">
            <span className="text-white font-bold">Total:</span>
            <span className="text-neon-green font-bold text-xl">${totalPrice.toFixed(2)}</span>
          </div>
        </div>

        {error && (
          <div className="bg-red-900 border border-red-500 text-red-200 px-4 py-3 rounded">
            {error}
          </div>
        )}

        <div className="flex space-x-4">
          <button
            onClick={onCancel}
            className="flex-1 px-4 py-2 bg-gray-700 text-white rounded hover:bg-gray-600 transition-colors"
            disabled={isProcessing}
          >
            Cancel
          </button>
          <button
            onClick={handlePayment}
            disabled={isProcessing}
            className="flex-1 px-4 py-2 bg-neon-green text-black font-bold rounded hover:bg-green-400 transition-colors disabled:opacity-50"
          >
            {isProcessing ? 'Processing...' : `Pay $${totalPrice.toFixed(2)}`}
          </button>
        </div>

        {step === 'processing' && (
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-neon-green mx-auto mb-2"></div>
            <p className="text-neon-pink">Processing your payment...</p>
          </div>
        )}
      </div>
    </div>
  );
}
