"""
Security utilities - API key verification middleware.
"""

import os
from fastapi import Request, HTTPException
from starlette.middleware.base import BaseHTTPMiddleware


class APIKeyMiddleware(BaseHTTPMiddleware):
    """Verify API key for inter-service communication."""

    async def dispatch(self, request: Request, call_next):
        """Check X-API-Key header for protected endpoints."""
        # Skip auth for health check and docs
        if request.url.path in ("/health", "/docs", "/openapi.json", "/redoc"):
            return await call_next(request)

        api_key = request.headers.get("X-API-Key")
        expected_key = os.getenv("AI_SERVICE_API_KEY", "")

        if expected_key and api_key != expected_key:
            raise HTTPException(status_code=403, detail="Invalid API key")

        return await call_next(request)
