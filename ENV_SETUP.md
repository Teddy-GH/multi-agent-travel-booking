# Environment Variables Configuration

This document explains how to configure environment variables for the Inspire AI Travel Booking application.

## Overview

The application uses environment variables to manage configuration for both backend and frontend. This allows easy deployment across different environments (development, staging, production) without code changes.

## Backend Configuration

### Environment File: `backend/.env`

The backend uses Python's `python-dotenv` to load environment variables. Configuration is managed through `src/config.py` using Pydantic Settings.

#### Available Variables

| Variable | Default | Description |
|----------|---------|-------------|
| `APP_ENV` | `development` | Application environment (development, staging, production) |
| `APP_HOST` | `0.0.0.0` | Host address to bind the API server |
| `APP_PORT` | `8000` | Port number for the API server |
| `DATA_DIR` | `./data` | Directory containing JSON data files |
| `LOG_LEVEL` | `INFO` | Logging level (DEBUG, INFO, WARNING, ERROR) |
| `FRONTEND_URLS` | `http://localhost:5173,http://localhost:3000` | Comma-separated list of frontend URLs for CORS |
| `API_BASE_URL` | `http://localhost:8000` | Base URL for API (used in responses/docs) |

#### Setup Instructions

1. Copy the example file to create `.env`:
   ```bash
   cd backend
   cp .env.example .env
   ```

2. Edit `backend/.env` and customize values as needed:
   ```bash
   APP_ENV=development
   APP_HOST=0.0.0.0
   APP_PORT=8000
   DATA_DIR=./data
   LOG_LEVEL=INFO
   FRONTEND_URLS=http://localhost:5173,http://localhost:3000
   API_BASE_URL=http://localhost:8000
   ```

3. Start the backend server - it will automatically load `.env`:
   ```bash
   uv run uvicorn src.main:app --host 0.0.0.0 --port 8000 --reload
   ```

### Dynamic CORS Configuration

The backend automatically parses the `FRONTEND_URLS` environment variable and applies it to CORS middleware. This allows you to:

- **Development**: Allow multiple local ports
  ```
  FRONTEND_URLS=http://localhost:5173,http://localhost:3000
  ```

- **Production**: Restrict to specific domain(s)
  ```
  FRONTEND_URLS=https://travel.example.com
  ```

- **Multiple domains**: Support multiple frontends
  ```
  FRONTEND_URLS=https://travel.example.com,https://admin.example.com,https://mobile.example.com
  ```

## Frontend Configuration

### Environment File: `frontend/.env`

The frontend uses Vite's environment variable system. Variables must be prefixed with `VITE_` to be exposed to the client.

#### Available Variables

| Variable | Default | Description |
|----------|---------|-------------|
| `VITE_API_URL` | `http://localhost:8000` | Backend API base URL |

#### Setup Instructions

1. Copy the example file to create `.env`:
   ```bash
   cd frontend
   cp .env.example .env
   ```

2. Edit `frontend/.env` and set the API URL:
   ```bash
   VITE_API_URL=http://localhost:8000
   ```

3. Start the frontend development server - it will automatically load `.env`:
   ```bash
   npm run dev
   ```

### Environment-Specific Configuration

Create different `.env` files for different environments:

```bash
# Development
frontend/.env                    # Default development config

# Production (optional naming)
frontend/.env.production         # Loaded automatically in production builds
```

**Development:**
```bash
VITE_API_URL=http://localhost:8000
```

**Production:**
```bash
VITE_API_URL=https://api.travel.example.com
```

The frontend will fall back to `http://localhost:8000` if `VITE_API_URL` is not defined.

## Deployment Examples

### Local Development

**Backend (.env):**
```bash
APP_ENV=development
APP_HOST=localhost
APP_PORT=8000
FRONTEND_URLS=http://localhost:5173,http://localhost:3000
API_BASE_URL=http://localhost:8000
```

**Frontend (.env):**
```bash
VITE_API_URL=http://localhost:8000
```

### Docker Deployment

**Backend (.env):**
```bash
APP_ENV=production
APP_HOST=0.0.0.0
APP_PORT=8000
FRONTEND_URLS=https://travel.example.com
API_BASE_URL=https://api.travel.example.com
```

**Frontend (.env):**
```bash
VITE_API_URL=https://api.travel.example.com
```

### Kubernetes/Azure Deployment

Set environment variables directly in deployment manifests:

```yaml
# Deployment environment variables
env:
  - name: APP_ENV
    value: "production"
  - name: APP_PORT
    value: "8000"
  - name: FRONTEND_URLS
    value: "https://travel.example.com"
  - name: API_BASE_URL
    value: "https://api.travel.example.com"
```

## Security Best Practices

1. **Never commit `.env` files**: Only commit `.env.example` files
   - `.env` files are in `.gitignore` and should NOT be tracked
   - Use `.env.example` as a template for developers

2. **Protect sensitive data**: Use secure secret management for production
   - Azure Key Vault for production deployments
   - Environment variables from CI/CD pipelines
   - Never hardcode secrets in `.env` files

3. **Use HTTPS in production**:
   ```bash
   FRONTEND_URLS=https://travel.example.com
   API_BASE_URL=https://api.travel.example.com
   ```

4. **Limit CORS origins**: Only allow trusted frontend URLs
   ```bash
   # ❌ Bad (too permissive)
   FRONTEND_URLS=*

   # ✅ Good (specific domains)
   FRONTEND_URLS=https://travel.example.com,https://admin.example.com
   ```

## Troubleshooting

### Frontend can't reach backend API

**Problem**: `Failed to fetch from http://localhost:8000/api/...`

**Solution**: Check `VITE_API_URL` in `frontend/.env`:
```bash
# Make sure it matches your backend server
VITE_API_URL=http://localhost:8000
```

### CORS errors in browser console

**Problem**: `Access to XMLHttpRequest has been blocked by CORS policy`

**Solution**: Verify `FRONTEND_URLS` in `backend/.env` includes your frontend URL:
```bash
# If frontend runs on http://localhost:3000
FRONTEND_URLS=http://localhost:5173,http://localhost:3000

# If frontend is on different port
FRONTEND_URLS=http://localhost:YOUR_PORT
```

### Environment variables not loading

**Problem**: Application uses default values, not `.env` file values

**Backend**: Ensure `.env` file exists in the `backend/` directory (same level as `src/`)

**Frontend**: After modifying `.env`, restart the dev server:
```bash
# Kill the dev server (Ctrl+C) and restart
npm run dev
```

## Reference

- **Backend Config**: `backend/src/config.py`
- **Backend Main**: `backend/src/main.py` (CORS middleware setup)
- **Frontend Client**: `frontend/src/api/client.js` (API URL initialization)
- **Vite Env**: https://vitejs.dev/guide/env-and-mode.html
