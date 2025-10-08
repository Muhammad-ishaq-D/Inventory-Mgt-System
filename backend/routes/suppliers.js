const express = require('express');
const { 
  getAllSuppliers, 
  getSupplierById, 
  createSupplier, 
  updateSupplier, 
  deleteSupplier 
} = require('../controllers/supplierController');
const { authenticateToken, requireManagerOrAdmin } = require('../middleware/auth');

const router = express.Router();

// All routes require authentication
router.use(authenticateToken);

// Public routes (authenticated users)
router.get('/', getAllSuppliers);
router.get('/:id', getSupplierById);

// Protected routes (manager or admin only)
router.post('/', requireManagerOrAdmin, createSupplier);
router.put('/:id', requireManagerOrAdmin, updateSupplier);
router.delete('/:id', requireManagerOrAdmin, deleteSupplier);

module.exports = router;
