@echo off
echo ========================================
echo   INVENTORY MANAGEMENT SYSTEM
echo   Quick Start Script
echo ========================================
echo.

echo [1/5] Checking MongoDB...
mongod --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ MongoDB not found! Please install MongoDB first.
    echo Download from: https://www.mongodb.com/try/download/community
    pause
    exit /b 1
)
echo ✅ MongoDB found!

echo.
echo [2/5] Starting MongoDB service...
net start MongoDB >nul 2>&1
if %errorlevel% neq 0 (
    echo ⚠️  MongoDB service might already be running
)

echo.
echo [3/5] Cleaning database...
cd backend
call npm run seed:clean

echo.
echo [4/5] Seeding database with demo data...
call npm run seed:flow

echo.
echo [5/5] Starting servers...
echo.
echo 🚀 Starting backend server on http://localhost:5000...
start "Backend Server" cmd /k "npm run dev"

echo 🚀 Starting frontend server on http://localhost:5173...
cd ../frontend
start "Frontend Server" cmd /k "npm run dev"

echo.
echo ========================================
echo   ✅ SYSTEM STARTED SUCCESSFULLY!
echo ========================================
echo.
echo 🌐 Access Points:
echo    Frontend: http://localhost:5173
echo    Backend:  http://localhost:5000
echo.
echo 🔑 Login Credentials:
echo    Email:    admin@example.com
echo    Password: AdminPass123
echo.
echo 📊 Demo Data:
echo    - 3 Products (A, B, C)
echo    - 1 Warehouse (Central)
echo    - 170 Total Stock Units
echo    - Complete business flows
echo.
echo Press any key to close this window...
pause >nul
