from sqlalchemy.orm import Session
from sqlalchemy import and_, or_, desc, asc, func
from models import User, MetroArea, Event, RSVP, SocialShare, Payment, Ticket
from schemas import UserCreate, MetroAreaCreate, EventCreate, EventFilters, RSVPCreate, RSVPUpdate, SocialShareCreate, SocialShareAnalytics, PaymentCreate, TicketCreate
from auth import get_password_hash
from typing import List, Optional, Tuple, Dict
from image_utils import get_image_url
from datetime import datetime, date


def get_user_by_email(db: Session, email: str) -> Optional[User]:
    return db.query(User).filter(User.email == email).first()


def get_user_by_username(db: Session, username: str) -> Optional[User]:
    return db.query(User).filter(User.username == username).first()


def create_user(db: Session, user: UserCreate) -> User:
    hashed_password = get_password_hash(user.password)
    db_user = User(
        email=user.email,
        username=user.username,
        hashed_password=hashed_password
    )
    db.add(db_user)
    db.commit()
    db.refresh(db_user)
    return db_user


def get_metro_areas(db: Session, skip: int = 0, limit: int = 100) -> List[MetroArea]:
    return db.query(MetroArea).offset(skip).limit(limit).all()


def create_metro_area(db: Session, metro_area: MetroAreaCreate) -> MetroArea:
    db_metro_area = MetroArea(**metro_area.dict())
    db.add(db_metro_area)
    db.commit()
    db.refresh(db_metro_area)
    return db_metro_area


def get_events(db: Session, skip: int = 0, limit: int = 100) -> List[Event]:
    return db.query(Event).offset(skip).limit(limit).all()


def get_events_by_metro_area(db: Session, metro_area_id: int, skip: int = 0, limit: int = 100) -> List[Event]:
    return db.query(Event).filter(Event.metro_area_id == metro_area_id).offset(skip).limit(limit).all()


def create_event(db: Session, event: EventCreate, organizer_id: int) -> Event:
    db_event = Event(**event.dict(), organizer_id=organizer_id)
    db.add(db_event)
    db.commit()
    db.refresh(db_event)
    return db_event


def get_event(db: Session, event_id: int) -> Optional[Event]:
    return db.query(Event).filter(Event.id == event_id).first()


def update_event(db: Session, event_id: int, event_update: dict, organizer_id: int) -> Optional[Event]:
    db_event = db.query(Event).filter(Event.id == event_id, Event.organizer_id == organizer_id).first()
    if db_event:
        for key, value in event_update.items():
            if value is not None:
                setattr(db_event, key, value)
        db.commit()
        db.refresh(db_event)
    return db_event


def delete_event(db: Session, event_id: int, organizer_id: int) -> bool:
    db_event = db.query(Event).filter(Event.id == event_id, Event.organizer_id == organizer_id).first()
    if db_event:
        db.delete(db_event)
        db.commit()
        return True
    return False


def add_thumbnail_urls_to_events(events: List[Event]) -> List[Event]:
    """Add thumbnail URLs to events that have poster images"""
    for event in events:
        if event.poster_image_url:
            # Extract filename from URL
            filename = event.poster_image_url.split('/')[-1]
            event.poster_thumbnail_url = get_image_url(f"thumb_{filename}", thumbnail=True)
    return events


# Safe column mapping to prevent SQL injection
ALLOWED_SORT_COLUMNS = {
    'event_date': Event.event_date,
    'title': Event.title,
    'created_at': Event.created_at,
    'ticket_price': Event.ticket_price
}

def search_events(db: Session, filters: EventFilters) -> Tuple[List[Event], int]:
    """
    Advanced event search with filtering, sorting, and pagination
    Returns (events, total_count)
    """
    query = db.query(Event)
    
    # Apply filters
    if filters.metro_area_id:
        query = query.filter(Event.metro_area_id == filters.metro_area_id)
    
    if filters.search_query:
        search_term = f"%{filters.search_query}%"
        query = query.filter(
            or_(
                Event.title.ilike(search_term),
                Event.description.ilike(search_term),
                Event.venue.ilike(search_term),
                Event.city.ilike(search_term),
                Event.address.ilike(search_term)
            )
        )
    
    if filters.start_date:
        start_datetime = datetime.combine(filters.start_date, datetime.min.time())
        query = query.filter(Event.event_date >= start_datetime)
    
    if filters.end_date:
        end_datetime = datetime.combine(filters.end_date, datetime.max.time())
        query = query.filter(Event.event_date <= end_datetime)
    
    if filters.is_free is not None:
        query = query.filter(Event.is_free == filters.is_free)
    
    if filters.min_price is not None:
        query = query.filter(Event.ticket_price >= filters.min_price)
    
    if filters.max_price is not None:
        query = query.filter(Event.ticket_price <= filters.max_price)
    
    # Apply sorting with safe column selection
    sort_column = ALLOWED_SORT_COLUMNS.get(filters.sort_by, Event.event_date)
    if filters.sort_order == "desc":
        query = query.order_by(desc(sort_column))
    else:
        query = query.order_by(asc(sort_column))
    
    # Get total count before pagination
    total_count = query.count()
    
    # Apply pagination
    events = query.offset(filters.skip).limit(filters.limit).all()
    
    return events, total_count


def get_events_by_date_range(db: Session, start_date: date, end_date: date, skip: int = 0, limit: int = 100) -> List[Event]:
    """Get events within a specific date range"""
    start_datetime = datetime.combine(start_date, datetime.min.time())
    end_datetime = datetime.combine(end_date, datetime.max.time())
    
    return db.query(Event).filter(
        and_(
            Event.event_date >= start_datetime,
            Event.event_date <= end_datetime
        )
    ).offset(skip).limit(limit).all()


def get_free_events(db: Session, skip: int = 0, limit: int = 100) -> List[Event]:
    """Get all free events"""
    return db.query(Event).filter(Event.is_free == True).offset(skip).limit(limit).all()


def get_paid_events(db: Session, skip: int = 0, limit: int = 100) -> List[Event]:
    """Get all paid events"""
    return db.query(Event).filter(Event.is_free == False).offset(skip).limit(limit).all()


def get_events_by_price_range(db: Session, min_price: float, max_price: float, skip: int = 0, limit: int = 100) -> List[Event]:
    """Get events within a specific price range"""
    return db.query(Event).filter(
        and_(
            Event.ticket_price >= min_price,
            Event.ticket_price <= max_price
        )
    ).offset(skip).limit(limit).all()


# RSVP CRUD operations
def create_rsvp(db: Session, rsvp: RSVPCreate, user_id: int) -> RSVP:
    """Create or update an RSVP for a user and event"""
    # Check if RSVP already exists
    existing_rsvp = db.query(RSVP).filter(
        and_(RSVP.user_id == user_id, RSVP.event_id == rsvp.event_id)
    ).first()
    
    if existing_rsvp:
        # Update existing RSVP
        existing_rsvp.status = rsvp.status
        existing_rsvp.updated_at = datetime.utcnow()
        db.commit()
        db.refresh(existing_rsvp)
        return existing_rsvp
    else:
        # Create new RSVP
        db_rsvp = RSVP(**rsvp.dict(), user_id=user_id)
        db.add(db_rsvp)
        db.commit()
        db.refresh(db_rsvp)
        return db_rsvp


def get_user_rsvp(db: Session, user_id: int, event_id: int) -> Optional[RSVP]:
    """Get a user's RSVP for a specific event"""
    return db.query(RSVP).filter(
        and_(RSVP.user_id == user_id, RSVP.event_id == event_id)
    ).first()


def update_rsvp(db: Session, rsvp_id: int, rsvp_update: RSVPUpdate, user_id: int) -> Optional[RSVP]:
    """Update an existing RSVP"""
    db_rsvp = db.query(RSVP).filter(
        and_(RSVP.id == rsvp_id, RSVP.user_id == user_id)
    ).first()
    
    if db_rsvp:
        db_rsvp.status = rsvp_update.status
        db_rsvp.updated_at = datetime.utcnow()
        db.commit()
        db.refresh(db_rsvp)
    
    return db_rsvp


def delete_rsvp(db: Session, user_id: int, event_id: int) -> bool:
    """Delete a user's RSVP for an event"""
    db_rsvp = db.query(RSVP).filter(
        and_(RSVP.user_id == user_id, RSVP.event_id == event_id)
    ).first()
    
    if db_rsvp:
        db.delete(db_rsvp)
        db.commit()
        return True
    return False


def get_event_rsvps(db: Session, event_id: int) -> List[RSVP]:
    """Get all RSVPs for an event"""
    return db.query(RSVP).filter(RSVP.event_id == event_id).all()


def get_event_rsvp_count(db: Session, event_id: int) -> int:
    """Get the count of RSVPs for an event"""
    return db.query(RSVP).filter(RSVP.event_id == event_id).count()


def get_events_with_rsvp_info(db: Session, user_id: Optional[int] = None, skip: int = 0, limit: int = 100) -> List[Event]:
    """Get events with RSVP information including user's RSVP status"""
    events = db.query(Event).offset(skip).limit(limit).all()
    
    for event in events:
        # Add RSVP count
        event.rsvp_count = get_event_rsvp_count(db, event.id)
        
        # Add user's RSVP if user is logged in
        if user_id:
            event.user_rsvp = get_user_rsvp(db, user_id, event.id)
    
    return events


# Social Share CRUD operations
def create_social_share(db: Session, social_share: SocialShareCreate, user_id: Optional[int] = None, ip_address: Optional[str] = None) -> SocialShare:
    """Create a social share record"""
    db_social_share = SocialShare(
        **social_share.dict(),
        user_id=user_id,
        ip_address=ip_address
    )
    db.add(db_social_share)
    db.commit()
    db.refresh(db_social_share)
    return db_social_share


def get_event_social_shares(db: Session, event_id: int) -> List[SocialShare]:
    """Get all social shares for an event"""
    return db.query(SocialShare).filter(SocialShare.event_id == event_id).order_by(desc(SocialShare.created_at)).all()


def get_event_social_share_analytics(db: Session, event_id: int) -> SocialShareAnalytics:
    """Get social share analytics for an event"""
    shares = get_event_social_shares(db, event_id)
    
    # Calculate platform breakdown
    platform_breakdown = {}
    for share in shares:
        platform = share.platform
        platform_breakdown[platform] = platform_breakdown.get(platform, 0) + 1
    
    return SocialShareAnalytics(
        event_id=event_id,
        total_shares=len(shares),
        platform_breakdown=platform_breakdown,
        recent_shares=shares[:10]  # Last 10 shares
    )


def get_user_social_shares(db: Session, user_id: int) -> List[SocialShare]:
    """Get all social shares by a user"""
    return db.query(SocialShare).filter(SocialShare.user_id == user_id).order_by(desc(SocialShare.created_at)).all()


# Payment CRUD operations
def create_payment(db: Session, payment: PaymentCreate, user_id: int, stripe_payment_intent_id: str) -> Payment:
    """Create a new payment record"""
    db_payment = Payment(
        **payment.dict(),
        user_id=user_id,
        stripe_payment_intent_id=stripe_payment_intent_id
    )
    db.add(db_payment)
    db.commit()
    db.refresh(db_payment)
    return db_payment


def get_payment(db: Session, payment_id: int) -> Optional[Payment]:
    """Get a payment by ID"""
    return db.query(Payment).filter(Payment.id == payment_id).first()


def get_payment_by_stripe_id(db: Session, stripe_payment_intent_id: str) -> Optional[Payment]:
    """Get a payment by Stripe payment intent ID"""
    return db.query(Payment).filter(Payment.stripe_payment_intent_id == stripe_payment_intent_id).first()


def update_payment_status(db: Session, payment_id: int, status: str) -> Optional[Payment]:
    """Update payment status"""
    db_payment = db.query(Payment).filter(Payment.id == payment_id).first()
    if db_payment:
        db_payment.status = status
        db_payment.updated_at = datetime.utcnow()
        db.commit()
        db.refresh(db_payment)
    return db_payment


def get_user_payments(db: Session, user_id: int, skip: int = 0, limit: int = 100) -> List[Payment]:
    """Get all payments by a user"""
    return db.query(Payment).filter(Payment.user_id == user_id).order_by(desc(Payment.created_at)).offset(skip).limit(limit).all()


def get_event_payments(db: Session, event_id: int, skip: int = 0, limit: int = 100) -> List[Payment]:
    """Get all payments for an event"""
    return db.query(Payment).filter(Payment.event_id == event_id).order_by(desc(Payment.created_at)).offset(skip).limit(limit).all()


# Ticket CRUD operations
def create_ticket(db: Session, payment_id: int, user_id: int, event_id: int) -> Ticket:
    """Create a new ticket"""
    import uuid
    ticket_code = f"TICKET-{uuid.uuid4().hex[:8].upper()}"
    
    db_ticket = Ticket(
        payment_id=payment_id,
        user_id=user_id,
        event_id=event_id,
        ticket_code=ticket_code
    )
    db.add(db_ticket)
    db.commit()
    db.refresh(db_ticket)
    return db_ticket


def get_ticket(db: Session, ticket_id: int) -> Optional[Ticket]:
    """Get a ticket by ID"""
    return db.query(Ticket).filter(Ticket.id == ticket_id).first()


def get_ticket_by_code(db: Session, ticket_code: str) -> Optional[Ticket]:
    """Get a ticket by ticket code"""
    return db.query(Ticket).filter(Ticket.ticket_code == ticket_code).first()


def get_user_tickets(db: Session, user_id: int, skip: int = 0, limit: int = 100) -> List[Ticket]:
    """Get all tickets for a user"""
    return db.query(Ticket).filter(Ticket.user_id == user_id).order_by(desc(Ticket.created_at)).offset(skip).limit(limit).all()


def get_event_tickets(db: Session, event_id: int, skip: int = 0, limit: int = 100) -> List[Ticket]:
    """Get all tickets for an event"""
    return db.query(Ticket).filter(Ticket.event_id == event_id).order_by(desc(Ticket.created_at)).offset(skip).limit(limit).all()


def update_ticket_status(db: Session, ticket_id: int, status: str) -> Optional[Ticket]:
    """Update ticket status"""
    db_ticket = db.query(Ticket).filter(Ticket.id == ticket_id).first()
    if db_ticket:
        db_ticket.status = status
        if status == "used":
            db_ticket.used_at = datetime.utcnow()
        db.commit()
        db.refresh(db_ticket)
    return db_ticket


def get_tickets_by_payment(db: Session, payment_id: int) -> List[Ticket]:
    """Get all tickets for a payment"""
    return db.query(Ticket).filter(Ticket.payment_id == payment_id).all()


def get_event_ticket_count(db: Session, event_id: int) -> int:
    """Get the count of tickets sold for an event"""
    return db.query(Ticket).filter(
        and_(Ticket.event_id == event_id, Ticket.status.in_(["active", "used"]))
    ).count()


def check_ticket_availability(db: Session, event_id: int, quantity: int = 1) -> bool:
    """Check if tickets are available for an event"""
    event = get_event(db, event_id)
    if not event or event.is_free:
        return True
    
    if not event.max_tickets:
        return True
    
    current_tickets = get_event_ticket_count(db, event_id)
    return (current_tickets + quantity) <= event.max_tickets
