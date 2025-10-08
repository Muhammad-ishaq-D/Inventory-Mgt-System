const { Supplier, Purchase, Invoice, AuditLog } = require('../models');
const { createAuditLog } = require('../middleware/audit');

const getAllSuppliers = async (req, res) => {
  try {
    const { search, page = 1, limit = 10 } = req.query;
    
    let query = { isActive: true };
    
    if (search) {
      query.$or = [
        { name: new RegExp(search, 'i') },
        { company: new RegExp(search, 'i') },
        { supplierCode: new RegExp(search, 'i') },
        { email: new RegExp(search, 'i') }
      ];
    }

    const suppliers = await Supplier.find(query)
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Supplier.countDocuments(query);

    // Get purchase statistics for each supplier
    const suppliersWithStats = await Promise.all(
      suppliers.map(async (supplier) => {
        const purchaseCount = await Purchase.countDocuments({ supplierId: supplier._id });
        const totalPurchases = await Purchase.aggregate([
          { $match: { supplierId: supplier._id } },
          { $group: { _id: null, total: { $sum: '$totalCost' } } }
        ]);

        return {
          ...supplier.toObject(),
          stats: {
            purchaseCount,
            totalValue: totalPurchases[0]?.total || 0
          }
        };
      })
    );

    res.json({
      suppliers: suppliersWithStats,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total
    });
  } catch (error) {
    console.error('Get suppliers error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

const getSupplierById = async (req, res) => {
  try {
    const { id } = req.params;
    
    const supplier = await Supplier.findById(id);
    
    if (!supplier) {
      return res.status(404).json({ error: 'Supplier not found' });
    }

    // Get purchase history
    const purchases = await Purchase.find({ supplierId: id })
      .populate('productId', 'name sku')
      .populate('warehouseId', 'name')
      .sort({ purchaseDate: -1 })
      .limit(20);

    // Get payment summary
    const paymentSummary = await Invoice.aggregate([
      { $match: { supplierId: supplier._id } },
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 },
          total: { $sum: '$totalAmount' }
        }
      }
    ]);

    res.json({
      ...supplier.toObject(),
      purchaseHistory: purchases,
      paymentSummary
    });
  } catch (error) {
    console.error('Get supplier error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

const createSupplier = async (req, res) => {
  try {
    const supplierData = req.body;
    
    // Check if supplier code already exists
    const existingSupplier = await Supplier.findOne({ supplierCode: supplierData.supplierCode });
    if (existingSupplier) {
      return res.status(400).json({ error: 'Supplier code already exists' });
    }

    const supplier = await Supplier.create(supplierData);
    
    // Create audit log
    await createAuditLog(
      req.user._id,
      req.user.role,
      'supplier_created',
      'Supplier',
      supplier._id,
      null,
      supplier.toObject(),
      { supplierCode: supplier.supplierCode, name: supplier.name },
      req
    );

    res.status(201).json(supplier);
  } catch (error) {
    console.error('Create supplier error:', error);
    if (error.code === 11000) {
      return res.status(400).json({ error: 'Supplier code already exists' });
    }
    res.status(500).json({ error: 'Internal server error' });
  }
};

const updateSupplier = async (req, res) => {
  try {
    const { id } = req.params;
    const updateData = req.body;
    
    const supplier = await Supplier.findById(id);
    if (!supplier) {
      return res.status(404).json({ error: 'Supplier not found' });
    }

    const oldValues = supplier.toObject();
    const updatedSupplier = await Supplier.findByIdAndUpdate(
      id, 
      updateData, 
      { new: true, runValidators: true }
    );

    // Create audit log
    await createAuditLog(
      req.user._id,
      req.user.role,
      'supplier_updated',
      'Supplier',
      id,
      oldValues,
      updatedSupplier.toObject(),
      { supplierCode: updatedSupplier.supplierCode, name: updatedSupplier.name },
      req
    );

    res.json(updatedSupplier);
  } catch (error) {
    console.error('Update supplier error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

const deleteSupplier = async (req, res) => {
  try {
    const { id } = req.params;
    
    const supplier = await Supplier.findById(id);
    if (!supplier) {
      return res.status(404).json({ error: 'Supplier not found' });
    }

    // Check if supplier has any purchases
    const purchaseCount = await Purchase.countDocuments({ supplierId: id });
    if (purchaseCount > 0) {
      return res.status(400).json({ 
        error: 'Cannot delete supplier with existing purchase history' 
      });
    }

    await Supplier.findByIdAndUpdate(id, { isActive: false });

    // Create audit log
    await createAuditLog(
      req.user._id,
      req.user.role,
      'supplier_deleted',
      'Supplier',
      id,
      supplier.toObject(),
      null,
      { supplierCode: supplier.supplierCode, name: supplier.name },
      req
    );

    res.json({ message: 'Supplier deleted successfully' });
  } catch (error) {
    console.error('Delete supplier error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

module.exports = {
  getAllSuppliers,
  getSupplierById,
  createSupplier,
  updateSupplier,
  deleteSupplier
};
