import React, { useState } from 'react';
import { Building2, Save, Loader2 } from 'lucide-react';
import api from '../../services/api';

const WarehouseFormPage = ({ onSuccess }) => {
  const [formData, setFormData] = useState({
    name: '',
    address: '',
    capacity: '',
    description: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      if (!formData.name || !formData.capacity) {
        throw new Error('Please fill required fields');
      }
      await api.post('/warehouses', formData);
      onSuccess?.();
    } catch (err) {
      setError(err.response?.data?.error || err.message || 'Failed to create warehouse');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-2xl shadow-lg p-8">
      <div className="flex items-center mb-6">
        <Building2 className="h-7 w-7 text-blue-600 mr-2" />
        <h2 className="text-2xl font-bold text-gray-900">Add New Warehouse</h2>
      </div>

      {error && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700">{error}</div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Name *</label>
            <input name="name" className="input-field" placeholder="Central Warehouse" value={formData.name} onChange={handleChange} />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Capacity (items) *</label>
            <input type="number" name="capacity" className="input-field" placeholder="1000" value={formData.capacity} onChange={handleChange} />
          </div>
          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-2">Address</label>
            <input name="address" className="input-field" placeholder="Street, City" value={formData.address} onChange={handleChange} />
          </div>
          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
            <textarea name="description" rows={3} className="input-field" placeholder="Optional" value={formData.description} onChange={handleChange} />
          </div>
        </div>

        <div className="flex justify-end">
          <button type="submit" className="btn-primary" disabled={loading}>
            {loading ? (<><Loader2 className="h-4 w-4 mr-2 animate-spin" /> Saving...</>) : (<><Save className="h-4 w-4 mr-2" /> Save Warehouse</>)}
          </button>
        </div>
      </form>
    </div>
  );
};

export default WarehouseFormPage;
