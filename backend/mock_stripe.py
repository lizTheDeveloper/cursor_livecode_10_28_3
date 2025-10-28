"""
Mock Stripe service for development and testing
This simulates Stripe API behavior without requiring actual Stripe integration
"""
import uuid
import random
from decimal import Decimal
from typing import Dict, Any
from datetime import datetime, timedelta


class MockStripeService:
    """Mock implementation of Stripe payment processing"""
    
    def __init__(self):
        self.payment_intents = {}
        self.customers = {}
    
    def create_payment_intent(
        self, 
        amount: Decimal, 
        currency: str = "usd",
        metadata: Dict[str, Any] = None
    ) -> Dict[str, Any]:
        """Create a mock payment intent"""
        payment_intent_id = f"pi_mock_{uuid.uuid4().hex[:24]}"
        client_secret = f"{payment_intent_id}_secret_{uuid.uuid4().hex[:8]}"
        
        # Simulate different success rates for testing
        success_rate = 0.85  # 85% success rate
        status = "succeeded" if random.random() < success_rate else "requires_payment_method"
        
        payment_intent = {
            "id": payment_intent_id,
            "client_secret": client_secret,
            "amount": int(amount * 100),  # Convert to cents
            "currency": currency,
            "status": status,
            "created": int(datetime.utcnow().timestamp()),
            "metadata": metadata or {},
            "payment_method_types": ["card"],
            "confirmation_method": "automatic",
            "capture_method": "automatic"
        }
        
        self.payment_intents[payment_intent_id] = payment_intent
        return payment_intent
    
    def retrieve_payment_intent(self, payment_intent_id: str) -> Dict[str, Any]:
        """Retrieve a mock payment intent"""
        if payment_intent_id not in self.payment_intents:
            raise ValueError(f"Payment intent {payment_intent_id} not found")
        
        payment_intent = self.payment_intents[payment_intent_id]
        
        # Simulate payment processing delay
        if payment_intent["status"] == "requires_payment_method":
            # Randomly update status to succeeded after some time
            if random.random() < 0.3:  # 30% chance to succeed on retrieval
                payment_intent["status"] = "succeeded"
        
        return payment_intent
    
    def confirm_payment_intent(
        self, 
        payment_intent_id: str, 
        payment_method: str = "card"
    ) -> Dict[str, Any]:
        """Confirm a mock payment intent"""
        if payment_intent_id not in self.payment_intents:
            raise ValueError(f"Payment intent {payment_intent_id} not found")
        
        payment_intent = self.payment_intents[payment_intent_id]
        
        # Simulate payment confirmation
        if payment_intent["status"] == "requires_payment_method":
            # 90% success rate for confirmation
            if random.random() < 0.9:
                payment_intent["status"] = "succeeded"
                payment_intent["payment_method"] = payment_method
            else:
                payment_intent["status"] = "payment_failed"
                payment_intent["last_payment_error"] = {
                    "code": "card_declined",
                    "message": "Your card was declined.",
                    "type": "card_error"
                }
        
        return payment_intent
    
    def cancel_payment_intent(self, payment_intent_id: str) -> Dict[str, Any]:
        """Cancel a mock payment intent"""
        if payment_intent_id not in self.payment_intents:
            raise ValueError(f"Payment intent {payment_intent_id} not found")
        
        payment_intent = self.payment_intents[payment_intent_id]
        payment_intent["status"] = "canceled"
        payment_intent["canceled_at"] = int(datetime.utcnow().timestamp())
        
        return payment_intent
    
    def create_customer(self, email: str, name: str = None) -> Dict[str, Any]:
        """Create a mock customer"""
        customer_id = f"cus_mock_{uuid.uuid4().hex[:24]}"
        
        customer = {
            "id": customer_id,
            "email": email,
            "name": name,
            "created": int(datetime.utcnow().timestamp()),
            "object": "customer"
        }
        
        self.customers[customer_id] = customer
        return customer
    
    def retrieve_customer(self, customer_id: str) -> Dict[str, Any]:
        """Retrieve a mock customer"""
        if customer_id not in self.customers:
            raise ValueError(f"Customer {customer_id} not found")
        
        return self.customers[customer_id]
    
    def create_refund(
        self, 
        payment_intent_id: str, 
        amount: Decimal = None,
        reason: str = "requested_by_customer"
    ) -> Dict[str, Any]:
        """Create a mock refund"""
        if payment_intent_id not in self.payment_intents:
            raise ValueError(f"Payment intent {payment_intent_id} not found")
        
        payment_intent = self.payment_intents[payment_intent_id]
        
        if payment_intent["status"] != "succeeded":
            raise ValueError("Can only refund succeeded payments")
        
        refund_id = f"re_mock_{uuid.uuid4().hex[:24]}"
        refund_amount = amount or Decimal(payment_intent["amount"]) / 100
        
        refund = {
            "id": refund_id,
            "payment_intent": payment_intent_id,
            "amount": int(refund_amount * 100),
            "currency": payment_intent["currency"],
            "status": "succeeded",
            "reason": reason,
            "created": int(datetime.utcnow().timestamp()),
            "object": "refund"
        }
        
        return refund


# Global mock service instance
mock_stripe = MockStripeService()
