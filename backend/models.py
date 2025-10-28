from sqlalchemy import Column, Integer, String, DateTime, Text, Boolean, ForeignKey, Numeric
from sqlalchemy.orm import relationship
from database import Base
from datetime import datetime


class User(Base):
    __tablename__ = "users"
    
    id = Column(Integer, primary_key=True, index=True)
    email = Column(String, unique=True, index=True, nullable=False)
    username = Column(String, unique=True, index=True, nullable=False)
    hashed_password = Column(String, nullable=False)
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    
    events = relationship("Event", back_populates="organizer")


class MetroArea(Base):
    __tablename__ = "metro_areas"
    
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, unique=True, index=True, nullable=False)
    state = Column(String, nullable=False)
    country = Column(String, default="US")
    created_at = Column(DateTime, default=datetime.utcnow)
    
    events = relationship("Event", back_populates="metro_area")


class Event(Base):
    __tablename__ = "events"
    
    id = Column(Integer, primary_key=True, index=True)
    title = Column(String, nullable=False)
    description = Column(Text)
    event_date = Column(DateTime, nullable=False)
    venue = Column(String, nullable=False)
    address = Column(String, nullable=False)
    city = Column(String, nullable=False)
    state = Column(String, nullable=False)
    zip_code = Column(String)
    is_free = Column(Boolean, default=True)
    is_public = Column(Boolean, default=True)  # Add public/private event control
    ticket_price = Column(Numeric(10, 2), default=0.00)
    max_tickets = Column(Integer)
    poster_image_url = Column(String)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    organizer_id = Column(Integer, ForeignKey("users.id"))
    metro_area_id = Column(Integer, ForeignKey("metro_areas.id"))
    
    organizer = relationship("User", back_populates="events")
    metro_area = relationship("MetroArea", back_populates="events")
    rsvps = relationship("RSVP", back_populates="event")


class RSVP(Base):
    __tablename__ = "rsvps"
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    event_id = Column(Integer, ForeignKey("events.id"), nullable=False)
    status = Column(String, default="going")  # going, maybe, not_going
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    user = relationship("User")
    event = relationship("Event", back_populates="rsvps")
    
    # Ensure one RSVP per user per event
    __table_args__ = (
        {"extend_existing": True}
    )


class SocialShare(Base):
    __tablename__ = "social_shares"
    
    id = Column(Integer, primary_key=True, index=True)
    event_id = Column(Integer, ForeignKey("events.id"), nullable=False)
    platform = Column(String, nullable=False)  # facebook, twitter, instagram, copy
    user_id = Column(Integer, ForeignKey("users.id"), nullable=True)  # Optional - anonymous shares
    ip_address = Column(String, nullable=True)  # For anonymous tracking
    created_at = Column(DateTime, default=datetime.utcnow)
    
    event = relationship("Event")
    user = relationship("User")


class Payment(Base):
    __tablename__ = "payments"
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    event_id = Column(Integer, ForeignKey("events.id"), nullable=False)
    stripe_payment_intent_id = Column(String, unique=True, index=True)  # Mock Stripe ID
    amount = Column(Numeric(10, 2), nullable=False)
    currency = Column(String, default="usd")
    status = Column(String, default="pending")  # pending, succeeded, failed, canceled
    payment_method = Column(String)  # card, cash, etc.
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    user = relationship("User")
    event = relationship("Event")
    tickets = relationship("Ticket", back_populates="payment")


class Ticket(Base):
    __tablename__ = "tickets"
    
    id = Column(Integer, primary_key=True, index=True)
    payment_id = Column(Integer, ForeignKey("payments.id"), nullable=False)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    event_id = Column(Integer, ForeignKey("events.id"), nullable=False)
    ticket_code = Column(String, unique=True, index=True, nullable=False)  # Unique ticket code
    status = Column(String, default="active")  # active, used, refunded, canceled
    created_at = Column(DateTime, default=datetime.utcnow)
    used_at = Column(DateTime)
    
    payment = relationship("Payment", back_populates="tickets")
    user = relationship("User")
    event = relationship("Event")
