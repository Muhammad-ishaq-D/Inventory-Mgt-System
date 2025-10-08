const mongoose = require('mongoose');

const supplierSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  company: {
    type: String,
    required: true,
    trim: true
  },
  email: {
    type: String,
    required: true,
    trim: true,
    lowercase: true
  },
  phone: {
    type: String,
    required: true,
    trim: true
  },
  address: {
    street: String,
    city: String,
    state: String,
    zipCode: String,
    country: String
  },
  supplierCode: {
    type: String,
    required: true,
    unique: true,
    trim: true,
    uppercase: true
  },
  paymentTerms: {
    type: String,
    enum: ['net15', 'net30', 'net45', 'net60', 'cash'],
    default: 'net30'
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

// Index for efficient searching
supplierSchema.index({ supplierCode: 1 });
supplierSchema.index({ name: 1 });
supplierSchema.index({ company: 1 });

module.exports = mongoose.model('Supplier', supplierSchema);
