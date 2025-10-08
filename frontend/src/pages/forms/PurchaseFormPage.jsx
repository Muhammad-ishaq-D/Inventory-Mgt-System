import React, { useState, useEffect } from 'react';
import { ShoppingCart, Save, Loader2 } from 'lucide-react';
import api from '../../services/api';

const PurchaseFormPage = ({ onSuccess }) => {
  const [suppliers, setSuppliers] = useState([]);
  const [formData, setFormData] = useState({
    supplier: '',
    items: [{ product: '', quantity: 1, costPrice: 0 }],
    notes: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchSuppliers();
  }, []);

  const fetchSuppliers = async () => {
    try {
      const res = await api.get('/suppliers');
      setSuppliers(res.data.suppliers || res.data || []);
    } catch (err) {
      console.error('Failed to load suppliers', err);
    }
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleItemChange = (index, field, value) => {
    const next = [...formData.items];
    next[index] = { ...next[index], [field]: value };
    setFormData({ ...formData, items: next });
  };

  const addItem = () => setFormData({ ...formData, items: [...formData.items, { product: '', quantity: 1, costPrice: 0 }] });
  const removeItem = (index) => setFormData({ ...formData, items: formData.items.filter((_, i) => i !== index) });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      if (!formData.supplier || formData.items.length === 0) {
        throw new Error('Supplier and at least one item are required');
      }
      await api.post('/purchases', formData);
      onSuccess?.();
    } catch (err) {
      setError(err.response?.data?.error || err.message || 'Failed to create purchase order');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-2xl shadow-lg p-8">
      <div className="flex items-center mb-6">
        <ShoppingCart className="h-7 w-7 text-blue-600 mr-2" />
        <h2 className="text-2xl font-bold text-gray-900">New Purchase Order</h2>
      </div>

      {error && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700">{error}</div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-1 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Supplier *</label>
            <select name="supplier" className="input-field" value={formData.supplier} onChange={handleChange}>
              <option value="">Select supplier</option>
              {suppliers.map((s) => (
                <option key={s._id || s.id} value={s._id || s.id}>{s.name || s.companyName}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="space-y-4">
          <h3 className="text-lg font-semibold text-gray-900">Items</h3>
          {formData.items.map((item, index) => (
            <div key={index} className="grid grid-cols-1 md:grid-cols-3 gap-4 items-center">
              <input className="input-field" placeholder="Product name" value={item.product} onChange={(e) => handleItemChange(index, 'product', e.target.value)} />
              <input type="number" className="input-field" placeholder="Quantity" value={item.quantity} onChange={(e) => handleItemChange(index, 'quantity', Number(e.target.value))} />
              <input type="number" className="input-field" placeholder="Cost Price" value={item.costPrice} onChange={(e) => handleItemChange(index, 'costPrice', Number(e.target.value))} />
              <div className="md:col-span-3 flex justify-end">
                {formData.items.length > 1 && (
                  <button type="button" className="btn-secondary" onClick={() => removeItem(index)}>Remove</button>
                )}
              </div>
            </div>
          ))}
          <button type="button" className="btn-secondary" onClick={addItem}>Add Item</button>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Notes</label>
          <textarea name="notes" rows={3} className="input-field" value={formData.notes} onChange={handleChange} />
        </div>

        <div className="flex justify-end">
          <button type="submit" className="btn-primary" disabled={loading}>
            {loading ? (<><Loader2 className="h-4 w-4 mr-2 animate-spin" /> Saving...</>) : (<><Save className="h-4 w-4 mr-2" /> Create Purchase</>)}
          </button>
        </div>
      </form>
    </div>
  );
};

export default PurchaseFormPage;
