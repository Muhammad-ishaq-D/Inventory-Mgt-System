const express = require('express');
const { 
  getDashboardMetrics, 
  getProductReport, 
  getReportsTable 
} = require('../controllers/reportController');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// All routes require authentication
router.use(authenticateToken);

// Public routes (authenticated users)
router.get('/dashboard', getDashboardMetrics);
router.get('/product/:productId', getProductReport);
router.get('/table', getReportsTable);

module.exports = router;