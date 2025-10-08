# 🔧 MongoDB Atlas Network Access Setup

## Problem: Network Access Not Active

When you see "Network access is not active" in Atlas, it means your IP address is not allowed to connect to the database.

## Solution: Configure Network Access

### Step 1: Add Your IP Address
1. Go to your MongoDB Atlas dashboard
2. Click **"Network Access"** in the left sidebar
3. Click **"Add IP Address"**
4. Choose one of these options:

#### Option A: Add Current IP (Recommended)
- Click **"Add Current IP Address"** button
- This automatically adds your computer's current IP

#### Option B: Allow All IPs (For Development)
- Click **"Allow Access from Anywhere"** 
- IP Address: `0.0.0.0/0`
- **Warning**: Only use this for development, not production!

#### Option C: Manual IP Entry
- Find your IP: Go to https://whatismyipaddress.com/
- Add your IP manually (e.g., `123.456.789.0/32`)

### Step 2: Wait for Activation
- Network access changes take 1-2 minutes to activate
- You'll see a green checkmark when it's ready

### Step 3: Test Connection
- Go to "Database" → "Connect"
- Choose "Connect your application"
- Copy the connection string

## Common Issues & Solutions

### Issue 1: "Network access is not active"
**Solution**: Add your IP address as shown above

### Issue 2: "Authentication failed"
**Solution**: 
1. Create a database user
2. Go to "Database Access" → "Add New Database User"
3. Set username and password
4. Choose "Read and write to any database"

### Issue 3: "Connection timeout"
**Solution**:
1. Check your internet connection
2. Make sure your firewall allows MongoDB connections
3. Try adding `0.0.0.0/0` for testing (remove later)

## Quick Fix for Development

1. **Network Access**: Add `0.0.0.0/0` (allow all IPs)
2. **Database User**: Create user with username/password
3. **Connection String**: Use the provided connection string

## Test Connection String Format
```
mongodb+srv://username:password@cluster0.xxxxx.mongodb.net/inventory_system?retryWrites=true&w=majority
```

Replace:
- `username`: Your database username
- `password`: Your database password
- `cluster0.xxxxx`: Your cluster details
