const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const StockAlert = sequelize.define('StockAlert', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  productId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'Products',
      key: 'id'
    }
  },
  warehouseId: {
    type: DataTypes.INTEGER,
    allowNull: true,
    references: {
      model: 'Warehouses',
      key: 'id'
    }
  },
  currentStock: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 0
  },
  dailyAvailability: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 0
  },
  weeklyAvailability: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 0
  },
  monthlyAvailability: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 0
  },
  alertLevel: {
    type: DataTypes.ENUM('Green', 'Yellow', 'Red'),
    allowNull: false,
    defaultValue: 'Green'
  },
  alertReason: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  lastUpdated: {
    type: DataTypes.DATE,
    allowNull: false,
    defaultValue: DataTypes.NOW
  }
}, {
  timestamps: true,
  createdAt: 'createdDateTime',
  updatedAt: 'updatedDateTime'
});

module.exports = StockAlert;
