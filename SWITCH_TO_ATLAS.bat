@echo off
echo ========================================
echo   SWITCH TO MONGODB ATLAS
echo ========================================
echo.

echo [INFO] This script will help you switch to MongoDB Atlas
echo [INFO] Make sure you have:
echo        1. Activated Network Access in Atlas
echo        2. Created a database user
echo        3. Got your connection string
echo.

echo [1/4] Checking current setup...
if exist backend\.env (
    echo ✅ .env file exists
) else (
    echo ❌ .env file not found
    echo Creating .env file...
    copy backend\env.example backend\.env
    echo ✅ .env file created
)

echo.
echo [2/4] Please update backend\.env with your Atlas connection string
echo.
echo Current .env file:
type backend\.env
echo.
echo [REQUIRED] Replace MONGODB_URI with your Atlas connection string
echo Format: mongodb+srv://username:password@cluster.xxxxx.mongodb.net/inventory_system
echo.
pause

echo.
echo [3/4] Testing Atlas connection...
cd backend
node -e "require('dotenv').config(); const mongoose = require('mongoose'); mongoose.connect(process.env.MONGODB_URI).then(() => {console.log('✅ Atlas connection successful!'); process.exit(0);}).catch(err => {console.log('❌ Atlas connection failed:', err.message); process.exit(1);});"

if %errorlevel% equ 0 (
    echo ✅ Atlas connection working!
    goto :setup_atlas
) else (
    echo ❌ Atlas connection failed
    echo Please check:
    echo    1. Network Access is ACTIVE in Atlas
    echo    2. Database user exists
    echo    3. Connection string is correct
    echo.
    echo Falling back to local MongoDB...
    goto :setup_local
)

:setup_atlas
echo.
echo [4/4] Setting up Atlas database...
call npm run seed:clean
call npm run seed:flow
echo.
echo 🚀 Starting servers with Atlas...
start "Backend Server (Atlas)" cmd /k "npm run dev"
cd ../frontend
start "Frontend Server" cmd /k "npm run dev"
echo.
echo ✅ System running with MongoDB Atlas!
echo 🌐 Frontend: http://localhost:5173
echo 🌐 Backend:  http://localhost:5000
echo 🔑 Login: admin@example.com / AdminPass123
goto :end

:setup_local
echo.
echo [4/4] Using local MongoDB instead...
call npm run seed:clean
call npm run seed:flow
echo.
echo 🚀 Starting servers with local MongoDB...
start "Backend Server (Local)" cmd /k "npm run dev"
cd ../frontend
start "Frontend Server" cmd /k "npm run dev"
echo.
echo ✅ System running with local MongoDB!
echo 🌐 Frontend: http://localhost:5173
echo 🌐 Backend:  http://localhost:5000
echo 🔑 Login: admin@example.com / AdminPass123

:end
echo.
echo Press any key to close...
pause >nul
