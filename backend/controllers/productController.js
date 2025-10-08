const { Product, Warehouse, AuditLog } = require('../models');
const { createAuditLog } = require('../middleware/audit');

const getAllProducts = async (req, res) => {
  try {
    const { category, search, page = 1, limit = 10 } = req.query;
    
    let query = { isActive: true };
    
    if (category) {
      query.category = new RegExp(category, 'i');
    }
    
    if (search) {
      query.$or = [
        { name: new RegExp(search, 'i') },
        { sku: new RegExp(search, 'i') },
        { description: new RegExp(search, 'i') }
      ];
    }

    const products = await Product.find(query)
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Product.countDocuments(query);

    // Get stock information for each product
    const productsWithStock = await Promise.all(
      products.map(async (product) => {
        const warehouses = await Warehouse.find({ 'currentStock.productId': product._id });
        let totalStock = 0;
        
        warehouses.forEach(warehouse => {
          const stockItem = warehouse.currentStock.find(item => 
            item.productId.toString() === product._id.toString()
          );
          if (stockItem) {
            totalStock += stockItem.quantity;
          }
        });

        return {
          ...product.toObject(),
          totalStock,
          warehouses: warehouses.map(w => ({
            id: w._id,
            name: w.name,
            stock: w.currentStock.find(item => 
              item.productId.toString() === product._id.toString()
            )?.quantity || 0
          }))
        };
      })
    );

    res.json({
      products: productsWithStock,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total
    });
  } catch (error) {
    console.error('Get products error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

const getProductById = async (req, res) => {
  try {
    const { id } = req.params;
    
    const product = await Product.findById(id);
    
    if (!product) {
      return res.status(404).json({ error: 'Product not found' });
    }

    // Get stock information
    const warehouses = await Warehouse.find({ 'currentStock.productId': id });
    let totalStock = 0;
    
    const warehouseStock = warehouses.map(warehouse => {
      const stockItem = warehouse.currentStock.find(item => 
        item.productId.toString() === id
      );
      const stock = stockItem ? stockItem.quantity : 0;
      totalStock += stock;
      
      return {
        id: warehouse._id,
        name: warehouse.name,
        location: warehouse.location,
        stock,
        capacity: warehouse.capacity,
        usage: (warehouse.getTotalStock() / warehouse.capacity) * 100
      };
    });

    // Get product timeline/audit logs
    const timeline = await AuditLog.find({
      $or: [
        { resourceType: 'Product', resourceId: id },
        { metadata: { $regex: id } }
      ]
    })
    .sort({ timestampISO: -1 })
    .limit(50)
    .populate('actorId', 'firstName lastName email');

    // Calculate stock alert status
    let stockStatus = 'OK';
    let alertMessage = '';
    
    if (totalStock === 0) {
      stockStatus = 'RED';
      alertMessage = 'Out of Stock';
    } else if (totalStock <= 5) {
      stockStatus = 'YELLOW';
      alertMessage = 'Low Stock';
    }

    res.json({
      ...product.toObject(),
      totalStock,
      warehouseStock,
      timeline,
      stockStatus,
      alertMessage
    });
  } catch (error) {
    console.error('Get product error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

const createProduct = async (req, res) => {
  try {
    const productData = req.body;
    
    // Check if SKU already exists
    const existingProduct = await Product.findOne({ sku: productData.sku });
    if (existingProduct) {
      return res.status(400).json({ error: 'SKU already exists' });
    }

    const product = await Product.create(productData);
    
    // Create audit log
    await createAuditLog(
      req.user._id,
      req.user.role,
      'product_created',
      'Product',
      product._id,
      null,
      product.toObject(),
      { sku: product.sku, name: product.name },
      req
    );

    res.status(201).json(product);
  } catch (error) {
    console.error('Create product error:', error);
    if (error.code === 11000) {
      return res.status(400).json({ error: 'SKU already exists' });
    }
    res.status(500).json({ error: 'Internal server error' });
  }
};

const updateProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const updateData = req.body;
    
    const product = await Product.findById(id);
    if (!product) {
      return res.status(404).json({ error: 'Product not found' });
    }

    const oldValues = product.toObject();
    const updatedProduct = await Product.findByIdAndUpdate(
      id, 
      updateData, 
      { new: true, runValidators: true }
    );

    // Create audit log
    await createAuditLog(
      req.user._id,
      req.user.role,
      'product_updated',
      'Product',
      id,
      oldValues,
      updatedProduct.toObject(),
      { sku: updatedProduct.sku, name: updatedProduct.name },
      req
    );

    res.json(updatedProduct);
  } catch (error) {
    console.error('Update product error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

const deleteProduct = async (req, res) => {
  try {
    const { id } = req.params;
    
    const product = await Product.findById(id);
    if (!product) {
      return res.status(404).json({ error: 'Product not found' });
    }

    // Check if product has stock
    const warehouses = await Warehouse.find({ 'currentStock.productId': id });
    let totalStock = 0;
    
    warehouses.forEach(warehouse => {
      const stockItem = warehouse.currentStock.find(item => 
        item.productId.toString() === id
      );
      if (stockItem) {
        totalStock += stockItem.quantity;
      }
    });

    if (totalStock > 0) {
      return res.status(400).json({ 
        error: 'Cannot delete product with existing stock. Transfer or sell stock first.' 
      });
    }

    // Soft delete
    await Product.findByIdAndUpdate(id, { isActive: false });

    // Create audit log
    await createAuditLog(
      req.user._id,
      req.user.role,
      'product_deleted',
      'Product',
      id,
      product.toObject(),
      null,
      { sku: product.sku, name: product.name },
      req
    );

    res.json({ message: 'Product deleted successfully' });
  } catch (error) {
    console.error('Delete product error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

module.exports = {
  getAllProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct
};