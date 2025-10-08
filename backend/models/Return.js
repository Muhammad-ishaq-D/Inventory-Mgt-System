const mongoose = require('mongoose');

const returnSchema = new mongoose.Schema({
  returnNumber: {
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
  shipmentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'SalesShipment',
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
    reason: {
      type: String,
      enum: ['defective', 'wrong_item', 'customer_change_mind', 'damaged_shipping', 'other'],
      required: true
    },
    condition: {
      type: String,
      enum: ['new', 'opened', 'damaged', 'defective'],
      default: 'new'
    },
    warehouseId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Warehouse',
      required: true
    }
  }],
  status: {
    type: String,
    enum: ['initiated', 'received', 'processed', 'completed', 'rejected'],
    default: 'initiated'
  },
  returnDate: {
    type: Date,
    required: true
  },
  processedDate: {
    type: Date
  },
  customerName: {
    type: String,
    required: true,
    trim: true
  },
  customerEmail: {
    type: String,
    trim: true,
    lowercase: true
  },
  refundAmount: {
    type: Number,
    min: 0
  },
  refundMethod: {
    type: String,
    enum: ['original_payment', 'store_credit', 'cash', 'check']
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
    default: 'return_created'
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
returnSchema.index({ returnNumber: 1 });
returnSchema.index({ orderId: 1 });
returnSchema.index({ shipmentId: 1 });
returnSchema.index({ status: 1 });
returnSchema.index({ returnDate: 1 });

// Pre-save middleware to set timestamp fields
returnSchema.pre('save', function(next) {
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

module.exports = mongoose.model('Return', returnSchema);
