from fastapi import FastAPI, Depends, HTTPException, status, UploadFile, File, Form, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.middleware.trustedhost import TrustedHostMiddleware
from fastapi.middleware.httpsredirect import HTTPSRedirectMiddleware
from slowapi import Limiter, _rate_limit_exceeded_handler
from slowapi.util import get_remote_address
from slowapi.errors import RateLimitExceeded
from fastapi_csrf_protect import CsrfProtect
from sqlalchemy.orm import Session
from datetime import timedelta
from typing import List, Optional
import logging
import uuid

from database import get_db, engine
from models import Base
from schemas import UserCreate, UserResponse, UserLogin, Token, MetroAreaCreate, MetroAreaResponse, EventResponse, EventCreate, EventUpdate, EventFilters, EventSearchResponse, RSVPCreate, RSVPUpdate, RSVPResponse, EventWithRSVP, PaymentIntentCreate, PaymentIntentResponse, PaymentConfirmation, PaymentResponse, TicketResponse
from crud import (
    get_user_by_email, get_user_by_username, create_user, get_metro_areas, create_metro_area,
    get_events, get_events_by_metro_area, create_event, get_event, update_event, delete_event,
    add_thumbnail_urls_to_events, search_events, get_events_by_date_range, get_free_events,
    get_paid_events, get_events_by_price_range, create_rsvp, get_user_rsvp, update_rsvp,
    delete_rsvp, get_event_rsvps, get_event_rsvp_count, get_events_with_rsvp_info,
    create_social_share, get_event_social_shares, get_event_social_share_analytics, get_user_social_shares,
    create_payment, get_payment, get_payment_by_stripe_id, update_payment_status,
    get_user_payments, get_event_payments, create_ticket, get_ticket, get_ticket_by_code,
    get_user_tickets, get_event_tickets, update_ticket_status, get_tickets_by_payment,
    get_event_ticket_count, check_ticket_availability
)
from auth import verify_password, create_access_token, get_current_user
from config import settings
from image_utils import validate_image_file, save_image_file, get_image_url, delete_image_file
from mock_stripe import mock_stripe
from mock_email import mock_email

# Create database tables
Base.metadata.create_all(bind=engine)

# Configure security logger
security_logger = logging.getLogger('security')
security_logger.setLevel(logging.INFO)
handler = logging.FileHandler('security.log')
security_logger.addHandler(handler)

# Initialize rate limiter
limiter = Limiter(key_func=get_remote_address)

# Initialize CSRF protection
csrf_protect = CsrfProtect()

app = FastAPI(title="Punk Events API", version="1.0.0")

# Add rate limiting
app.state.limiter = limiter
app.add_exception_handler(RateLimitExceeded, _rate_limit_exceeded_handler)

# Add CSRF protection
csrf_protect.init_app(app)

# Add security middleware
app.add_middleware(TrustedHostMiddleware, allowed_hosts=["*"])
app.add_middleware(HTTPSRedirectMiddleware)

# CORS middleware with restricted origins
app.add_middleware(
    CORSMiddleware,
    allow_origins=["https://yourdomain.com", "https://www.yourdomain.com", "http://localhost:6788"],
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "DELETE"],
    allow_headers=["Authorization", "Content-Type"],
)

# Add security headers middleware
@app.middleware("http")
async def add_security_headers(request: Request, call_next):
    response = await call_next(request)
    response.headers["X-Content-Type-Options"] = "nosniff"
    response.headers["X-Frame-Options"] = "DENY"
    response.headers["X-XSS-Protection"] = "1; mode=block"
    response.headers["Strict-Transport-Security"] = "max-age=31536000; includeSubDomains"
    response.headers["Content-Security-Policy"] = "default-src 'self'"
    return response

# Add request ID tracking
@app.middleware("http")
async def add_request_id(request: Request, call_next):
    request_id = str(uuid.uuid4())
    request.state.request_id = request_id
    response = await call_next(request)
    response.headers["X-Request-ID"] = request_id
    return response

# Add content type validation
@app.middleware("http")
async def validate_content_type(request: Request, call_next):
    if request.method in ["POST", "PUT", "PATCH"]:
        content_type = request.headers.get("content-type", "")
        if not content_type.startswith("application/json"):
            raise HTTPException(status_code=400, detail="Invalid content type")
    return await call_next(request)

# Mount static files for image serving
app.mount("/static/images/originals", StaticFiles(directory="uploads/images"), name="originals")
app.mount("/static/images/thumbnails", StaticFiles(directory="uploads/thumbnails"), name="thumbnails")


@app.post("/auth/register", response_model=UserResponse)
@limiter.limit("3/minute")
def register_user(request: Request, user: UserCreate, db: Session = Depends(get_db)):
    # Check if user already exists
    if get_user_by_email(db, user.email):
        security_logger.warning(f"Registration attempt with existing email: {user.email}")
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email already registered"
        )
    
    if get_user_by_username(db, user.username):
        security_logger.warning(f"Registration attempt with existing username: {user.username}")
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Username already taken"
        )
    
    security_logger.info(f"New user registration: {user.email}")
    return create_user(db, user)


@app.post("/auth/login", response_model=Token)
@limiter.limit("5/minute")
def login_user(request: Request, user_credentials: UserLogin, db: Session = Depends(get_db)):
    user = get_user_by_email(db, user_credentials.email)
    if not user or not verify_password(user_credentials.password, user.hashed_password):
        security_logger.warning(f"Failed login attempt for email: {user_credentials.email}")
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    security_logger.info(f"Successful login for user: {user.email}")
    access_token_expires = timedelta(minutes=settings.access_token_expire_minutes)
    access_token = create_access_token(
        data={"sub": user.email}, expires_delta=access_token_expires
    )
    return {"access_token": access_token, "token_type": "bearer"}


@app.get("/auth/me", response_model=UserResponse)
def get_current_user_info(current_user: UserResponse = Depends(get_current_user)):
    return current_user


@app.get("/metro-areas", response_model=List[MetroAreaResponse])
def get_metro_areas_list(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    return get_metro_areas(db, skip=skip, limit=limit)


@app.post("/metro-areas", response_model=MetroAreaResponse)
def create_metro_area_endpoint(metro_area: MetroAreaCreate, db: Session = Depends(get_db)):
    return create_metro_area(db, metro_area)


@app.get("/events", response_model=List[EventResponse])
def get_events_list(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    events = get_events(db, skip=skip, limit=limit)
    return add_thumbnail_urls_to_events(events)


@app.get("/events/metro-area/{metro_area_id}", response_model=List[EventResponse])
def get_events_by_metro_area_endpoint(
    metro_area_id: int, 
    skip: int = 0, 
    limit: int = 100, 
    db: Session = Depends(get_db)
):
    events = get_events_by_metro_area(db, metro_area_id, skip=skip, limit=limit)
    return add_thumbnail_urls_to_events(events)


@app.get("/events/search", response_model=EventSearchResponse)
def search_events_endpoint(
    metro_area_id: Optional[int] = None,
    search_query: Optional[str] = None,
    start_date: Optional[str] = None,
    end_date: Optional[str] = None,
    is_free: Optional[bool] = None,
    min_price: Optional[float] = None,
    max_price: Optional[float] = None,
    sort_by: str = "event_date",
    sort_order: str = "asc",
    page: int = 1,
    per_page: int = 20,
    db: Session = Depends(get_db)
):
    """Advanced event search with filtering, sorting, and pagination"""
    from datetime import datetime
    
    # Convert date strings to date objects
    start_date_obj = None
    end_date_obj = None
    if start_date:
        start_date_obj = datetime.strptime(start_date, "%Y-%m-%d").date()
    if end_date:
        end_date_obj = datetime.strptime(end_date, "%Y-%m-%d").date()
    
    # Calculate skip value for pagination
    skip = (page - 1) * per_page
    
    # Create filters object
    filters = EventFilters(
        metro_area_id=metro_area_id,
        search_query=search_query,
        start_date=start_date_obj,
        end_date=end_date_obj,
        is_free=is_free,
        min_price=min_price,
        max_price=max_price,
        sort_by=sort_by,
        sort_order=sort_order,
        skip=skip,
        limit=per_page
    )
    
    # Search events
    events, total_count = search_events(db, filters)
    events_with_thumbnails = add_thumbnail_urls_to_events(events)
    
    # Calculate pagination info
    total_pages = (total_count + per_page - 1) // per_page
    
    return EventSearchResponse(
        events=events_with_thumbnails,
        total_count=total_count,
        page=page,
        per_page=per_page,
        total_pages=total_pages
    )


@app.get("/events/free", response_model=List[EventResponse])
def get_free_events_endpoint(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    """Get all free events"""
    events = get_free_events(db, skip=skip, limit=limit)
    return add_thumbnail_urls_to_events(events)


@app.get("/events/paid", response_model=List[EventResponse])
def get_paid_events_endpoint(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    """Get all paid events"""
    events = get_paid_events(db, skip=skip, limit=limit)
    return add_thumbnail_urls_to_events(events)


@app.get("/events/date-range", response_model=List[EventResponse])
def get_events_by_date_range_endpoint(
    start_date: str,
    end_date: str,
    skip: int = 0,
    limit: int = 100,
    db: Session = Depends(get_db)
):
    """Get events within a specific date range"""
    from datetime import datetime
    
    start_date_obj = datetime.strptime(start_date, "%Y-%m-%d").date()
    end_date_obj = datetime.strptime(end_date, "%Y-%m-%d").date()
    
    events = get_events_by_date_range(db, start_date_obj, end_date_obj, skip=skip, limit=limit)
    return add_thumbnail_urls_to_events(events)


@app.get("/events/price-range", response_model=List[EventResponse])
def get_events_by_price_range_endpoint(
    min_price: float,
    max_price: float,
    skip: int = 0,
    limit: int = 100,
    db: Session = Depends(get_db)
):
    """Get events within a specific price range"""
    events = get_events_by_price_range(db, min_price, max_price, skip=skip, limit=limit)
    return add_thumbnail_urls_to_events(events)


@app.post("/events", response_model=EventResponse)
@csrf_protect
def create_event_endpoint(
    event: EventCreate,
    request: Request,
    current_user: UserResponse = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    return create_event(db, event, current_user.id)


@app.get("/events/{event_id}", response_model=EventResponse)
def get_event_endpoint(
    event_id: int, 
    current_user: UserResponse = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    event = get_event(db, event_id)
    if not event:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Event not found"
        )
    
    # Check if user has access (public events or user is organizer)
    if not event.is_public and event.organizer_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Access denied"
        )
    
    events_with_thumbnails = add_thumbnail_urls_to_events([event])
    return events_with_thumbnails[0]


@app.put("/events/{event_id}", response_model=EventResponse)
@csrf_protect
def update_event_endpoint(
    event_id: int,
    event_update: EventUpdate,
    request: Request,
    current_user: UserResponse = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    # Convert Pydantic model to dict, excluding None values
    update_data = {k: v for k, v in event_update.dict().items() if v is not None}
    
    event = update_event(db, event_id, update_data, current_user.id)
    if not event:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Event not found or you don't have permission to update it"
        )
    events_with_thumbnails = add_thumbnail_urls_to_events([event])
    return events_with_thumbnails[0]


@app.delete("/events/{event_id}")
@csrf_protect
def delete_event_endpoint(
    event_id: int,
    request: Request,
    current_user: UserResponse = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    success = delete_event(db, event_id, current_user.id)
    if not success:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Event not found or you don't have permission to delete it"
        )
    return {"message": "Event deleted successfully"}


@app.post("/upload/image")
@limiter.limit("10/minute")
async def upload_image(
    request: Request,
    file: UploadFile = File(...),
    current_user: UserResponse = Depends(get_current_user)
):
    """Upload an image file and return URLs for original and thumbnail"""
    try:
        # Validate the uploaded file
        await validate_image_file(file)
        
        # Save the image and create thumbnail
        original_filename, thumbnail_filename = await save_image_file(file)
        
        # Generate URLs
        original_url = get_image_url(original_filename)
        thumbnail_url = get_image_url(thumbnail_filename, thumbnail=True)
        
        return {
            "message": "Image uploaded successfully",
            "original_url": original_url,
            "thumbnail_url": thumbnail_url,
            "filename": original_filename
        }
    
    except HTTPException:
        raise
    except Exception as e:
        # Log detailed error for debugging
        security_logger.error(f"Error uploading image: {str(e)}", exc_info=True)
        
        # Return generic error to client
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Error uploading image. Please try again."
        )


@app.delete("/upload/image/{filename}")
def delete_image(
    filename: str,
    current_user: UserResponse = Depends(get_current_user)
):
    """Delete an image file and its thumbnail"""
    try:
        delete_image_file(filename)
        return {"message": "Image deleted successfully"}
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error deleting image: {str(e)}"
        )


# RSVP endpoints
@app.post("/events/{event_id}/rsvp", response_model=RSVPResponse)
def create_event_rsvp(
    event_id: int,
    rsvp: RSVPCreate,
    current_user: UserResponse = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Create or update an RSVP for an event"""
    # Verify event exists
    event = get_event(db, event_id)
    if not event:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Event not found"
        )
    
    # Set event_id from URL parameter
    rsvp.event_id = event_id
    
    db_rsvp = create_rsvp(db, rsvp, current_user.id)
    return db_rsvp


@app.get("/events/{event_id}/rsvp", response_model=Optional[RSVPResponse])
def get_event_rsvp(
    event_id: int,
    current_user: UserResponse = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get user's RSVP for an event"""
    rsvp = get_user_rsvp(db, current_user.id, event_id)
    return rsvp


@app.put("/events/{event_id}/rsvp", response_model=RSVPResponse)
def update_event_rsvp(
    event_id: int,
    rsvp_update: RSVPUpdate,
    current_user: UserResponse = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Update user's RSVP for an event"""
    rsvp = get_user_rsvp(db, current_user.id, event_id)
    if not rsvp:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="RSVP not found"
        )
    
    updated_rsvp = update_rsvp(db, rsvp.id, rsvp_update, current_user.id)
    return updated_rsvp


@app.delete("/events/{event_id}/rsvp")
def delete_event_rsvp(
    event_id: int,
    current_user: UserResponse = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Delete user's RSVP for an event"""
    success = delete_rsvp(db, current_user.id, event_id)
    if not success:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="RSVP not found"
        )
    return {"message": "RSVP deleted successfully"}


@app.get("/events/{event_id}/rsvps", response_model=List[RSVPResponse])
def get_event_rsvps_list(
    event_id: int,
    db: Session = Depends(get_db)
):
    """Get all RSVPs for an event"""
    rsvps = get_event_rsvps(db, event_id)
    return rsvps


@app.get("/events/{event_id}/rsvp-count")
def get_event_rsvp_count_endpoint(
    event_id: int,
    db: Session = Depends(get_db)
):
    """Get RSVP count for an event"""
    count = get_event_rsvp_count(db, event_id)
    return {"event_id": event_id, "rsvp_count": count}


# User profile endpoints
@app.get("/auth/me", response_model=UserResponse)
def get_current_user_profile(
    current_user: UserResponse = Depends(get_current_user)
):
    """Get current user's profile"""
    return current_user


@app.get("/events/my-events", response_model=List[EventResponse])
def get_user_events(
    current_user: UserResponse = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get events created by the current user"""
    events = db.query(Event).filter(Event.organizer_id == current_user.id).order_by(Event.created_at.desc()).all()
    events_with_thumbnails = add_thumbnail_urls_to_events(events)
    return events_with_thumbnails


@app.get("/auth/my-rsvps", response_model=List[RSVPResponse])
def get_user_rsvps(
    current_user: UserResponse = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get RSVPs by the current user"""
    rsvps = db.query(RSVP).filter(RSVP.user_id == current_user.id).order_by(RSVP.created_at.desc()).all()
    return rsvps


# Social Share endpoints
@app.post("/events/{event_id}/share", response_model=SocialShareResponse)
def track_social_share(
    event_id: int,
    social_share: SocialShareCreate,
    request: Request,
    current_user: Optional[UserResponse] = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Track a social share of an event"""
    # Verify event exists
    event = get_event(db, event_id)
    if not event:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Event not found"
        )
    
    # Set event_id from URL parameter
    social_share.event_id = event_id
    
    # Get IP address for anonymous tracking
    ip_address = request.client.host if request.client else None
    
    # Create social share record
    db_social_share = create_social_share(
        db, 
        social_share, 
        user_id=current_user.id if current_user else None,
        ip_address=ip_address
    )
    
    return db_social_share


@app.get("/events/{event_id}/shares", response_model=List[SocialShareResponse])
def get_event_social_shares_list(
    event_id: int,
    db: Session = Depends(get_db)
):
    """Get all social shares for an event"""
    shares = get_event_social_shares(db, event_id)
    return shares


@app.get("/events/{event_id}/share-analytics", response_model=SocialShareAnalytics)
def get_event_share_analytics(
    event_id: int,
    db: Session = Depends(get_db)
):
    """Get social share analytics for an event"""
    analytics = get_event_social_share_analytics(db, event_id)
    return analytics


@app.get("/auth/my-shares", response_model=List[SocialShareResponse])
def get_user_social_shares_list(
    current_user: UserResponse = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get social shares by the current user"""
    shares = get_user_social_shares(db, current_user.id)
    return shares


# Payment endpoints
@app.post("/payments/create-intent", response_model=PaymentIntentResponse)
def create_payment_intent(
    payment_data: PaymentIntentCreate,
    current_user: UserResponse = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Create a payment intent for ticket purchase"""
    # Get event details
    event = get_event(db, payment_data.event_id)
    if not event:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Event not found"
        )
    
    if event.is_free:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="This event is free, no payment required"
        )
    
    # Check ticket availability
    if not check_ticket_availability(db, payment_data.event_id, payment_data.quantity):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Not enough tickets available"
        )
    
    # Calculate total amount
    total_amount = event.ticket_price * payment_data.quantity
    
    # Create payment intent with mock Stripe
    payment_intent = mock_stripe.create_payment_intent(
        amount=total_amount,
        currency="usd",
        metadata={
            "event_id": payment_data.event_id,
            "user_id": current_user.id,
            "quantity": payment_data.quantity
        }
    )
    
    return PaymentIntentResponse(
        client_secret=payment_intent["client_secret"],
        payment_intent_id=payment_intent["id"],
        amount=total_amount,
        currency=payment_intent["currency"],
        status=payment_intent["status"]
    )


@app.post("/payments/confirm", response_model=PaymentResponse)
def confirm_payment(
    confirmation: PaymentConfirmation,
    current_user: UserResponse = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Confirm a payment and create tickets"""
    # Get payment intent from mock Stripe
    try:
        payment_intent = mock_stripe.retrieve_payment_intent(confirmation.payment_intent_id)
    except ValueError:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Payment intent not found"
        )
    
    # Confirm payment with mock Stripe
    confirmed_intent = mock_stripe.confirm_payment_intent(
        confirmation.payment_intent_id,
        confirmation.payment_method
    )
    
    if confirmed_intent["status"] != "succeeded":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Payment failed"
        )
    
    # Get event details
    event = get_event(db, payment_intent["metadata"]["event_id"])
    if not event:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Event not found"
        )
    
    # Create payment record
    from schemas import PaymentCreate
    payment_create = PaymentCreate(
        event_id=event.id,
        amount=Decimal(payment_intent["amount"]) / 100,
        currency=payment_intent["currency"],
        payment_method=confirmation.payment_method
    )
    
    payment = create_payment(db, payment_create, current_user.id, confirmation.payment_intent_id)
    
    # Create tickets
    quantity = payment_intent["metadata"]["quantity"]
    tickets = []
    for _ in range(quantity):
        ticket = create_ticket(db, payment.id, current_user.id, event.id)
        tickets.append(ticket)
    
    # Send confirmation email
    try:
        mock_email.send_ticket_confirmation(
            to_email=current_user.email,
            event_title=event.title,
            event_date=event.event_date.strftime("%B %d, %Y at %I:%M %p"),
            venue=event.venue,
            city=event.city,
            tickets=[{
                "ticket_code": ticket.ticket_code,
                "price": float(event.ticket_price)
            } for ticket in tickets]
        )
        
        mock_email.send_payment_confirmation(
            to_email=current_user.email,
            event_title=event.title,
            amount=float(payment.amount),
            payment_id=payment.stripe_payment_intent_id
        )
    except Exception as e:
        print(f"Failed to send confirmation email: {e}")
    
    return payment


@app.get("/payments/my-payments", response_model=List[PaymentResponse])
def get_my_payments(
    current_user: UserResponse = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get current user's payment history"""
    payments = get_user_payments(db, current_user.id)
    return payments


@app.get("/payments/{payment_id}", response_model=PaymentResponse)
def get_payment_details(
    payment_id: int,
    current_user: UserResponse = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get payment details"""
    payment = get_payment(db, payment_id)
    if not payment or payment.user_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Payment not found"
        )
    return payment


# Ticket endpoints
@app.get("/tickets/my-tickets", response_model=List[TicketResponse])
def get_my_tickets(
    current_user: UserResponse = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get current user's tickets"""
    tickets = get_user_tickets(db, current_user.id)
    # Add event details to each ticket
    ticket_responses = []
    for ticket in tickets:
        event = get_event(db, ticket.event_id)
        ticket_response = TicketResponse(
            id=ticket.id,
            payment_id=ticket.payment_id,
            user_id=ticket.user_id,
            event_id=ticket.event_id,
            ticket_code=ticket.ticket_code,
            status=ticket.status,
            created_at=ticket.created_at,
            used_at=ticket.used_at,
            event=EventResponse.from_orm(event)
        )
        ticket_responses.append(ticket_response)
    
    return ticket_responses


@app.get("/tickets/{ticket_id}", response_model=TicketResponse)
def get_ticket_details(
    ticket_id: int,
    current_user: UserResponse = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get ticket details"""
    ticket = get_ticket(db, ticket_id)
    if not ticket or ticket.user_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Ticket not found"
        )
    
    event = get_event(db, ticket.event_id)
    return TicketResponse(
        id=ticket.id,
        payment_id=ticket.payment_id,
        user_id=ticket.user_id,
        event_id=ticket.event_id,
        ticket_code=ticket.ticket_code,
        status=ticket.status,
        created_at=ticket.created_at,
        used_at=ticket.used_at,
        event=EventResponse.from_orm(event)
    )


@app.get("/tickets/code/{ticket_code}", response_model=TicketResponse)
def get_ticket_by_code_endpoint(
    ticket_code: str,
    current_user: UserResponse = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get ticket by ticket code"""
    ticket = get_ticket_by_code(db, ticket_code)
    if not ticket or ticket.user_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Ticket not found"
        )
    
    event = get_event(db, ticket.event_id)
    return TicketResponse(
        id=ticket.id,
        payment_id=ticket.payment_id,
        user_id=ticket.user_id,
        event_id=ticket.event_id,
        ticket_code=ticket.ticket_code,
        status=ticket.status,
        created_at=ticket.created_at,
        used_at=ticket.used_at,
        event=EventResponse.from_orm(event)
    )


@app.get("/events/{event_id}/tickets-available")
def get_tickets_available(
    event_id: int,
    db: Session = Depends(get_db)
):
    """Get ticket availability for an event"""
    event = get_event(db, event_id)
    if not event:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Event not found"
        )
    
    if event.is_free:
        return {
            "event_id": event_id,
            "is_free": True,
            "tickets_available": "unlimited",
            "tickets_sold": 0
        }
    
    tickets_sold = get_event_ticket_count(db, event_id)
    tickets_available = event.max_tickets - tickets_sold if event.max_tickets else "unlimited"
    
    return {
        "event_id": event_id,
        "is_free": False,
        "tickets_available": tickets_available,
        "tickets_sold": tickets_sold,
        "max_tickets": event.max_tickets
    }


@app.get("/")
def root():
    return {"message": "Punk Events API is running!"}


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=6789)
