const mongoose = require('mongoose');

const purchaseSchema = new mongoose.Schema({
  purchaseNumber: {
    type: String,
    required: true,
    unique: true,
    trim: true,
    uppercase: true
  },
  supplierId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Supplier',
    required: true
  },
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
  unitCost: {
    type: Number,
    required: true,
    min: 0
  },
  totalCost: {
    type: Number,
    required: true,
    min: 0
  },
  warehouseId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Warehouse',
    required: true
  },
  purchaseDate: {
    type: Date,
    required: true
  },
  expectedDeliveryDate: {
    type: Date
  },
  status: {
    type: String,
    enum: ['pending', 'ordered', 'received', 'cancelled'],
    default: 'pending'
  },
  paymentStatus: {
    type: String,
    enum: ['pending', 'paid', 'overdue'],
    default: 'pending'
  },
  paymentDate: {
    type: Date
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
    default: 'purchase_created'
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
purchaseSchema.index({ purchaseNumber: 1 });
purchaseSchema.index({ supplierId: 1 });
purchaseSchema.index({ productId: 1 });
purchaseSchema.index({ purchaseDate: 1 });
purchaseSchema.index({ status: 1 });

// Pre-save middleware to set timestamp fields
purchaseSchema.pre('save', function(next) {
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

module.exports = mongoose.model('Purchase', purchaseSchema);
