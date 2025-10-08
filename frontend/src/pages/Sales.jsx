import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Truck, Plus, TrendingUp } from 'lucide-react';
import CenteredLoader from '../components/CenteredLoader';
import { useLocation, useNavigate } from 'react-router-dom';
import SalesFormPage from './forms/SalesFormPage';

const Sales = () => {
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
    return <CenteredLoader message="Loading sales..." size="large" />;
  }

  const isNew = location.pathname === '/sales/new';
  if (isNew) {
    return (
      <div className="max-w-3xl mx-auto">
        <div className="mb-6">
          <button onClick={() => navigate('/sales')} className="text-gray-600 hover:text-gray-800 flex items-center">
            <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
            Back to Sales
          </button>
        </div>
        <SalesFormPage onSuccess={() => navigate('/sales')} />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Sales Orders</h1>
          <p className="text-gray-600">Manage your sales and orders</p>
        </div>
        <button className="btn-primary flex items-center" onClick={() => navigate('/sales/new')}>
          <Plus className="h-4 w-4 mr-2" />
          New Sales Order
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="card p-6"
        >
          <div className="flex items-center">
            <div className="p-3 bg-green-500 rounded-lg mr-4">
              <Truck className="h-6 w-6 text-white" />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-600">Total Sales</p>
              <p className="text-2xl font-bold text-gray-900">15</p>
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="card p-6"
        >
          <div className="flex items-center">
            <div className="p-3 bg-blue-500 rounded-lg mr-4">
              <TrendingUp className="h-6 w-6 text-white" />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-600">Delivered</p>
              <p className="text-2xl font-bold text-gray-900">10</p>
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="card p-6"
        >
          <div className="flex items-center">
            <div className="p-3 bg-red-500 rounded-lg mr-4">
              <TrendingUp className="h-6 w-6 text-white" />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-600">Returns</p>
              <p className="text-2xl font-bold text-gray-900">5</p>
            </div>
          </div>
        </motion.div>
      </div>

      <div className="card p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Sales Management</h2>
        <p className="text-gray-600">Sales management features are coming soon. This will include:</p>
        <ul className="list-disc list-inside text-gray-600 mt-2 space-y-1">
          <li>Create new sales orders</li>
          <li>Track order status</li>
          <li>Process deliveries</li>
          <li>Handle returns</li>
          <li>Sales analytics and reports</li>
        </ul>
      </div>
    </div>
  );
};

export default Sales;
