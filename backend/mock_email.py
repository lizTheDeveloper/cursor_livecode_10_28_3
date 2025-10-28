"""
Mock email service for development and testing
This simulates email sending without requiring actual email infrastructure
"""
import json
from datetime import datetime
from typing import Dict, Any, List
from pathlib import Path


class MockEmailService:
    """Mock implementation of email sending service"""
    
    def __init__(self):
        self.sent_emails = []
        self.email_log_path = Path("email_logs.json")
        self.load_email_log()
    
    def load_email_log(self):
        """Load email log from file if it exists"""
        if self.email_log_path.exists():
            try:
                with open(self.email_log_path, 'r') as f:
                    self.sent_emails = json.load(f)
            except (json.JSONDecodeError, FileNotFoundError):
                self.sent_emails = []
    
    def save_email_log(self):
        """Save email log to file"""
        with open(self.email_log_path, 'w') as f:
            json.dump(self.sent_emails, f, indent=2, default=str)
    
    def send_ticket_confirmation(
        self, 
        to_email: str, 
        event_title: str, 
        event_date: str, 
        venue: str, 
        city: str, 
        tickets: List[Dict[str, Any]]
    ) -> bool:
        """Send ticket confirmation email"""
        email_data = {
            "to": to_email,
            "subject": f"🎫 Your tickets for {event_title}",
            "type": "ticket_confirmation",
            "sent_at": datetime.utcnow().isoformat(),
            "content": {
                "event_title": event_title,
                "event_date": event_date,
                "venue": venue,
                "city": city,
                "tickets": tickets,
                "total_tickets": len(tickets),
                "total_amount": sum(ticket.get("price", 0) for ticket in tickets)
            }
        }
        
        self.sent_emails.append(email_data)
        self.save_email_log()
        
        # Simulate email sending delay
        print(f"📧 MOCK EMAIL SENT to {to_email}")
        print(f"   Subject: {email_data['subject']}")
        print(f"   Event: {event_title} at {venue}")
        print(f"   Tickets: {len(tickets)}")
        
        return True
    
    def send_payment_confirmation(
        self, 
        to_email: str, 
        event_title: str, 
        amount: float, 
        payment_id: str
    ) -> bool:
        """Send payment confirmation email"""
        email_data = {
            "to": to_email,
            "subject": f"💳 Payment confirmed for {event_title}",
            "type": "payment_confirmation",
            "sent_at": datetime.utcnow().isoformat(),
            "content": {
                "event_title": event_title,
                "amount": amount,
                "payment_id": payment_id,
                "currency": "USD"
            }
        }
        
        self.sent_emails.append(email_data)
        self.save_email_log()
        
        print(f"📧 MOCK EMAIL SENT to {to_email}")
        print(f"   Subject: {email_data['subject']}")
        print(f"   Amount: ${amount}")
        
        return True
    
    def send_event_reminder(
        self, 
        to_email: str, 
        event_title: str, 
        event_date: str, 
        venue: str, 
        city: str
    ) -> bool:
        """Send event reminder email"""
        email_data = {
            "to": to_email,
            "subject": f"⏰ Reminder: {event_title} is tomorrow!",
            "type": "event_reminder",
            "sent_at": datetime.utcnow().isoformat(),
            "content": {
                "event_title": event_title,
                "event_date": event_date,
                "venue": venue,
                "city": city
            }
        }
        
        self.sent_emails.append(email_data)
        self.save_email_log()
        
        print(f"📧 MOCK EMAIL SENT to {to_email}")
        print(f"   Subject: {email_data['subject']}")
        
        return True
    
    def send_event_cancellation(
        self, 
        to_email: str, 
        event_title: str, 
        event_date: str, 
        refund_amount: float = 0
    ) -> bool:
        """Send event cancellation email"""
        email_data = {
            "to": to_email,
            "subject": f"❌ Event cancelled: {event_title}",
            "type": "event_cancellation",
            "sent_at": datetime.utcnow().isoformat(),
            "content": {
                "event_title": event_title,
                "event_date": event_date,
                "refund_amount": refund_amount,
                "refund_processed": refund_amount > 0
            }
        }
        
        self.sent_emails.append(email_data)
        self.save_email_log()
        
        print(f"📧 MOCK EMAIL SENT to {to_email}")
        print(f"   Subject: {email_data['subject']}")
        if refund_amount > 0:
            print(f"   Refund: ${refund_amount}")
        
        return True
    
    def get_email_log(self) -> List[Dict[str, Any]]:
        """Get all sent emails"""
        return self.sent_emails
    
    def get_emails_by_type(self, email_type: str) -> List[Dict[str, Any]]:
        """Get emails by type"""
        return [email for email in self.sent_emails if email.get("type") == email_type]
    
    def get_emails_for_user(self, email: str) -> List[Dict[str, Any]]:
        """Get all emails sent to a specific user"""
        return [email for email in self.sent_emails if email.get("to") == email]
    
    def clear_email_log(self):
        """Clear the email log"""
        self.sent_emails = []
        self.save_email_log()


# Global mock email service instance
mock_email = MockEmailService()
