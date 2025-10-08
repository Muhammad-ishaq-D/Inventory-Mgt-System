# 🚀 QUICK SETUP WITH CLOUD DATABASE (NO LOCAL MONGODB NEEDED)

## Option 1: Use MongoDB Atlas (Free Cloud Database)

### Step 1: Create Free MongoDB Atlas Account
1. Go to: https://www.mongodb.com/atlas
2. Click "Try Free"
3. Sign up with your email
4. Create a free cluster (M0 - Free tier)

### Step 2: Get Connection String
1. In Atlas dashboard, click "Connect"
2. Choose "Connect your application"
3. Copy the connection string
4. Replace `<password>` with your database password

### Step 3: Update Environment File
Edit `backend/.env` file:
```env
NODE_ENV=development
PORT=5000
MONGODB_URI=mongodb+srv://username:password@cluster0.xxxxx.mongodb.net/inventory_system?retryWrites=true&w=majority
JWT_SECRET=your-super-secret-jwt-key-change-in-production
```

### Step 4: Run the Project
```bash
# Clean and seed database
npm run seed:clean
npm run seed:flow

# Start backend
npm run dev

# Start frontend (new terminal)
cd ../frontend
npm run dev
```

## Option 2: Use Docker (If you have Docker installed)

### Step 1: Run MongoDB in Docker
```bash
docker run -d -p 27017:27017 --name mongodb mongo:latest
```

### Step 2: Run the Project
```bash
npm run seed:clean
npm run seed:flow
npm run dev
```

## Option 3: Install MongoDB Manually

### Step 1: Download MongoDB
1. Go to: https://www.mongodb.com/try/download/community
2. Download for Windows
3. Install with default settings

### Step 2: Start MongoDB Service
1. Open Command Prompt as Administrator
2. Run: `net start MongoDB`
3. Or start manually: `mongod --dbpath C:\data\db`

### Step 3: Run the Project
```bash
npm run seed:clean
npm run seed:flow
npm run dev
```

## 🎯 RECOMMENDED: MongoDB Atlas (Cloud)

This is the easiest option and works immediately without local installation!
