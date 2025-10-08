# Complete Inventory Management System

A full-stack inventory management system built with React, Node.js, Express, and MongoDB.

## Features

- **Product Management**: Create, update, delete products with SKU tracking
- **Warehouse Management**: Manage multiple warehouses with capacity tracking
- **Purchase Orders**: Track purchases from suppliers with payment confirmation
- **Sales Orders**: Handle sales orders with dispatch, delivery, and return flows
- **Stock Tracking**: Real-time stock levels across warehouses
- **Audit Logging**: Complete audit trail for all operations
- **Reports & Analytics**: Dashboard with key metrics and visualizations
- **Timeline Views**: Product lifecycle tracking with detailed timelines

## Tech Stack

- **Frontend**: React 18, Vite, Tailwind CSS, Framer Motion
- **Backend**: Node.js, Express.js, MongoDB, Mongoose
- **Authentication**: JWT-based authentication
- **Timezone**: All timestamps in Asia/Karachi (UTC+5)

## Prerequisites

1. **Node.js** (v16 or higher)
2. **MongoDB** (v4.4 or higher)
3. **npm** or **yarn**

## Installation

### 1. Install MongoDB

#### Windows:
```bash
# Download MongoDB Community Server from:
# https://www.mongodb.com/try/download/community

# Or install via Chocolatey:
choco install mongodb

# Start MongoDB service:
net start MongoDB
```

#### macOS:
```bash
# Install via Homebrew:
brew tap mongodb/brew
brew install mongodb-community

# Start MongoDB:
brew services start mongodb/brew/mongodb-community
```

#### Linux (Ubuntu/Debian):
```bash
# Import MongoDB public key:
wget -qO - https://www.mongodb.org/static/pgp/server-6.0.asc | sudo apt-key add -

# Add MongoDB repository:
echo "deb [ arch=amd64,arm64 ] https://repo.mongodb.org/apt/ubuntu focal/mongodb-org/6.0 multiverse" | sudo tee /etc/apt/sources.list.d/mongodb-org-6.0.list

# Install MongoDB:
sudo apt-get update
sudo apt-get install -y mongodb-org

# Start MongoDB:
sudo systemctl start mongod
sudo systemctl enable mongod
```

### 2. Clone and Setup

```bash
# Clone the repository (if not already done)
git clone <repository-url>
cd inventory-system

# Install all dependencies
npm run install:all
```

### 3. Environment Setup

```bash
# Backend environment
cd backend
cp env.example .env
# Edit .env file with your MongoDB connection string
```

### 4. Database Setup

```bash
# Clean existing data (optional)
npm run seed:clean

# Run the seed flow to create demo data
npm run seed:flow
```

### 5. Start the Application

```bash
# Start both frontend and backend
npm run dev

# Or start individually:
npm run dev:backend  # Backend on http://localhost:5000
npm run dev:frontend # Frontend on http://localhost:5173
```

## Default Login

- **Email**: admin@example.com
- **Password**: AdminPass123

## API Endpoints

### Authentication
- `POST /api/auth/login` - User login
- `GET /api/auth/profile` - Get user profile

### Products
- `GET /api/products` - Get all products
- `POST /api/products` - Create product
- `GET /api/products/:id` - Get product by ID
- `PUT /api/products/:id` - Update product
- `DELETE /api/products/:id` - Delete product

### Warehouses
- `GET /api/warehouses` - Get all warehouses
- `POST /api/warehouses` - Create warehouse
- `PUT /api/warehouses/:id` - Update warehouse
- `DELETE /api/warehouses/:id` - Delete warehouse
- `POST /api/warehouses/:id/transfer` - Transfer stock

### Purchases
- `GET /api/purchases` - Get all purchases
- `POST /api/purchases` - Create purchase
- `POST /api/purchases/:id/confirm-payment` - Confirm payment

### Sales
- `GET /api/sales/orders` - Get all sales orders
- `POST /api/sales/orders` - Create sales order
- `POST /api/sales/:orderId/dispatch` - Dispatch order
- `POST /api/sales/:orderId/deliver` - Mark as delivered
- `POST /api/sales/:orderId/return` - Process return

### Reports
- `GET /api/reports/dashboard` - Dashboard metrics
- `GET /api/reports/product/:productId` - Product report
- `GET /api/reports/table` - Reports table

## Seed Data

The system includes a comprehensive seed flow that creates:

### Products (3 total):
- **Product A (PROD-DELIVERED-001)**: Electronics, fully delivered flow
- **Product B (PROD-RETURNED-002)**: Accessories, returned flow  
- **Product C (PROD-PURCHASED-003)**: Spare parts, purchased only

### Warehouses (2 total):
- **Central Warehouse**: Capacity 1000
- **Overflow Warehouse**: Capacity 500 (deleted after transfer)

### Complete Flow:
1. **Purchases**: All 3 products purchased with payment confirmation
2. **Stock Allocation**: Products allocated to warehouses
3. **Sales**: Product A & B sold and dispatched
4. **Delivery**: Product A delivered successfully
5. **Return**: Product B returned with stock restoration
6. **Transfer**: Product C transferred from Overflow to Central
7. **Cleanup**: Overflow warehouse deleted

### Final State:
- **Total Products**: 3
- **Total Stock**: 170 units (40 + 30 + 100)
- **Total Warehouses**: 1
- **Dispatched Units**: 15
- **Returns**: 5 units
- **Deliveries**: 10 units

## Project Structure

```
inventory-system/
├── backend/
│   ├── controllers/     # API controllers
│   ├── models/         # Mongoose models
│   ├── routes/         # Express routes
│   ├── middleware/     # Auth and audit middleware
│   └── scripts/seed/   # Database seed scripts
├── frontend/
│   ├── src/
│   │   ├── components/ # React components
│   │   ├── pages/      # Page components
│   │   ├── contexts/   # React contexts
│   │   └── services/   # API services
└── README.md
```

## Testing

### Manual Testing
1. Start the application
2. Login with admin credentials
3. Navigate through all pages
4. Create/update/delete products
5. View dashboard metrics
6. Check product timelines

### API Testing
Use the provided Postman collection or curl commands:

```bash
# Login
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@example.com","password":"AdminPass123"}'

# Get products
curl -X GET http://localhost:5000/api/products \
  -H "Authorization: Bearer YOUR_TOKEN"

# Get dashboard metrics
curl -X GET http://localhost:5000/api/reports/dashboard \
  -H "Authorization: Bearer YOUR_TOKEN"
```

## Troubleshooting

### MongoDB Connection Issues
1. Ensure MongoDB is running: `mongod --version`
2. Check connection string in `.env` file
3. Verify MongoDB service is started

### Port Conflicts
- Backend: Change `PORT` in `backend/.env`
- Frontend: Change port in `frontend/vite.config.js`

### Build Issues
1. Clear node_modules: `rm -rf node_modules && npm install`
2. Clear npm cache: `npm cache clean --force`
3. Check Node.js version: `node --version`

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

This project is licensed under the MIT License.