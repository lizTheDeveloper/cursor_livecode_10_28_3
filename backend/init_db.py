#!/usr/bin/env python3
"""
Database initialization script for Punk Events
Creates tables and populates with initial metro area data
"""

import os
import sys
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from models import Base, MetroArea
from config import settings

def init_database():
    """Initialize database with tables and sample data"""
    
    # Create engine
    engine = create_engine(settings.database_url)
    
    # Create all tables
    print("Creating database tables...")
    Base.metadata.create_all(bind=engine)
    
    # Create session
    SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
    db = SessionLocal()
    
    try:
        # Check if metro areas already exist
        existing_areas = db.query(MetroArea).count()
        if existing_areas > 0:
            print(f"Metro areas already exist ({existing_areas} found). Skipping population.")
            return
        
        # Sample metro areas
        metro_areas = [
            {"name": "New York City", "state": "NY", "country": "US"},
            {"name": "Los Angeles", "state": "CA", "country": "US"},
            {"name": "Chicago", "state": "IL", "country": "US"},
            {"name": "Houston", "state": "TX", "country": "US"},
            {"name": "Phoenix", "state": "AZ", "country": "US"},
            {"name": "Philadelphia", "state": "PA", "country": "US"},
            {"name": "San Antonio", "state": "TX", "country": "US"},
            {"name": "San Diego", "state": "CA", "country": "US"},
            {"name": "Dallas", "state": "TX", "country": "US"},
            {"name": "San Jose", "state": "CA", "country": "US"},
            {"name": "Austin", "state": "TX", "country": "US"},
            {"name": "Jacksonville", "state": "FL", "country": "US"},
            {"name": "Fort Worth", "state": "TX", "country": "US"},
            {"name": "Columbus", "state": "OH", "country": "US"},
            {"name": "Charlotte", "state": "NC", "country": "US"},
            {"name": "San Francisco", "state": "CA", "country": "US"},
            {"name": "Indianapolis", "state": "IN", "country": "US"},
            {"name": "Seattle", "state": "WA", "country": "US"},
            {"name": "Denver", "state": "CO", "country": "US"},
            {"name": "Washington", "state": "DC", "country": "US"},
        ]
        
        print("Populating metro areas...")
        for area_data in metro_areas:
            metro_area = MetroArea(**area_data)
            db.add(metro_area)
        
        db.commit()
        print(f"Successfully added {len(metro_areas)} metro areas to the database.")
        
    except Exception as e:
        print(f"Error initializing database: {e}")
        db.rollback()
        sys.exit(1)
    finally:
        db.close()

if __name__ == "__main__":
    init_database()
