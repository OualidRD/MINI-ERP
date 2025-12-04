import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';
import Layout from './components/Layout';
import ProtectedRoute from './components/ProtectedRoute';

// Pages
import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';

// Admin pages
import AdminUsersPage from './pages/admin/UsersPage';
import AdminLeadsPage from './pages/admin/LeadsPage';
import AdminClientsPage from './pages/admin/ClientsPage';
import AdminProductsPage from './pages/admin/ProductsPage';
import AdminClaimsPage from './pages/admin/ClaimsPage';
import AdminAnalyticsPage from './pages/admin/AnalyticsPage';

// Supervisor pages
import SupervisorDashboard from './pages/supervisor/DashboardPage';

// Operator pages
import OperatorDashboard from './pages/operator/DashboardPage';

// Client pages
import ClientPortal from './pages/client/PortalPage';

export default function App() {
  return (
    <Router>
      <AuthProvider>
        <Toaster position="top-right" />
        <Routes>
          {/* Public Routes */}
          <Route path="/login" element={<LoginPage />} />

          {/* Protected Routes */}
          <Route
            path="/*"
            element={
              <ProtectedRoute>
                <Layout>
                  <Routes>
                    {/* Dashboard */}
                    <Route path="/" element={<DashboardPage />} />

                    {/* Admin Routes */}
                    <Route
                      path="/admin/users"
                      element={
                        <ProtectedRoute requiredRoles={['admin']}>
                          <AdminUsersPage />
                        </ProtectedRoute>
                      }
                    />
                    <Route
                      path="/admin/leads"
                      element={
                        <ProtectedRoute requiredRoles={['admin']}>
                          <AdminLeadsPage />
                        </ProtectedRoute>
                      }
                    />
                    <Route
                      path="/admin/clients"
                      element={
                        <ProtectedRoute requiredRoles={['admin']}>
                          <AdminClientsPage />
                        </ProtectedRoute>
                      }
                    />
                    <Route
                      path="/admin/products"
                      element={
                        <ProtectedRoute requiredRoles={['admin']}>
                          <AdminProductsPage />
                        </ProtectedRoute>
                      }
                    />
                    <Route
                      path="/admin/claims"
                      element={
                        <ProtectedRoute requiredRoles={['admin']}>
                          <AdminClaimsPage />
                        </ProtectedRoute>
                      }
                    />
                    <Route
                      path="/admin/analytics"
                      element={
                        <ProtectedRoute requiredRoles={['admin']}>
                          <AdminAnalyticsPage />
                        </ProtectedRoute>
                      }
                    />

                    {/* Supervisor Routes */}
                    <Route
                      path="/supervisor/*"
                      element={
                        <ProtectedRoute requiredRoles={['supervisor']}>
                          <SupervisorDashboard />
                        </ProtectedRoute>
                      }
                    />

                    {/* Operator Routes */}
                    <Route
                      path="/operator/*"
                      element={
                        <ProtectedRoute requiredRoles={['operator']}>
                          <OperatorDashboard />
                        </ProtectedRoute>
                      }
                    />

                    {/* Client Routes */}
                    <Route
                      path="/client/*"
                      element={
                        <ProtectedRoute requiredRoles={['client']}>
                          <ClientPortal />
                        </ProtectedRoute>
                      }
                    />

                    {/* Catch-all */}
                    <Route path="*" element={<Navigate to="/" />} />
                  </Routes>
                </Layout>
              </ProtectedRoute>
            }
          />
        </Routes>
      </AuthProvider>
    </Router>
  );
}
