const { SalesOrder, SalesShipment, Return, Warehouse, Product, AuditLog } = require('../models');
const { createAuditLog } = require('../middleware/audit');

const createSalesOrder = async (req, res) => {
  try {
    const orderData = req.body;
    
    // Validate items and check stock availability
    for (const item of orderData.items) {
      const warehouse = await Warehouse.findById(item.warehouseId);
      if (!warehouse) {
        return res.status(404).json({ error: `Warehouse ${item.warehouseId} not found` });
      }

      const stockItem = warehouse.currentStock.find(stock => 
        stock.productId.toString() === item.productId
      );
      
      if (!stockItem || stockItem.quantity < item.quantity) {
        const product = await Product.findById(item.productId);
        return res.status(400).json({ 
          error: `Insufficient stock for ${product?.name || item.productId}. Available: ${stockItem?.quantity || 0}, Requested: ${item.quantity}` 
        });
      }
    }

    // Calculate totals
    let subtotal = 0;
    orderData.items.forEach(item => {
      item.totalPrice = item.quantity * item.unitPrice;
      subtotal += item.totalPrice;
    });
    
    orderData.subtotal = subtotal;
    orderData.totalAmount = subtotal + (orderData.taxAmount || 0);

    const order = await SalesOrder.create(orderData);
    
    // Create audit log
    await createAuditLog(
      req.user._id,
      req.user.role,
      'sales_order_created',
      'SalesOrder',
      order._id,
      null,
      order.toObject(),
      { 
        customerName: order.customerName,
        totalAmount: order.totalAmount,
        itemCount: order.items.length
      },
      req
    );

    res.status(201).json(order);
  } catch (error) {
    console.error('Create sales order error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

const dispatchOrder = async (req, res) => {
  try {
    const { orderId } = req.params;
    
    const order = await SalesOrder.findById(orderId);
    if (!order) {
      return res.status(404).json({ error: 'Sales order not found' });
    }

    if (order.status !== 'confirmed') {
      return res.status(400).json({ error: 'Order must be confirmed before dispatch' });
    }

    // Check stock availability again
    for (const item of order.items) {
      const warehouse = await Warehouse.findById(item.warehouseId);
      const stockItem = warehouse.currentStock.find(stock => 
        stock.productId.toString() === item.productId
      );
      
      if (!stockItem || stockItem.quantity < item.quantity) {
        const product = await Product.findById(item.productId);
        return res.status(400).json({ 
          error: `Insufficient stock for dispatch. ${product?.name}: Available ${stockItem?.quantity || 0}, Required ${item.quantity}` 
        });
      }
    }

    // Create shipment
    const shipmentNumber = `SHIP-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}-${String(Date.now()).slice(-3)}`;
    const shipment = await SalesShipment.create({
      shipmentNumber,
      orderId: order._id,
      items: order.items.map(item => ({
        productId: item.productId,
        quantity: item.quantity,
        warehouseId: item.warehouseId
      })),
      status: 'dispatched',
      dispatchDate: new Date(),
      trackingNumber: `TRK-${String(Date.now())}`,
      carrier: 'Internal Delivery',
      shippingAddress: order.shippingAddress,
      actorId: req.user._id,
      actorRole: req.user.role
    });

    // Update order status
    order.status = 'dispatched';
    await order.save();

    // Create audit log
    await createAuditLog(
      req.user._id,
      req.user.role,
      'order_dispatched',
      'SalesShipment',
      shipment._id,
      { orderStatus: 'confirmed' },
      { orderStatus: 'dispatched', shipmentId: shipment._id },
      { 
        orderId: order._id,
        customerName: order.customerName,
        itemsDispatched: order.items.length
      },
      req
    );

    res.json({
      message: 'Order dispatched successfully',
      order,
      shipment
    });
  } catch (error) {
    console.error('Dispatch order error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

const deliverOrder = async (req, res) => {
  try {
    const { orderId } = req.params;
    
    const order = await SalesOrder.findById(orderId);
    if (!order) {
      return res.status(404).json({ error: 'Sales order not found' });
    }

    const shipment = await SalesShipment.findOne({ orderId: order._id });
    if (!shipment) {
      return res.status(404).json({ error: 'Shipment not found' });
    }

    if (shipment.status !== 'dispatched') {
      return res.status(400).json({ error: 'Shipment must be dispatched before delivery' });
    }

    // Update shipment status
    shipment.status = 'delivered';
    shipment.deliveryDate = new Date();
    await shipment.save();

    // Update order status
    order.status = 'delivered';
    await order.save();

    // Remove stock from warehouses
    for (const item of order.items) {
      const warehouse = await Warehouse.findById(item.warehouseId);
      const stockItem = warehouse.currentStock.find(stock => 
        stock.productId.toString() === item.productId
      );
      
      if (stockItem) {
        stockItem.quantity -= item.quantity;
        if (stockItem.quantity === 0) {
          warehouse.currentStock = warehouse.currentStock.filter(
            stock => stock.productId.toString() !== item.productId
          );
        }
        await warehouse.save();
      }
    }

    // Create audit log
    await createAuditLog(
      req.user._id,
      req.user.role,
      'order_delivered',
      'SalesShipment',
      shipment._id,
      { status: 'dispatched' },
      { status: 'delivered', deliveryDate: shipment.deliveryDate },
      { 
        orderId: order._id,
        customerName: order.customerName,
        stockRemoved: order.items.reduce((total, item) => total + item.quantity, 0)
      },
      req
    );

    res.json({
      message: 'Order delivered successfully',
      order,
      shipment,
      stockRemoved: order.items.map(item => ({
        productId: item.productId,
        quantity: item.quantity,
        warehouseId: item.warehouseId
      }))
    });
  } catch (error) {
    console.error('Deliver order error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

const returnOrder = async (req, res) => {
  try {
    const { orderId } = req.params;
    const { items, customerName, customerEmail, notes } = req.body;
    
    const order = await SalesOrder.findById(orderId);
    if (!order) {
      return res.status(404).json({ error: 'Sales order not found' });
    }

    const shipment = await SalesShipment.findOne({ orderId: order._id });
    if (!shipment) {
      return res.status(404).json({ error: 'Shipment not found' });
    }

    if (shipment.status !== 'delivered') {
      return res.status(400).json({ error: 'Only delivered orders can be returned' });
    }

    // Create return record
    const returnNumber = `RTN-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}-${String(Date.now()).slice(-3)}`;
    const returnRecord = await Return.create({
      returnNumber,
      orderId: order._id,
      shipmentId: shipment._id,
      items: items.map(item => ({
        productId: item.productId,
        quantity: item.quantity,
        reason: item.reason,
        condition: item.condition || 'new',
        warehouseId: item.warehouseId
      })),
      status: 'received',
      returnDate: new Date(),
      customerName: customerName || order.customerName,
      customerEmail: customerEmail || order.customerEmail,
      notes,
      actorId: req.user._id,
      actorRole: req.user.role
    });

    // Update shipment status
    shipment.status = 'returned';
    shipment.returnDate = new Date();
    await shipment.save();

    // Add stock back to warehouses with 'returned' tag
    for (const item of items) {
      const warehouse = await Warehouse.findById(item.warehouseId);
      await warehouse.updateStock(item.productId, item.quantity, ['returned']);
    }

    // Create audit log
    await createAuditLog(
      req.user._id,
      req.user.role,
      'order_returned',
      'Return',
      returnRecord._id,
      { shipmentStatus: 'delivered' },
      { shipmentStatus: 'returned', returnId: returnRecord._id },
      { 
        orderId: order._id,
        customerName: returnRecord.customerName,
        stockReturned: items.reduce((total, item) => total + item.quantity, 0)
      },
      req
    );

    res.json({
      message: 'Return processed successfully',
      returnRecord,
      shipment,
      stockReturned: items.map(item => ({
        productId: item.productId,
        quantity: item.quantity,
        warehouseId: item.warehouseId,
        tagged: 'returned'
      }))
    });
  } catch (error) {
    console.error('Return order error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

const getAllSalesOrders = async (req, res) => {
  try {
    const { status, page = 1, limit = 10 } = req.query;
    
    let query = {};
    if (status) query.status = status;

    const orders = await SalesOrder.find(query)
      .populate('items.productId', 'name sku')
      .populate('items.warehouseId', 'name')
      .sort({ orderDate: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await SalesOrder.countDocuments(query);

    res.json({
      orders,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total
    });
  } catch (error) {
    console.error('Get sales orders error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

module.exports = {
  createSalesOrder,
  dispatchOrder,
  deliverOrder,
  returnOrder,
  getAllSalesOrders
};
