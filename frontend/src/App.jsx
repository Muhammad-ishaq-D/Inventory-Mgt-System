import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { Layout, ProtectedRoute, Dashboard, LoginForm } from './modules';
import RoleBasedRoute from './components/RoleBasedRoute';
import Login from './pages/Login';
import Signup from './pages/Signup';
import Products from './pages/Products';
import Warehouses from './pages/Warehouses';
import Sales from './pages/Sales';
import Purchases from './pages/Purchases';
import Reports from './pages/Reports';
import Users from './pages/Users';
import Settings from './pages/Settings';

function AppRoutes() {
  const { user } = useAuth();

  return (
    <Routes>
       {/* ✅ Login route */}
      <Route 
        path="/login" 
        element={user ? <Navigate to="/" replace /> : <Login />} 
      />

      {/* ✅ Signup route */}
      <Route 
        path="/signup" 
        element={user ? <Navigate to="/" replace /> : <Signup />} 
      />

      {/* ✅ Protected routes */}
      <Route 
        path="/" 
        element={
          <ProtectedRoute>
            <Layout />
          </ProtectedRoute>
        } 
      >
        <Route index element={<Dashboard />} />
        <Route path="products" element={<Products />} />
        <Route path="products/new" element={<Products />} />
        <Route path="products/:id/edit" element={<Products />} />
        <Route path="warehouses" element={<Warehouses />} />
        <Route path="warehouses/new" element={<Warehouses />} />
        <Route path="sales" element={<Sales />} />
        <Route path="sales/new" element={<Sales />} />
        <Route path="purchases" element={<Purchases />} />
        <Route path="purchases/new" element={<Purchases />} />
        <Route path="reports" element={<Reports />} />
        <Route 
          path="users" 
          element={
            <RoleBasedRoute allowedRoles={['admin']}>
              <Users />
            </RoleBasedRoute>
          } 
        />
        <Route 
          path="settings" 
          element={
            <RoleBasedRoute allowedRoles={['admin']}>
              <Settings />
            </RoleBasedRoute>
          } 
        />
      <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}

function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="App">
          <AppRoutes />
          <Toaster 
            position="top-right"
            toastOptions={{
              duration: 4000,
              style: {
                background: '#363636',
                color: '#fff',
              },
              success: {
                duration: 3000,
                iconTheme: {
                  primary: '#4ade80',
                  secondary: '#fff',
                },
              },
              error: {
                duration: 5000,
                iconTheme: {
                  primary: '#ef4444',
                  secondary: '#fff',
                },
              },
            }}
          />
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;
