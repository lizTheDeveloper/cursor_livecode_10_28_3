from pydantic import BaseModel, EmailStr, Field, validator
from datetime import datetime, date
from typing import Optional, List
from decimal import Decimal
import re
import html


class UserBase(BaseModel):
    email: EmailStr
    username: str


class UserCreate(UserBase):
    password: str = Field(..., min_length=8)
    
    @validator('password')
    def validate_password(cls, v):
        if len(v) < 8:
            raise ValueError('Password must be at least 8 characters')
        if not re.search(r'[A-Z]', v):
            raise ValueError('Password must contain uppercase letter')
        if not re.search(r'[a-z]', v):
            raise ValueError('Password must contain lowercase letter')
        if not re.search(r'\d', v):
            raise ValueError('Password must contain number')
        return v


class UserResponse(UserBase):
    id: int
    is_active: bool
    created_at: datetime
    
    class Config:
        from_attributes = True


class UserLogin(BaseModel):
    email: EmailStr
    password: str


class Token(BaseModel):
    access_token: str
    token_type: str


class MetroAreaBase(BaseModel):
    name: str
    state: str
    country: str = "US"


class MetroAreaCreate(MetroAreaBase):
    pass


class MetroAreaResponse(MetroAreaBase):
    id: int
    created_at: datetime
    
    class Config:
        from_attributes = True


class EventBase(BaseModel):
    title: str = Field(..., max_length=200)
    description: Optional[str] = Field(None, max_length=2000)
    event_date: datetime
    venue: str = Field(..., max_length=100)
    address: str = Field(..., max_length=200)
    city: str = Field(..., max_length=50)
    state: str = Field(..., max_length=50)
    zip_code: Optional[str] = Field(None, max_length=10)
    is_free: bool = True
    is_public: bool = True  # Add public/private event control
    ticket_price: Decimal = Decimal('0.00')
    max_tickets: Optional[int] = None
    poster_image_url: Optional[str] = None
    
    @validator('title', 'description', 'venue', 'address', 'city', 'state')
    def sanitize_html(cls, v):
        if v:
            return html.escape(v)
        return v


class EventCreate(EventBase):
    metro_area_id: int


class EventUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    event_date: Optional[datetime] = None
    venue: Optional[str] = None
    address: Optional[str] = None
    city: Optional[str] = None
    state: Optional[str] = None
    zip_code: Optional[str] = None
    is_free: Optional[bool] = None
    is_public: Optional[bool] = None  # Add public/private event control
    ticket_price: Optional[Decimal] = None
    max_tickets: Optional[int] = None
    poster_image_url: Optional[str] = None


class EventResponse(EventBase):
    id: int
    organizer_id: int
    metro_area_id: int
    created_at: datetime
    updated_at: datetime
    organizer: UserResponse
    metro_area: MetroAreaResponse
    poster_thumbnail_url: Optional[str] = None
    
    class Config:
        from_attributes = True


class EventFilters(BaseModel):
    """Query parameters for advanced event filtering"""
    metro_area_id: Optional[int] = None
    search_query: Optional[str] = None
    start_date: Optional[date] = None
    end_date: Optional[date] = None
    is_free: Optional[bool] = None
    min_price: Optional[Decimal] = None
    max_price: Optional[Decimal] = None
    sort_by: Optional[str] = "event_date"  # event_date, title, created_at, ticket_price
    sort_order: Optional[str] = "asc"  # asc, desc
    skip: int = 0
    limit: int = 100


class EventSearchResponse(BaseModel):
    """Response for event search with pagination info"""
    events: List[EventResponse]
    total_count: int
    page: int
    per_page: int
    total_pages: int


class RSVPBase(BaseModel):
    event_id: int
    status: str = "going"  # going, maybe, not_going


class RSVPCreate(RSVPBase):
    pass


class RSVPUpdate(BaseModel):
    status: str


class RSVPResponse(RSVPBase):
    id: int
    user_id: int
    created_at: datetime
    updated_at: datetime
    user: UserResponse
    
    class Config:
        from_attributes = True


class EventWithRSVP(EventResponse):
    rsvp_count: int = 0
    user_rsvp: Optional[RSVPResponse] = None


class SocialShareBase(BaseModel):
    event_id: int
    platform: str


class SocialShareCreate(SocialShareBase):
    pass


class SocialShareResponse(SocialShareBase):
    id: int
    user_id: Optional[int] = None
    ip_address: Optional[str] = None
    created_at: datetime
    
    class Config:
        from_attributes = True


class SocialShareAnalytics(BaseModel):
    event_id: int
    total_shares: int
    platform_breakdown: dict
    recent_shares: List[SocialShareResponse]


class PaymentBase(BaseModel):
    event_id: int
    amount: Decimal
    currency: str = "usd"
    payment_method: str


class PaymentCreate(PaymentBase):
    pass


class PaymentResponse(PaymentBase):
    id: int
    user_id: int
    stripe_payment_intent_id: str
    status: str
    created_at: datetime
    updated_at: datetime
    
    class Config:
        from_attributes = True


class TicketBase(BaseModel):
    event_id: int
    quantity: int = 1


class TicketCreate(TicketBase):
    pass


class TicketResponse(BaseModel):
    id: int
    payment_id: int
    user_id: int
    event_id: int
    ticket_code: str
    status: str
    created_at: datetime
    used_at: Optional[datetime] = None
    event: EventResponse
    
    class Config:
        from_attributes = True


class PaymentIntentCreate(BaseModel):
    event_id: int
    quantity: int = 1


class PaymentIntentResponse(BaseModel):
    client_secret: str
    payment_intent_id: str
    amount: Decimal
    currency: str
    status: str


class PaymentConfirmation(BaseModel):
    payment_intent_id: str
    payment_method: str
