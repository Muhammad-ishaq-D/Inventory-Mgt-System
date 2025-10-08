const mongoose = require('mongoose');

const receiptSchema = new mongoose.Schema({
  receiptNumber: {
    type: String,
    required: true,
    unique: true,
    trim: true,
    uppercase: true
  },
  purchaseId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Purchase',
    required: true
  },
  invoiceId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Invoice',
    required: true
  },
  supplierId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Supplier',
    required: true
  },
  amount: {
    type: Number,
    required: true,
    min: 0
  },
  paymentMethod: {
    type: String,
    enum: ['cash', 'check', 'bank_transfer', 'credit_card'],
    required: true
  },
  paymentDate: {
    type: Date,
    required: true
  },
  reference: {
    type: String,
    trim: true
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
    default: 'receipt_created'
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
receiptSchema.index({ receiptNumber: 1 });
receiptSchema.index({ purchaseId: 1 });
receiptSchema.index({ invoiceId: 1 });
receiptSchema.index({ supplierId: 1 });
receiptSchema.index({ paymentDate: 1 });

// Pre-save middleware to set timestamp fields
receiptSchema.pre('save', function(next) {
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

module.exports = mongoose.model('Receipt', receiptSchema);