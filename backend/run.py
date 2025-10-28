#!/usr/bin/env python3
"""
Run script for Punk Events backend
"""

import uvicorn
from config import settings

if __name__ == "__main__":
    uvicorn.run(
        "main:app",
        host="0.0.0.0",
        port=6789,
        reload=True,
        log_level="info"
    )
