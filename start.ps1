# Assignment Tracker - PowerShell Startup Script

Write-Host "Assignment Tracker - Starting..." -ForegroundColor Green

# Check Node.js version
$nodeVersion = node --version 2>$null
if ($LASTEXITCODE -ne 0) {
    Write-Host "Error: Node.js is not installed. Please install Node.js v18 or higher from https://nodejs.org/" -ForegroundColor Red
    exit 1
}

Write-Host "Node.js version: $nodeVersion" -ForegroundColor Cyan

# Check if .env exists
if (-not (Test-Path ".env")) {
    Write-Host "Warning: .env file not found. Please create it with your Supabase credentials." -ForegroundColor Yellow
    Write-Host "See .env.example for required fields." -ForegroundColor Yellow
}

# Install dependencies if node_modules doesn't exist
if (-not (Test-Path "node_modules")) {
    Write-Host "Installing dependencies..." -ForegroundColor Yellow
    npm install
    if ($LASTEXITCODE -ne 0) {
        Write-Host "Error: Failed to install dependencies. Please run 'npm install' manually." -ForegroundColor Red
        exit 1
    }
    Write-Host "Dependencies installed successfully!" -ForegroundColor Green
}

# Start development server
Write-Host "Starting development server on http://localhost:5173" -ForegroundColor Cyan
Write-Host "Press Ctrl+C to stop the server" -ForegroundColor DarkGray

# Open browser after a short delay
Start-Sleep -Seconds 3
Start-Process "http://localhost:5173"

# Start Vite dev server
npm run dev
