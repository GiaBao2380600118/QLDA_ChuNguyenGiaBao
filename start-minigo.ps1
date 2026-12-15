$root = Split-Path -Parent $MyInvocation.MyCommand.Path

Write-Host "Dang khoi dong MiniGo Backend (port 5055)..." -ForegroundColor Green
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$root'; dotnet run --project backend/MiniGo.Api.csproj --urls http://localhost:5055"

Write-Host "Dang khoi dong MiniGo AI Service (port 8000)..." -ForegroundColor Cyan
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$root'; .\ai-service\.venv\Scripts\uvicorn.exe main:app --app-dir ai-service --host 127.0.0.1 --port 8000"

Write-Host "Dang khoi dong MiniGo Frontend (port 5173)..." -ForegroundColor Yellow
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$root'; npm.cmd --prefix frontend run dev"

Start-Sleep -Seconds 4
Start-Process "http://localhost:5173"
