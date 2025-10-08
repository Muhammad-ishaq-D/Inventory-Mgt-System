import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Warehouse, Plus } from 'lucide-react';
import CenteredLoader from '../components/CenteredLoader';
import { useLocation, useNavigate } from 'react-router-dom';
import WarehouseFormPage from './forms/WarehouseFormPage';

const Warehouses = () => {
  const [loading, setLoading] = useState(true);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    // Simulate loading
    const timer = setTimeout(() => {
      setLoading(false);
    }, 1000);
    return () => clearTimeout(timer);
  }, []);

  if (loading) {
    return <CenteredLoader message="Loading warehouses..." size="large" />;
  }

  const isNew = location.pathname === '/warehouses/new';
  if (isNew) {
    return (
      <div className="max-w-3xl mx-auto">
        <div className="mb-6">
          <button onClick={() => navigate('/warehouses')} className="text-gray-600 hover:text-gray-800 flex items-center">
            <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
            Back to Warehouses
          </button>
        </div>
        <WarehouseFormPage onSuccess={() => navigate('/warehouses')} />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Warehouses</h1>
          <p className="text-gray-600">Manage your warehouse locations</p>
        </div>
        <button className="btn-primary flex items-center" onClick={() => navigate('/warehouses/new')}>
          <Plus className="h-4 w-4 mr-2" />
          Add Warehouse
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="card p-6"
        >
          <div className="flex items-center mb-4">
            <Warehouse className="h-8 w-8 text-primary-600 mr-3" />
            <div>
              <h3 className="font-semibold text-gray-900">Central Warehouse</h3>
              <p className="text-sm text-gray-500">Main storage facility</p>
            </div>
          </div>
          <div className="space-y-2">
            <div className="flex justify-between">
              <span className="text-gray-600">Capacity:</span>
              <span className="font-medium">1000 items</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Current Usage:</span>
              <span className="font-medium">170 items</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Utilization:</span>
              <span className="font-medium text-green-600">17%</span>
            </div>
          </div>
        </motion.div>
      </div>

      <div className="card p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Warehouse Management</h2>
        <p className="text-gray-600">Warehouse management features are coming soon. This will include:</p>
        <ul className="list-disc list-inside text-gray-600 mt-2 space-y-1">
          <li>Add new warehouses</li>
          <li>Edit warehouse details</li>
          <li>View stock by warehouse</li>
          <li>Transfer stock between warehouses</li>
          <li>Warehouse capacity management</li>
        </ul>
      </div>
    </div>
  );
};

export default Warehouses;