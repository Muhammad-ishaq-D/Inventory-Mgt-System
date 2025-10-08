const express = require('express');
const { 
  createPurchase, 
  getPurchaseById, 
  getAllPurchases,
  confirmPayment
} = require('../controllers/purchaseController');
const { authenticateToken, requireManagerOrAdmin } = require('../middleware/auth');

const router = express.Router();

// All routes require authentication
router.use(authenticateToken);

// Public routes (authenticated users)
router.get('/', getAllPurchases);
router.get('/:id', getPurchaseById);

// Protected routes (manager or admin only)
router.post('/', requireManagerOrAdmin, createPurchase);
router.post('/:id/confirm-payment', requireManagerOrAdmin, confirmPayment);

module.exports = router;
