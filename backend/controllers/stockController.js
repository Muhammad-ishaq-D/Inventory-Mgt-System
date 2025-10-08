const { Stock, Product, Warehouse, StockHistory } = require('../models');
const { Op } = require('sequelize');

const getAllStock = async (req, res) => {
  try {
    const { warehouseId, lowStock } = req.query;
    
    const whereClause = {};
    if (warehouseId) whereClause.warehouseId = warehouseId;

    const stock = await Stock.findAll({
      where: whereClause,
      include: [
        {
          model: Product,
          as: 'product',
          attributes: ['id', 'name', 'sku', 'sellingPrice', 'stockAlertThreshold', 'unit']
        },
        {
          model: Warehouse,
          as: 'warehouse',
          attributes: ['id', 'name', 'location']
        }
      ],
      order: [['product', 'name', 'ASC']]
    });

    // Filter low stock items if requested
    let filteredStock = stock;
    if (lowStock === 'true') {
      filteredStock = stock.filter(item => 
        item.actualStock <= item.product.stockAlertThreshold
      );
    }

    res.json(filteredStock);
  } catch (error) {
    console.error('Get stock error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

const getStockByProduct = async (req, res) => {
  try {
    const { productId } = req.params;
    
    const stock = await Stock.findAll({
      where: { productId },
      include: [
        {
          model: Product,
          as: 'product',
          attributes: ['id', 'name', 'sku', 'sellingPrice', 'stockAlertThreshold', 'unit']
        },
        {
          model: Warehouse,
          as: 'warehouse',
          attributes: ['id', 'name', 'location']
        }
      ]
    });

    res.json(stock);
  } catch (error) {
    console.error('Get stock by product error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

const adjustStock = async (req, res) => {
  try {
    const { productId, warehouseId, quantity, type, notes } = req.body;

    if (!productId || !warehouseId || !quantity || !type) {
      return res.status(400).json({ 
        error: 'Product ID, warehouse ID, quantity, and type are required' 
      });
    }

    if (!['receipt', 'dispatch', 'adjustment'].includes(type)) {
      return res.status(400).json({ 
        error: 'Type must be receipt, dispatch, or adjustment' 
      });
    }

    // Find or create stock record
    let stock = await Stock.findOne({
      where: { productId, warehouseId }
    });

    if (!stock) {
      stock = await Stock.create({
        productId,
        warehouseId,
        actualStock: 0,
        reservedStock: 0,
        projectedStock: 0
      });
    }

    const previousStock = stock.actualStock;
    let newStock = previousStock;

    // Calculate new stock based on type
    if (type === 'receipt') {
      newStock = previousStock + quantity;
    } else if (type === 'dispatch') {
      newStock = Math.max(0, previousStock - quantity);
    } else if (type === 'adjustment') {
      newStock = quantity; // Direct adjustment
    }

    // Update stock
    await stock.update({
      actualStock: newStock,
      projectedStock: newStock
    });

    // Create stock history record
    await StockHistory.create({
      productId,
      warehouseId,
      type,
      quantity: type === 'adjustment' ? newStock - previousStock : quantity,
      previousStock,
      newStock,
      notes,
      userId: req.user.id
    });

    // Return updated stock with product and warehouse info
    const updatedStock = await Stock.findByPk(stock.id, {
      include: [
        {
          model: Product,
          as: 'product',
          attributes: ['id', 'name', 'sku', 'sellingPrice', 'stockAlertThreshold', 'unit']
        },
        {
          model: Warehouse,
          as: 'warehouse',
          attributes: ['id', 'name', 'location']
        }
      ]
    });

    res.json(updatedStock);
  } catch (error) {
    console.error('Adjust stock error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

const getStockHistory = async (req, res) => {
  try {
    const { productId, warehouseId, type } = req.query;
    
    const whereClause = {};
    if (productId) whereClause.productId = productId;
    if (warehouseId) whereClause.warehouseId = warehouseId;
    if (type) whereClause.type = type;

    const history = await StockHistory.findAll({
      where: whereClause,
      include: [
        {
          model: Product,
          as: 'product',
          attributes: ['id', 'name', 'sku']
        },
        {
          model: Warehouse,
          as: 'warehouse',
          attributes: ['id', 'name', 'location']
        },
        {
          model: User,
          as: 'user',
          attributes: ['id', 'firstName', 'lastName', 'username']
        }
      ],
      order: [['createdAt', 'DESC']],
      limit: 100
    });

    res.json(history);
  } catch (error) {
    console.error('Get stock history error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

module.exports = {
  getAllStock,
  getStockByProduct,
  adjustStock,
  getStockHistory
};
