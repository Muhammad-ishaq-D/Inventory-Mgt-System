const express = require('express');
const router = express.Router();
const {
  getAllStock,
  getStockByProduct,
  adjustStock,
  getStockHistory
} = require('../controllers/stockController');
const { authenticateToken } = require('../middleware/auth');

// @route   GET /api/stock
// @desc    Get all stock
// @access  Private
router.get('/', authenticateToken, getAllStock);

// @route   GET /api/stock/product/:productId
// @desc    Get stock by product
// @access  Private
router.get('/product/:productId', authenticateToken, getStockByProduct);

// @route   POST /api/stock/adjust
// @desc    Adjust stock levels
// @access  Private
router.post('/adjust', authenticateToken, adjustStock);

// @route   GET /api/stock/history
// @desc    Get stock history
// @access  Private
router.get('/history', authenticateToken, getStockHistory);

module.exports = router;
