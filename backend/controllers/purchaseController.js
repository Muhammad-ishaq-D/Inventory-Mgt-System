const { Purchase, Product, Warehouse, Supplier, Invoice, Receipt, AuditLog } = require('../models');
const { createAuditLog } = require('../middleware/audit');

const createPurchase = async (req, res) => {
  try {
    const purchaseData = req.body;
    
    // Validate that product, supplier, and warehouse exist
    const [product, supplier, warehouse] = await Promise.all([
      Product.findById(purchaseData.productId),
      Supplier.findById(purchaseData.supplierId),
      Warehouse.findById(purchaseData.warehouseId)
    ]);

    if (!product) {
      return res.status(404).json({ error: 'Product not found' });
    }
    if (!supplier) {
      return res.status(404).json({ error: 'Supplier not found' });
    }
    if (!warehouse) {
      return res.status(404).json({ error: 'Warehouse not found' });
    }

    // Calculate total cost
    purchaseData.totalCost = purchaseData.quantity * purchaseData.unitCost;

    const purchase = await Purchase.create(purchaseData);
    
    // Create audit log
    await createAuditLog(
      req.user._id,
      req.user.role,
      'purchase_created',
      'Purchase',
      purchase._id,
      null,
      purchase.toObject(),
      { 
        productName: product.name,
        supplierName: supplier.name,
        warehouseName: warehouse.name,
        quantity: purchase.quantity
      },
      req
    );

    res.status(201).json(purchase);
  } catch (error) {
    console.error('Create purchase error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

const getPurchaseById = async (req, res) => {
  try {
    const { id } = req.params;
    
    const purchase = await Purchase.findById(id)
      .populate('supplierId', 'name company supplierCode')
      .populate('productId', 'name sku category')
      .populate('warehouseId', 'name location')
      .populate('actorId', 'firstName lastName email');
    
    if (!purchase) {
      return res.status(404).json({ error: 'Purchase not found' });
    }

    res.json(purchase);
  } catch (error) {
    console.error('Get purchase error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

const getAllPurchases = async (req, res) => {
  try {
    const { status, supplierId, page = 1, limit = 10 } = req.query;
    
    let query = {};
    if (status) query.status = status;
    if (supplierId) query.supplierId = supplierId;

    const purchases = await Purchase.find(query)
      .populate('supplierId', 'name company supplierCode')
      .populate('productId', 'name sku category')
      .populate('warehouseId', 'name location')
      .sort({ purchaseDate: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Purchase.countDocuments(query);

    res.json({
      purchases,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total
    });
  } catch (error) {
    console.error('Get purchases error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

const confirmPayment = async (req, res) => {
  try {
    const { id } = req.params;
    const { paymentDate, paymentMethod, reference, notes } = req.body;
    
    const purchase = await Purchase.findById(id)
      .populate('productId', 'name sku')
      .populate('supplierId', 'name company')
      .populate('warehouseId', 'name');
    
    if (!purchase) {
      return res.status(404).json({ error: 'Purchase not found' });
    }

    if (purchase.paymentStatus === 'paid') {
      return res.status(400).json({ error: 'Purchase already paid' });
    }

    const oldValues = purchase.toObject();

    // Update purchase payment status
    purchase.paymentStatus = 'paid';
    purchase.paymentDate = paymentDate || new Date();
    await purchase.save();

    // Create invoice
    const invoiceNumber = `INV-PUR-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}-${String(Date.now()).slice(-3)}`;
    const invoice = await Invoice.create({
      invoiceNumber,
      purchaseId: purchase._id,
      supplierId: purchase.supplierId,
      subtotal: purchase.totalCost,
      taxAmount: 0,
      totalAmount: purchase.totalCost,
      status: 'paid',
      dueDate: paymentDate || new Date(),
      paidDate: paymentDate || new Date(),
      paymentMethod,
      notes,
      actorId: req.user._id,
      actorRole: req.user.role
    });

    // Create receipt
    const receiptNumber = `RCP-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}-${String(Date.now()).slice(-3)}`;
    const receipt = await Receipt.create({
      receiptNumber,
      purchaseId: purchase._id,
      invoiceId: invoice._id,
      supplierId: purchase.supplierId,
      amount: purchase.totalCost,
      paymentMethod,
      paymentDate: paymentDate || new Date(),
      reference,
      notes,
      actorId: req.user._id,
      actorRole: req.user.role
    });

    // Update warehouse stock
    await purchase.warehouseId.updateStock(purchase.productId, purchase.quantity);

    // Update purchase status
    purchase.status = 'received';
    await purchase.save();

    // Create audit logs
    await createAuditLog(
      req.user._id,
      req.user.role,
      'purchase_payment_confirmed',
      'Purchase',
      purchase._id,
      oldValues,
      purchase.toObject(),
      { 
        invoiceId: invoice._id,
        receiptId: receipt._id,
        stockAllocated: purchase.quantity
      },
      req
    );

    res.json({
      message: 'Payment confirmed and stock allocated',
      purchase,
      invoice,
      receipt,
      stockAllocated: {
        product: purchase.productId.name,
        quantity: purchase.quantity,
        warehouse: purchase.warehouseId.name
      }
    });
  } catch (error) {
    console.error('Confirm payment error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

module.exports = {
  createPurchase,
  getPurchaseById,
  getAllPurchases,
  confirmPayment
};
