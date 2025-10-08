const { 
  Product, 
  Warehouse, 
  SalesOrder, 
  SalesShipment, 
  Return, 
  Purchase,
  AuditLog 
} = require('../models');

const getDashboardMetrics = async (req, res) => {
  try {
    // Get current date for timezone calculations
    const now = new Date();
    const pakistanTime = new Date(now.toLocaleString("en-US", {timeZone: "Asia/Karachi"}));
    
    // Calculate date ranges
    const thirtyDaysAgo = new Date(pakistanTime.getTime() - (30 * 24 * 60 * 60 * 1000));
    const sevenDaysAgo = new Date(pakistanTime.getTime() - (7 * 24 * 60 * 60 * 1000));

    // 1. Total Products
    const totalProducts = await Product.countDocuments({ isActive: true });

    // 2. Total Items in Stock (sum across all warehouses)
    const warehouses = await Warehouse.find({ isActive: true });
    const totalItemsInStock = warehouses.reduce((total, warehouse) => {
      return total + warehouse.currentStock.reduce((warehouseTotal, stock) => {
        return warehouseTotal + stock.quantity;
      }, 0);
    }, 0);

    // 3. Total Warehouses
    const totalWarehouses = await Warehouse.countDocuments({ isActive: true });

    // 4. Total Dispatched Products (count & units)
    const dispatchedShipments = await SalesShipment.find({
      status: { $in: ['dispatched', 'delivered', 'returned'] }
    });
    
    const totalDispatchedProducts = {
      count: dispatchedShipments.length,
      units: dispatchedShipments.reduce((total, shipment) => {
        return total + shipment.items.reduce((shipmentTotal, item) => {
          return shipmentTotal + item.quantity;
        }, 0);
      }, 0)
    };

    // 5. Returns (weekly & monthly)
    const weeklyReturns = await Return.find({
      returnDate: { $gte: sevenDaysAgo }
    });
    
    const monthlyReturns = await Return.find({
      returnDate: { $gte: thirtyDaysAgo }
    });

    const returns = {
      weekly: {
        count: weeklyReturns.length,
        units: weeklyReturns.reduce((total, ret) => {
          return total + ret.items.reduce((itemTotal, item) => {
            return itemTotal + item.quantity;
          }, 0);
        }, 0)
      },
      monthly: {
        count: monthlyReturns.length,
        units: monthlyReturns.reduce((total, ret) => {
          return total + ret.items.reduce((itemTotal, item) => {
            return itemTotal + item.quantity;
          }, 0);
        }, 0)
      }
    };

    // 6. Successful Deliveries (weekly & monthly)
    const weeklyDeliveries = await SalesShipment.find({
      status: 'delivered',
      deliveryDate: { $gte: sevenDaysAgo }
    });
    
    const monthlyDeliveries = await SalesShipment.find({
      status: 'delivered',
      deliveryDate: { $gte: thirtyDaysAgo }
    });

    const successfulDeliveries = {
      weekly: {
        count: weeklyDeliveries.length,
        units: weeklyDeliveries.reduce((total, shipment) => {
          return total + shipment.items.reduce((shipmentTotal, item) => {
            return shipmentTotal + item.quantity;
          }, 0);
        }, 0)
      },
      monthly: {
        count: monthlyDeliveries.length,
        units: monthlyDeliveries.reduce((total, shipment) => {
          return total + shipment.items.reduce((shipmentTotal, item) => {
            return shipmentTotal + item.quantity;
          }, 0);
        }, 0)
      }
    };

    res.json({
      totalProducts,
      totalItemsInStock,
      totalWarehouses,
      totalDispatchedProducts,
      returns,
      successfulDeliveries,
      generatedAt: pakistanTime.toISOString(),
      generatedAtDisplay: pakistanTime.toLocaleString('en-US', {
        timeZone: 'Asia/Karachi',
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        timeZoneName: 'short'
      })
    });
  } catch (error) {
    console.error('Get dashboard metrics error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

const getProductReport = async (req, res) => {
  try {
    const { productId } = req.params;
    
    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({ error: 'Product not found' });
    }

    // Get current stock across warehouses
    const warehouses = await Warehouse.find({ 
      isActive: true,
      'currentStock.productId': productId 
    });
    
    let totalStock = 0;
    const stockByWarehouse = warehouses.map(warehouse => {
      const stockItem = warehouse.currentStock.find(item => 
        item.productId.toString() === productId
      );
      const stock = stockItem ? stockItem.quantity : 0;
      totalStock += stock;
      
      return {
        warehouseId: warehouse._id,
        warehouseName: warehouse.name,
        stock,
        capacity: warehouse.capacity,
        usage: (warehouse.getTotalStock() / warehouse.capacity) * 100
      };
    });

    // Calculate sales metrics for last 30 days
    const thirtyDaysAgo = new Date(Date.now() - (30 * 24 * 60 * 60 * 1000));
    const sevenDaysAgo = new Date(Date.now() - (7 * 24 * 60 * 60 * 1000));

    const weeklyDispatches = await SalesShipment.find({
      'items.productId': productId,
      status: { $in: ['dispatched', 'delivered', 'returned'] },
      dispatchDate: { $gte: sevenDaysAgo }
    });

    const monthlyDispatches = await SalesShipment.find({
      'items.productId': productId,
      status: { $in: ['dispatched', 'delivered', 'returned'] },
      dispatchDate: { $gte: thirtyDaysAgo }
    });

    const weeklyUnits = weeklyDispatches.reduce((total, shipment) => {
      const item = shipment.items.find(i => i.productId.toString() === productId);
      return total + (item ? item.quantity : 0);
    }, 0);

    const monthlyUnits = monthlyDispatches.reduce((total, shipment) => {
      const item = shipment.items.find(i => i.productId.toString() === productId);
      return total + (item ? item.quantity : 0);
    }, 0);

    // Calculate average daily sales for projection
    const avgDailySales = monthlyUnits / 30;
    const projectedMonthNeed = avgDailySales * 30;

    // Calculate availability
    const availableToday = totalStock;
    const availableWeek = totalStock; // No future scheduled shipments in our system
    const availableMonth = Math.max(0, totalStock - projectedMonthNeed);

    // Determine status
    let status = 'OK';
    if (totalStock === 0) {
      status = 'RED';
    } else if (totalStock <= 5 || totalStock <= (projectedMonthNeed * 0.1)) {
      status = 'YELLOW';
    } else if (totalStock < projectedMonthNeed) {
      status = 'RED';
    }

    res.json({
      product: {
        id: product._id,
        name: product.name,
        sku: product.sku,
        category: product.category,
        costPrice: product.costPrice,
        sellingPrice: product.sellingPrice
      },
      stock: {
        total: totalStock,
        byWarehouse: stockByWarehouse
      },
      weeklyOrders: {
        count: weeklyDispatches.length,
        units: weeklyUnits
      },
      monthlyOrders: {
        count: monthlyDispatches.length,
        units: monthlyUnits
      },
      availability: {
        today: availableToday,
        week: availableWeek,
        month: availableMonth
      },
      projections: {
        avgDailySales,
        projectedMonthNeed
      },
      status,
      generatedAt: new Date().toISOString()
    });
  } catch (error) {
    console.error('Get product report error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

const getReportsTable = async (req, res) => {
  try {
    const products = await Product.find({ isActive: true });
    const thirtyDaysAgo = new Date(Date.now() - (30 * 24 * 60 * 60 * 1000));
    const sevenDaysAgo = new Date(Date.now() - (7 * 24 * 60 * 60 * 1000));

    const reportsTable = await Promise.all(
      products.map(async (product) => {
        // Get stock information
        const warehouses = await Warehouse.find({ 
          isActive: true,
          'currentStock.productId': product._id 
        });
        
        let totalStock = 0;
        warehouses.forEach(warehouse => {
          const stockItem = warehouse.currentStock.find(item => 
            item.productId.toString() === product._id.toString()
          );
          if (stockItem) {
            totalStock += stockItem.quantity;
          }
        });

        // Get dispatch data
        const weeklyDispatches = await SalesShipment.find({
          'items.productId': product._id,
          status: { $in: ['dispatched', 'delivered', 'returned'] },
          dispatchDate: { $gte: sevenDaysAgo }
        });

        const monthlyDispatches = await SalesShipment.find({
          'items.productId': product._id,
          status: { $in: ['dispatched', 'delivered', 'returned'] },
          dispatchDate: { $gte: thirtyDaysAgo }
        });

        const weeklyUnits = weeklyDispatches.reduce((total, shipment) => {
          const item = shipment.items.find(i => i.productId.toString() === product._id.toString());
          return total + (item ? item.quantity : 0);
        }, 0);

        const monthlyUnits = monthlyDispatches.reduce((total, shipment) => {
          const item = shipment.items.find(i => i.productId.toString() === product._id.toString());
          return total + (item ? item.quantity : 0);
        }, 0);

        // Calculate projections
        const avgDailySales = monthlyUnits / 30;
        const projectedMonthNeed = avgDailySales * 30;

        // Calculate availability
        const availableToday = totalStock;
        const availableWeek = totalStock;
        const availableMonth = Math.max(0, totalStock - projectedMonthNeed);

        // Determine status
        let status = 'OK';
        let statusColor = 'green';
        
        if (totalStock === 0) {
          status = 'Out';
          statusColor = 'red';
        } else if (totalStock <= 5 || totalStock <= (projectedMonthNeed * 0.1)) {
          status = 'Low';
          statusColor = 'yellow';
        } else if (totalStock < projectedMonthNeed) {
          status = 'Out';
          statusColor = 'red';
        }

        return {
          productName: product.name,
          sku: product.sku,
          weeklyOrders: {
            count: weeklyDispatches.length,
            units: weeklyUnits
          },
          monthlyOrders: {
            count: monthlyDispatches.length,
            units: monthlyUnits
          },
          availableStock: {
            today: availableToday,
            week: availableWeek,
            month: availableMonth
          },
          status,
          statusColor
        };
      })
    );

    res.json({
      reportsTable,
      generatedAt: new Date().toISOString(),
      generatedAtDisplay: new Date().toLocaleString('en-US', {
        timeZone: 'Asia/Karachi',
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        timeZoneName: 'short'
      })
    });
  } catch (error) {
    console.error('Get reports table error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

module.exports = {
  getDashboardMetrics,
  getProductReport,
  getReportsTable
};