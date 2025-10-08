# Visual System Flow Diagram

## 🔄 MAIN WORKFLOW OVERVIEW

```
┌─────────────────────────────────────────────────────────────────────────────────┐
│                           INVENTORY MANAGEMENT SYSTEM                            │
├─────────────────────────────────────────────────────────────────────────────────┤
│                                                                                 │
│  👤 USER LOGIN → 🔐 JWT AUTH → 🎯 ROLE CHECK → 📱 DASHBOARD                    │
│                                                                                 │
│  ┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐             │
│  │    ADMIN        │    │     USER        │    │   PROTECTED     │             │
│  │   DASHBOARD     │    │   OPERATIONS    │    │    ROUTES       │             │
│  └─────────────────┘    └─────────────────┘    └─────────────────┘             │
│                                                                                 │
└─────────────────────────────────────────────────────────────────────────────────┘
```

## 📦 PRODUCT LIFECYCLE

```
                    PRODUCT MANAGEMENT FLOW
┌─────────────────────────────────────────────────────────────────┐
│                                                                 │
│  1️⃣ PRODUCT CREATION                                           │
│     ┌─────────────┐                                            │
│     │   Admin     │───► Creates Product with Base Price        │
│     │  Creates    │    (e.g., "Laptop Computer" - PKR 250,000) │
│     │  Product    │                                            │
│     └─────────────┘                                            │
│                                                                 │
│  2️⃣ VARIANT GENERATION                                         │
│     ┌─────────────┐    ┌─────────────┐    ┌─────────────┐      │
│     │   Product   │───▶│  Variants   │───▶│  Inventory  │      │
│     │             │    │             │    │  Records    │      │
│     │ "Laptop"    │    │ SKU-001     │    │ Qty: 0      │      │
│     │             │    │ SKU-002     │    │ Qty: 0      │      │
│     └─────────────┘    └─────────────┘    └─────────────┘      │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

## 💰 PURCHASE WORKFLOW

```
                    PURCHASE ORDER FLOW
┌─────────────────────────────────────────────────────────────────┐
│                                                                 │
│  📝 DRAFT CREATION                                             │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │ User creates Purchase Order:                           │   │
│  │ • Supplier: "Tech Distributors"                        │   │
│  │ • Items: 10x Laptop-001, 5x Laptop-002                │   │
│  │ • Status: "draft" (editable)                           │   │
│  └─────────────────────────────────────────────────────────┘   │
│                           │                                   │
│                           ▼                                   │
│  💾 SAVE AS DRAFT         🔒 SUBMIT ORDER                     │
│  ┌─────────────────┐    ┌─────────────────────────────────┐   │
│  │ • Editable      │    │ • Status: "submitted"          │   │
│  │ • Deletable     │    │ • PDF Invoice Generated        │   │
│  │ • Temporary     │    │ • Stock Quantities +           │   │
│  └─────────────────┘    │ • Cannot be deleted            │   │
│                         └─────────────────────────────────┘   │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

## 🛒 SALES WORKFLOW

```
                    SALES ORDER FLOW
┌─────────────────────────────────────────────────────────────────┐
│                                                                 │
│  📝 DRAFT CREATION                                             │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │ User creates Sales Order:                              │   │
│  │ • Customer: "ABC Company"                              │   │
│  │ • Items: 3x Laptop-001                                │   │
│  │ • Status: "draft" (editable)                           │   │
│  └─────────────────────────────────────────────────────────┘   │
│                           │                                   │
│                           ▼                                   │
│  ✅ STOCK CHECK           🔒 SUBMIT ORDER                     │
│  ┌─────────────────┐    ┌─────────────────────────────────┐   │
│  │ • Validate Qty  │    │ • Status: "submitted"          │   │
│  │ • Check Available│   │ • PDF Receipt Generated        │   │
│  │ • Reject if Low │    │ • Stock Quantities -           │   │
│  └─────────────────┘    │ • Dispatch Record Created      │   │
│                         └─────────────────────────────────┘   │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

## 🚚 DISPATCH MANAGEMENT

```
                    DISPATCH STATUS FLOW
┌─────────────────────────────────────────────────────────────────┐
│                                                                 │
│  📦 PENDING → 🚛 DISPATCHED → ✅ DELIVERED → ↩️ RETURNED       │
│                                                                 │
│  ┌─────────────┐    ┌─────────────┐    ┌─────────────┐         │
│  │   PENDING   │───▶│ DISPATCHED  │───▶│  DELIVERED  │         │
│  │             │    │             │    │             │         │
│  │ • Order     │    │ • Shipped   │    │ • Received  │         │
│  │   Ready     │    │ • In Transit│    │ • Complete  │         │
│  │ • Waiting   │    │ • Tracking  │    │ • Stock -   │         │
│  └─────────────┘    └─────────────┘    └─────────────┘         │
│                                                        │        │
│                                                        ▼        │
│                                                 ┌─────────────┐ │
│                                                 │  RETURNED   │ │
│                                                 │             │ │
│                                                 │ • Items     │ │
│                                                 │   Returned  │ │
│                                                 │ • Stock +   │ │
│                                                 │ • Refund    │ │
│                                                 └─────────────┘ │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

## 🔐 ROLE-BASED ACCESS CONTROL

```
                    ADMIN vs USER PERMISSIONS
┌─────────────────────────────────────────────────────────────────┐
│                                                                 │
│  🔑 ADMIN ROLE                    👤 USER ROLE                 │
│  ┌─────────────────────────┐     ┌─────────────────────────┐   │
│  │ ✅ Full Dashboard       │     │ ❌ No Admin Dashboard   │   │
│  │ ✅ User Management      │     │ ❌ No User Management   │   │
│  │ ✅ All Analytics        │     │ ✅ Module Analytics     │   │
│  │ ✅ System Reports       │     │ ❌ System Reports       │   │
│  │ ✅ Delete Products      │     │ ✅ View Products        │   │
│  │ ✅ Manage All Orders    │     │ ✅ Create Orders        │   │
│  │ ✅ Financial Overview   │     │ ❌ Financial Overview   │   │
│  │ ✅ Export Data          │     │ ❌ Export Data          │   │
│  └─────────────────────────┘     └─────────────────────────┘   │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

## 📊 MODULE INTERCONNECTIONS

```
                    MODULE RELATIONSHIPS
┌─────────────────────────────────────────────────────────────────┐
│                                                                 │
│  ┌─────────────┐    ┌─────────────┐    ┌─────────────┐         │
│  │  PRODUCTS   │───▶│  PURCHASES  │───▶│ INVENTORY   │         │
│  │             │    │             │    │             │         │
│  │ • Base Info │    │ • Add Stock │    │ • Qty Track │         │
│  │ • Variants  │    │ • Supplier  │    │ • Low Alert │         │
│  └─────────────┘    └─────────────┘    └─────────────┘         │
│         │                   │                   ▲              │
│         │                   │                   │              │
│         ▼                   ▼                   │              │
│  ┌─────────────┐    ┌─────────────┐             │              │
│  │   SALES     │───▶│ DISPATCHES  │─────────────┘              │
│  │             │    │             │                            │
│  │ • Reduce    │    │ • Track     │                            │
│  │   Stock     │    │ • Delivery  │                            │
│  │ • Customer  │    │ • Returns   │                            │
│  └─────────────┘    └─────────────┘                            │
│         │                   │                                  │
│         └───────────────────┼──────────────────────────────────┘
│                             │                                  │
│                             ▼                                  │
│                    ┌─────────────┐                             │
│                    │  DASHBOARD  │                             │
│                    │             │                             │
│                    │ • Analytics │                             │
│                    │ • Reports   │                             │
│                    │ • KPIs      │                             │
│                    └─────────────┘                             │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

## 💡 KEY BUSINESS RULES

```
                    BUSINESS LOGIC FLOW
┌─────────────────────────────────────────────────────────────────┐
│                                                                 │
│  📋 TWO-STEP SAVE SYSTEM                                       │
│  ┌─────────────────┐    ┌─────────────────┐                   │
│  │   DRAFT         │───▶│   SUBMITTED     │                   │
│  │ • Editable      │    │ • Locked        │                   │
│  │ • Deletable     │    │ • PDF Generated │                   │
│  │ • Temporary     │    │ • Inventory +/- │                   │
│  └─────────────────┘    └─────────────────┘                   │
│                                                                 │
│  🔍 STOCK VALIDATION                                            │
│  ┌─────────────────┐    ┌─────────────────┐                   │
│  │ Sales Order     │───▶│ Stock Check     │                   │
│  │ Creation        │    │ • Available?    │                   │
│  │                 │    │ • Sufficient?   │                   │
│  │                 │    │ • Reject if No  │                   │
│  └─────────────────┘    └─────────────────┘                   │
│                                                                 │
│  💰 CURRENCY STANDARDIZATION                                   │
│  ┌─────────────────┐    ┌─────────────────┐                   │
│  │ All Prices      │───▶│ PKR Format      │                   │
│  │ in PKR          │    │ • Consistent    │                   │
│  │                 │    │ • Localized     │                   │
│  │                 │    │ • Professional  │                   │
│  └─────────────────┘    └─────────────────┘                   │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

## 🎯 COMPLETE EXAMPLE WORKFLOW

```
                    REAL-WORLD SCENARIO
┌─────────────────────────────────────────────────────────────────┐
│                                                                 │
│  🏢 "ABC Electronics" - Complete Business Flow                  │
│                                                                 │
│  1️⃣ PRODUCT SETUP (Admin)                                     │
│     • Creates "Wireless Mouse" (PKR 5,000)                     │
│     • Generates variants: "Black", "White", "Blue"             │
│     • Initial stock: 0 (all variants)                          │
│                                                                 │
│  2️⃣ PURCHASE OPERATION (User)                                 │
│     • Creates PO: "Tech Suppliers"                             │
│     • Orders: 100x Black, 50x White, 25x Blue                  │
│     • Saves as draft → Edits → Submits                         │
│     • Result: Stock +100, +50, +25                             │
│                                                                 │
│  3️⃣ SALES OPERATION (User)                                    │
│     • Creates SO: "XYZ Corp"                                   │
│     • Orders: 10x Black, 5x White                              │
│     • System checks: Stock available ✓                         │
│     • Submits → Stock -10, -5 → Dispatch created               │
│                                                                 │
│  4️⃣ DELIVERY TRACKING (User)                                  │
│     • Dispatch: pending → dispatched → delivered               │
│     • If returned: delivered → returned → Stock +10, +5        │
│                                                                 │
│  5️⃣ ANALYTICS (Admin)                                         │
│     • Dashboard shows: 165 units in stock                      │
│     • Sales: 15 units sold                                     │
│     • Revenue: PKR 75,000                                      │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

This comprehensive system provides:
- ✅ Clear role separation (Admin vs User)
- ✅ Complete audit trail
- ✅ Data integrity and validation
- ✅ Professional UI/UX
- ✅ Business logic enforcement
- ✅ Financial tracking in local currency (PKR)
