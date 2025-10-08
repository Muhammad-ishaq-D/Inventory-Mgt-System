const mongoose = require('mongoose');

const salesShipmentSchema = new mongoose.Schema({
  shipmentNumber: {
    type: String,
    required: true,
    unique: true,
    trim: true,
    uppercase: true
  },
  orderId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'SalesOrder',
    required: true
  },
  items: [{
    productId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
      required: true
    },
    quantity: {
      type: Number,
      required: true,
      min: 1
    },
    warehouseId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Warehouse',
      required: true
    }
  }],
  status: {
    type: String,
    enum: ['preparing', 'dispatched', 'in_transit', 'delivered', 'returned'],
    default: 'preparing'
  },
  dispatchDate: {
    type: Date
  },
  deliveryDate: {
    type: Date
  },
  returnDate: {
    type: Date
  },
  trackingNumber: {
    type: String,
    trim: true
  },
  carrier: {
    type: String,
    trim: true
  },
  shippingAddress: {
    street: String,
    city: String,
    state: String,
    zipCode: String,
    country: String
  },
  notes: {
    type: String,
    trim: true
  },
  // Audit fields
  recordedAt: {
    type: Date,
    default: Date.now
  },
  actorId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  actorRole: {
    type: String
  },
  action: {
    type: String,
    default: 'shipment_created'
  },
  timestampISO: {
    type: String
  },
  timestampDisplay: {
    type: String
  }
}, {
  timestamps: true
});

// Index for efficient searching
salesShipmentSchema.index({ shipmentNumber: 1 });
salesShipmentSchema.index({ orderId: 1 });
salesShipmentSchema.index({ status: 1 });
salesShipmentSchema.index({ dispatchDate: 1 });
salesShipmentSchema.index({ deliveryDate: 1 });

// Pre-save middleware to set timestamp fields
salesShipmentSchema.pre('save', function(next) {
  if (this.isNew || this.isModified()) {
    const now = new Date();
    const pakistanTime = new Date(now.toLocaleString("en-US", {timeZone: "Asia/Karachi"}));
    
    this.timestampISO = pakistanTime.toISOString();
    this.timestampDisplay = pakistanTime.toLocaleString('en-US', {
      timeZone: 'Asia/Karachi',
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      timeZoneName: 'short'
    });
  }
  next();
});

module.exports = mongoose.model('SalesShipment', salesShipmentSchema);
