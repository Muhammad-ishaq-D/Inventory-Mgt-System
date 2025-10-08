import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import {
  LayoutDashboard,
  Package,
  Warehouse,
  ShoppingCart,
  Truck,
  BarChart3,
  Settings,
  LogOut,
  Users,
  FileText,
  Activity
} from 'lucide-react';

const Sidebar = () => {
  const { user, logout } = useAuth();

  const getNavigationItems = () => {
    const baseItems = [
      { name: 'Dashboard', href: '/', icon: LayoutDashboard },
      { name: 'Products', href: '/products', icon: Package },
      { name: 'Warehouses', href: '/warehouses', icon: Warehouse },
    ];

    // Add role-specific items
    if (user?.role === 'admin' || user?.role === 'manager') {
      baseItems.push(
        { name: 'Purchases', href: '/purchases', icon: ShoppingCart },
        { name: 'Sales', href: '/sales', icon: Truck },
        { name: 'Reports', href: '/reports', icon: BarChart3 }
      );
    }

    if (user?.role === 'employee') {
      baseItems.push(
        { name: 'My Tasks', href: '/tasks', icon: Activity },
        { name: 'Inventory', href: '/inventory', icon: Package }
      );
    }

    // Add admin-only routes
    if (user?.role === 'admin') {
      baseItems.push(
        { name: 'Users', href: '/users', icon: Users },
        { name: 'Settings', href: '/settings', icon: Settings }
      );
    }

    return baseItems;
  };

  const navigation = getNavigationItems();

  return (
    <div className="hidden lg:fixed lg:inset-y-0 lg:z-50 lg:flex lg:w-64 lg:flex-col">
      <div className="flex grow flex-col gap-y-5 overflow-y-auto bg-white px-6 pb-4 shadow-lg">
        {/* Logo Section */}
        <div className="flex h-16 shrink-0 items-center">
          <div className="flex items-center">
            <div className="h-10 w-10 rounded-lg bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center shadow-md">
              <Package className="h-6 w-6 text-white" />
            </div>
            <div className="ml-3">
              <span className="text-xl font-bold text-gray-900">Inventory</span>
              <p className="text-xs text-gray-500 font-medium">Management</p>
            </div>
          </div>
        </div>
        
        <nav className="flex flex-1 flex-col">
          <ul role="list" className="flex flex-1 flex-col gap-y-7">
            <li>
              <ul role="list" className="-mx-2 space-y-1">
                {navigation.map((item) => (
                  <li key={item.name}>
                    <NavLink
                      to={item.href}
                      className={({ isActive }) =>
                        `group flex gap-x-3 rounded-md p-2 text-sm leading-6 font-semibold ${
                          isActive
                            ? 'bg-primary-50 text-primary-600'
                            : 'text-gray-700 hover:text-primary-600 hover:bg-gray-50'
                        }`
                      }
                    >
                      <item.icon
                        className="h-6 w-6 shrink-0"
                        aria-hidden="true"
                      />
                      {item.name}
                    </NavLink>
                  </li>
                ))}
              </ul>
            </li>
            <li className="mt-auto">
              <div className="border-t border-gray-200 pt-4">
                <button
                  onClick={logout}
                  className="group flex gap-x-3 rounded-md p-2 text-sm leading-6 font-semibold text-gray-700 hover:text-red-600 hover:bg-red-50 w-full transition-colors"
                >
                  <LogOut className="h-6 w-6 shrink-0" aria-hidden="true" />
                  Logout
                </button>
              </div>
            </li>
          </ul>
        </nav>
      </div>
    </div>
  );
};

export default Sidebar;
