const express = require('express');
const { 
  createSalesOrder,
  dispatchOrder,
  deliverOrder,
  returnOrder,
  getAllSalesOrders
} = require('../controllers/salesController');
const { authenticateToken, requireManagerOrAdmin } = require('../middleware/auth');

const router = express.Router();

// All routes require authentication
router.use(authenticateToken);

// Public routes (authenticated users)
router.get('/orders', getAllSalesOrders);

// Protected routes (manager or admin only)
router.post('/orders', requireManagerOrAdmin, createSalesOrder);
router.post('/:orderId/dispatch', requireManagerOrAdmin, dispatchOrder);
router.post('/:orderId/deliver', requireManagerOrAdmin, deliverOrder);
router.post('/:orderId/return', requireManagerOrAdmin, returnOrder);

module.exports = router;
