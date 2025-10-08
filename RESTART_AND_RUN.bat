@echo off
echo ========================================
echo   MONGODB RESTART & PROJECT LAUNCHER
echo ========================================
echo.

echo [INFO] MongoDB was installed but may need a system restart.
echo [INFO] If MongoDB commands don't work, please:
echo.
echo 1. Restart your computer
echo 2. Run this script again
echo.
echo OR use the cloud database option in SETUP_CLOUD_DATABASE.md
echo.

echo [1/4] Checking MongoDB...
mongod --version >nul 2>&1
if %errorlevel% equ 0 (
    echo ✅ MongoDB is available!
    goto :start_mongodb
) else (
    echo ❌ MongoDB not found in PATH
    echo.
    echo 🔧 SOLUTIONS:
    echo    1. Restart your computer (recommended)
    echo    2. Use MongoDB Atlas cloud database
    echo    3. Manually add MongoDB to PATH
    echo.
    echo 📖 See SETUP_CLOUD_DATABASE.md for cloud setup
    pause
    exit /b 1
)

:start_mongodb
echo.
echo [2/4] Starting MongoDB service...
net start MongoDB >nul 2>&1
if %errorlevel% neq 0 (
    echo ⚠️  MongoDB service might already be running
    echo ⚠️  Or needs administrator privileges
)

echo.
echo [3/4] Testing connection...
echo db.runCommand({ping: 1}) | mongo inventory_system >nul 2>&1
if %errorlevel% equ 0 (
    echo ✅ MongoDB connection successful!
) else (
    echo ⚠️  MongoDB connection test failed
    echo    But continuing with project startup...
)

echo.
echo [4/4] Starting the inventory system...
cd backend
call npm run seed:clean
call npm run seed:flow

echo.
echo 🚀 Starting servers...
echo.
echo 🌐 Frontend: http://localhost:5173
echo 🌐 Backend:  http://localhost:5000
echo.
echo 🔑 Login: admin@example.com / AdminPass123
echo.

start "Backend Server" cmd /k "npm run dev"
cd ../frontend
start "Frontend Server" cmd /k "npm run dev"

echo ✅ System started! Check the new terminal windows.
pause
