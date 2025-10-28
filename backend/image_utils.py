import os
import uuid
import secrets
import hashlib
import io
import magic
from PIL import Image
from fastapi import UploadFile, HTTPException, status
from typing import Tuple
import aiofiles

# Image upload configuration
ALLOWED_EXTENSIONS = {".jpg", ".jpeg", ".png", ".webp"}
MAX_FILE_SIZE = 5 * 1024 * 1024  # 5MB
MAX_DIMENSIONS = (2048, 2048)  # Max width and height
UPLOAD_DIR = "uploads/images"
THUMBNAIL_DIR = "uploads/thumbnails"

# Ensure upload directories exist with secure permissions
os.makedirs(UPLOAD_DIR, mode=0o750, exist_ok=True)
os.makedirs(THUMBNAIL_DIR, mode=0o750, exist_ok=True)

def generate_secure_filename(original_filename: str) -> str:
    """Generate cryptographically secure filename"""
    file_extension = os.path.splitext(original_filename.lower())[1]
    random_bytes = secrets.token_bytes(16)
    hash_name = hashlib.sha256(random_bytes).hexdigest()[:16]
    return f"{hash_name}{file_extension}"


async def validate_image_file(file: UploadFile) -> None:
    """Validate uploaded image file with comprehensive security checks"""
    # Check file extension
    file_extension = os.path.splitext(file.filename.lower())[1]
    if file_extension not in ALLOWED_EXTENSIONS:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Invalid file type. Allowed types: {', '.join(ALLOWED_EXTENSIONS)}"
        )
    
    # Check file size
    if file.size and file.size > MAX_FILE_SIZE:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"File too large. Maximum size: {MAX_FILE_SIZE // (1024*1024)}MB"
        )
    
    # Read file content for validation
    file_content = await file.read()
    file.seek(0)  # Reset file pointer
    
    # Check MIME type using python-magic
    try:
        mime_type = magic.from_buffer(file_content, mime=True)
        if mime_type not in ['image/jpeg', 'image/png', 'image/webp']:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Invalid file content. File must be a valid image."
            )
    except Exception:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Unable to verify file type"
        )
    
    # Validate image with PIL
    try:
        with Image.open(io.BytesIO(file_content)) as img:
            img.verify()
    except Exception:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid image file. File may be corrupted."
        )


async def save_image_file(file: UploadFile) -> Tuple[str, str]:
    """
    Save uploaded image file and create thumbnail
    Returns tuple of (original_filename, thumbnail_filename)
    """
    # Generate secure unique filename
    unique_filename = generate_secure_filename(file.filename)
    
    # Save original image
    original_path = os.path.join(UPLOAD_DIR, unique_filename)
    async with aiofiles.open(original_path, 'wb') as f:
        content = await file.read()
        await f.write(content)
    
    # Create thumbnail
    thumbnail_filename = f"thumb_{unique_filename}"
    thumbnail_path = os.path.join(THUMBNAIL_DIR, thumbnail_filename)
    
    # Process image with PIL
    with Image.open(original_path) as img:
        # Convert to RGB if necessary (for PNG with transparency)
        if img.mode in ("RGBA", "P"):
            img = img.convert("RGB")
        
        # Resize if too large
        if img.size[0] > MAX_DIMENSIONS[0] or img.size[1] > MAX_DIMENSIONS[1]:
            img.thumbnail(MAX_DIMENSIONS, Image.Resampling.LANCZOS)
            # Save resized original
            img.save(original_path, "JPEG", quality=85, optimize=True)
        
        # Create thumbnail (300x300 max)
        img.thumbnail((300, 300), Image.Resampling.LANCZOS)
        img.save(thumbnail_path, "JPEG", quality=80, optimize=True)
    
    return unique_filename, thumbnail_filename


def get_image_url(filename: str, thumbnail: bool = False) -> str:
    """Generate URL for image file"""
    directory = THUMBNAIL_DIR if thumbnail else UPLOAD_DIR
    return f"/static/images/{'thumbnails' if thumbnail else 'originals'}/{filename}"


def delete_image_file(filename: str) -> None:
    """Delete image file and its thumbnail"""
    original_path = os.path.join(UPLOAD_DIR, filename)
    thumbnail_path = os.path.join(THUMBNAIL_DIR, f"thumb_{filename}")
    
    # Delete files if they exist
    if os.path.exists(original_path):
        os.remove(original_path)
    if os.path.exists(thumbnail_path):
        os.remove(thumbnail_path)
