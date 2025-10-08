# Inventory Management System - Complete Flow & Architecture

## 🏗️ SYSTEM ARCHITECTURE OVERVIEW

```
┌─────────────────────────────────────────────────────────────────┐
│                    INVENTORY MANAGEMENT SYSTEM                  │
├─────────────────────────────────────────────────────────────────┤
│  Frontend (React + Vite)    │    Backend (Node.js + Express)   │
│  - React Router             │    - RESTful API                 │
│  - Tailwind CSS             │    - JWT Authentication          │
│  - Framer Motion            │    - Sequelize ORM               │
│  - Recharts                 │    - SQLite Database             │
└─────────────────────────────────────────────────────────────────┘
```

## 👥 ROLE DIFFERENCES

### 🔑 ADMIN ROLE
**Full System Access & Management**

**Dashboard Access:**
- ✅ View comprehensive analytics & charts
- ✅ Monitor system-wide KPIs
- ✅ Access all module dashboards
- ✅ View financial summaries

**User Management:**
- ✅ Create/Manage user accounts
- ✅ Assign roles (Admin/User)
- ✅ View user activity

**Inventory Management:**
- ✅ Full CRUD operations on all products
- ✅ Manage product variants & attributes
- ✅ Oversee stock levels across warehouses
- ✅ Access to all purchase/sales orders

**Financial Oversight:**
- ✅ View all transactions
- ✅ Generate comprehensive reports
- ✅ Monitor profit/loss analytics
- ✅ Export financial data

### 👤 USER ROLE
**Operational Access Only**

**Dashboard Access:**
- ❌ No admin dashboard access
- ✅ Can view module-specific analytics (when available)

**Inventory Operations:**
- ✅ View products & stock levels
- ✅ Create purchase orders
- ✅ Create sales orders
- ✅ Update dispatch status

**Limited Access:**
- ❌ Cannot manage users
- ❌ Cannot access system-wide analytics
- ❌ Cannot delete submitted orders
- ✅ Can only edit draft orders

## 🔄 COMPLETE WORKFLOW

### 1. PRODUCT MANAGEMENT FLOW
```
┌─────────────┐    ┌──────────────┐    ┌─────────────┐
│   Product   │───▶│   Variants   │───▶│  Inventory  │
│  Creation   │    │  (SKU, Attr) │    │ (Quantity)  │
└─────────────┘    └──────────────┘    └─────────────┘
```

**Flow:**
1. Admin creates product with base selling price
2. System generates variants with SKU & attributes
3. Each variant gets inventory record with quantity
4. Stock levels tracked per variant

### 2. PURCHASE ORDER FLOW
```
┌─────────────┐    ┌──────────────┐    ┌─────────────┐
│   Draft     │───▶│  Submitted   │───▶│  Inventory  │
│  Creation   │    │  (Invoice)   │    │  Updated    │
└─────────────┘    └──────────────┘    └─────────────┘
```

**Detailed Flow:**
1. **Draft Creation**: User creates purchase order with items
2. **Save as Draft**: Order saved with status "draft" (editable)
3. **Submit Order**: 
   - Status changes to "submitted" (locked)
   - PDF invoice generated
   - Stock quantities increased
   - Cannot be deleted after submission

### 3. SALES ORDER FLOW
```
┌─────────────┐    ┌──────────────┐    ┌─────────────┐
│   Draft     │───▶│  Submitted   │───▶│  Dispatch   │
│  Creation   │    │  (Receipt)   │    │  Created    │
└─────────────┘    └──────────────┘    └─────────────┘
```

**Detailed Flow:**
1. **Draft Creation**: User creates sales order
2. **Stock Check**: System validates stock availability
3. **Submit Order**:
   - Status changes to "submitted" (locked)
   - PDF receipt generated
   - Stock quantities decreased
   - Dispatch record created (status: pending)

### 4. DISPATCH MANAGEMENT FLOW
```
┌─────────────┐    ┌──────────────┐    ┌─────────────┐
│   Pending   │───▶│  Dispatched  │───▶│  Delivered  │
│             │    │              │    │             │
└─────────────┘    └──────────────┘    └─────────────┘
                                              │
                                              ▼
                                        ┌─────────────┐
                                        │  Returned   │
                                        │ (Stock +)   │
                                        └─────────────┘
```

**Status Flow:**
- **Pending**: Order created, waiting for dispatch
- **Dispatched**: Items shipped out
- **Delivered**: Items received by customer
- **Returned**: Items returned, stock increased

## 🔗 MODULE CONNECTIONS

### Database Relationships
```
Users (1) ──── (M) PurchaseOrders
Users (1) ──── (M) SalesOrders

Products (1) ──── (M) Variants
Variants (1) ──── (1) Inventory

PurchaseOrders (1) ──── (M) PurchaseOrderItems
SalesOrders (1) ──── (M) SalesOrderItems

SalesOrders (1) ──── (1) Dispatch
```

### Module Dependencies
```
┌─────────────────────────────────────────────────────────┐
│                    MODULE CONNECTIONS                   │
├─────────────────────────────────────────────────────────┤
│                                                         │
│  Products ──────┬───► Purchase Orders ──► Inventory     │
│      │          │           │                           │
│      ▼          │           ▼                           │
│   Variants ─────┴───► Sales Orders ──► Dispatches      │
│      │                   │                               │
│      ▼                   ▼                               │
│   Inventory ◄───────────┘                               │
│                                                         │
│  Dashboard ◄─── Analytics from all modules              │
│                                                         │
└─────────────────────────────────────────────────────────┘
```

## 📊 DATA FLOW EXAMPLES

### Example 1: Complete Purchase Cycle
```
1. Admin creates "Laptop Computer" product (PKR 250,000)
2. System creates variants:
   - "Laptop-001" (16GB RAM, 512GB SSD)
   - "Laptop-002" (32GB RAM, 1TB SSD)
3. User creates Purchase Order:
   - Supplier: "Tech Distributors"
   - Items: 10x Laptop-001, 5x Laptop-002
   - Status: "draft"
4. User submits order:
   - Status: "submitted"
   - PDF invoice generated
   - Inventory updated: +10 Laptop-001, +5 Laptop-002
```

### Example 2: Complete Sales Cycle
```
1. User creates Sales Order:
   - Customer: "ABC Company"
   - Items: 3x Laptop-001
   - Status: "draft"
2. User submits order:
   - Stock check: 3x Laptop-001 available ✓
   - Status: "submitted"
   - PDF receipt generated
   - Inventory updated: -3 Laptop-001
   - Dispatch created: status "pending"
3. Dispatch updates:
   - "pending" → "dispatched" → "delivered"
   - If returned: "delivered" → "returned" (+3 stock)
```

## 🔐 SECURITY & VALIDATION

### Authentication Flow
```
1. User Login → JWT Token Generated
2. Token stored in localStorage
3. Protected routes check token validity
4. Role-based access control applied
```

### Business Rules
- **Draft Orders**: Editable and deletable
- **Submitted Orders**: Locked, cannot be modified
- **Stock Validation**: Sales orders check availability
- **Role Enforcement**: Admin-only features protected
- **Data Integrity**: Foreign key constraints enforced

## 📈 ANALYTICS & REPORTING

### Dashboard Metrics (Admin Only)
- Total stock value
- Low stock alerts
- Monthly sales vs purchases
- Top selling products
- Dispatch status distribution
- Inventory health score

### Module-Specific Analytics
- **Products**: Variant count, stock levels
- **Purchases**: Supplier performance, cost analysis
- **Sales**: Customer trends, revenue tracking
- **Dispatches**: Delivery performance, return rates

## 🎯 KEY FEATURES

### Two-Step Save System
- **Draft**: Temporary storage, fully editable
- **Submit**: Permanent, generates documents, updates inventory

### Currency Standardization
- All prices in Pakistani Rupees (PKR)
- Consistent formatting across modules

### Attractive UI/UX
- Modern slide-over forms
- Animated alerts and confirmations
- Responsive design
- Role-based navigation

This system provides a complete inventory management solution with clear role separation, comprehensive workflow tracking, and robust data integrity.
