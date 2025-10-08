import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
  Package,
  Users,
  Warehouse,
  Truck,
  BarChart3,
  TrendingUp,
  TrendingDown,
  AlertTriangle,
  DollarSign,
  Activity,
} from "lucide-react";
import api from "../../services/api"; // ✅ Ensure this is your correct axios instance

const AdminDashboard = () => {
  const [stats, setStats] = useState({
    totalProducts: 0,
    totalUsers: 0,
    totalWarehouses: 0,
    totalSales: 0,
    totalPurchases: 0,
    lowStockProducts: 0,
    monthlyRevenue: 0,
    monthlyGrowth: 0,
  });

  const [warehouseData, setWarehouseData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const normalizeArray = (data, keys = []) => {
    if (Array.isArray(data)) return data;
    for (const key of keys) {
      if (Array.isArray(data[key])) return data[key];
    }
    return [];
  };

  const fetchDashboardData = async () => {
    try {
      setLoading(true);

      const [productsRes, usersRes, warehousesRes, salesRes, purchasesRes] =
        await Promise.all([
          api.get("/products"),
          api.get("/users"),
          api.get("/warehouses"),
          api.get("/sales/orders"),
          api.get("/purchases"),
        ]);

      console.log("🔍 Responses:", {
        products: productsRes.data,
        users: usersRes.data,
        warehouses: warehousesRes.data,
        sales: salesRes.data,
        purchases: purchasesRes.data,
      });

      const products = normalizeArray(productsRes.data, ["products"]);
      const users = normalizeArray(usersRes.data, ["users"]);
      const warehouses = normalizeArray(warehousesRes.data, ["warehouses"]);
      const sales = normalizeArray(salesRes.data, ["sales", "orders"]);
      const purchases = normalizeArray(purchasesRes.data, ["purchases"]);

      const lowStockProducts = products.filter(
        (p) => p.currentStock <= 5
      ).length;

      const monthlyRevenue = sales.reduce(
        (sum, sale) => sum + (sale.totalAmount || 0),
        0
      );

      setStats({
        totalProducts: products.length,
        totalUsers: users.length,
        totalWarehouses: warehouses.length,
        totalSales: sales.length,
        totalPurchases: purchases.length,
        lowStockProducts,
        monthlyRevenue,
        monthlyGrowth: 12.5,
      });

      if (warehouses.length > 0) {
        const warehouseId = warehouses[0]._id || warehouses[0].id;
        if (warehouseId) {
          const warehouseDetail = await api.get(`/warehouses/${warehouseId}`);
          setWarehouseData(warehouseDetail.data);
        }
      }
    } catch (error) {
      console.error("❌ Error fetching dashboard data:", error);
    } finally {
      setLoading(false);
    }
  };

  const statCards = [
    {
      title: "Total Products",
      value: stats.totalProducts,
      icon: Package,
      color: "blue",
      change: "+12%",
      changeType: "positive",
    },
    {
      title: "Total Users",
      value: stats.totalUsers,
      icon: Users,
      color: "green",
      change: "+8%",
      changeType: "positive",
    },
    {
      title: "Warehouses",
      value: stats.totalWarehouses,
      icon: Warehouse,
      color: "purple",
      change: "+2",
      changeType: "positive",
    },
    {
      title: "Low Stock Alert",
      value: stats.lowStockProducts,
      icon: AlertTriangle,
      color: "red",
      change: "-3",
      changeType: "negative",
    },
    {
      title: "Monthly Revenue",
      value: `PKR ${stats.monthlyRevenue.toLocaleString()}`,
      icon: DollarSign,
      color: "emerald",
      change: `+${stats.monthlyGrowth}%`,
      changeType: "positive",
    },
    {
      title: "Total Sales",
      value: stats.totalSales,
      icon: Truck,
      color: "indigo",
      change: "+15%",
      changeType: "positive",
    },
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Admin Dashboard</h1>
          <p className="text-gray-600 mt-2">
            Complete system overview and management
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <div className="h-2 w-2 bg-green-500 rounded-full animate-pulse"></div>
          <span className="text-sm text-gray-600">System Online</span>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {statCards.map((stat, index) => (
          <motion.div
            key={stat.title}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100 hover:shadow-xl transition-all duration-300"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">
                  {stat.title}
                </p>
                <p className="text-3xl font-bold text-gray-900 mt-2">
                  {stat.value}
                </p>
                <div className="flex items-center mt-2">
                  {stat.changeType === "positive" ? (
                    <TrendingUp className="h-4 w-4 text-green-500 mr-1" />
                  ) : (
                    <TrendingDown className="h-4 w-4 text-red-500 mr-1" />
                  )}
                  <span
                    className={`text-sm font-medium ${
                      stat.changeType === "positive"
                        ? "text-green-600"
                        : "text-red-600"
                    }`}
                  >
                    {stat.change}
                  </span>
                </div>
              </div>
              <div className={`p-3 rounded-xl bg-${stat.color}-100`}>
                <stat.icon className={`h-8 w-8 text-${stat.color}-600`} />
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Warehouse Details */}
      {warehouseData && (
        <div className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100">
          <h3 className="text-xl font-semibold text-gray-900 mb-4">
            Warehouse Details
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-gray-700">
            <p>
              <strong>Name:</strong> {warehouseData.name}
            </p>
            <p>
              <strong>Location:</strong> {warehouseData.location}
            </p>
            <p>
              <strong>Manager:</strong> {warehouseData.managerName || "N/A"}
            </p>
            <p>
              <strong>Total Stock:</strong> {warehouseData.totalStock || 0}
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
