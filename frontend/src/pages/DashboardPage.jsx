import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { claimsAPI, leadsAPI, clientsAPI, productsAPI } from '../utils/api';

export default function DashboardPage() {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    totalLeads: 0,
    totalClients: 0,
    totalClaims: 0,
    totalProducts: 0,
  });

  useEffect(() => {
    const fetchStats = async () => {
      try {
        if (user.role === 'admin') {
          const [leads, clients, claims, products] = await Promise.all([
            leadsAPI.getAllLeads(),
            clientsAPI.getAllClients(),
            claimsAPI.getAllClaims(),
            productsAPI.getAllProducts(),
          ]);
          
          setStats({
            totalLeads: leads.data.length,
            totalClients: clients.data.length,
            totalClaims: claims.data.length,
            totalProducts: products.data.length,
          });
        }
      } catch (error) {
        console.error('Error fetching stats:', error);
      }
    };

    fetchStats();
  }, [user.role]);

  return (
    <div>
      <h1 className="text-3xl font-bold mb-8">Dashboard</h1>
      
      {user.role === 'admin' && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="card bg-gradient-to-br from-blue-50 to-blue-100">
            <div className="text-3xl font-bold text-blue-600">{stats.totalLeads}</div>
            <div className="text-gray-600 mt-2">Total Leads</div>
          </div>
          
          <div className="card bg-gradient-to-br from-green-50 to-green-100">
            <div className="text-3xl font-bold text-green-600">{stats.totalClients}</div>
            <div className="text-gray-600 mt-2">Total Clients</div>
          </div>
          
          <div className="card bg-gradient-to-br from-red-50 to-red-100">
            <div className="text-3xl font-bold text-red-600">{stats.totalClaims}</div>
            <div className="text-gray-600 mt-2">Total Claims</div>
          </div>
          
          <div className="card bg-gradient-to-br from-purple-50 to-purple-100">
            <div className="text-3xl font-bold text-purple-600">{stats.totalProducts}</div>
            <div className="text-gray-600 mt-2">Total Products</div>
          </div>
        </div>
      )}

      {user.role === 'supervisor' && (
        <div className="card">
          <h2 className="text-xl font-semibold mb-4">Your Team Overview</h2>
          <p className="text-gray-600">View and manage your assigned operators and their claims</p>
        </div>
      )}

      {user.role === 'operator' && (
        <div className="card">
          <h2 className="text-xl font-semibold mb-4">Your Workload</h2>
          <p className="text-gray-600">View your assigned leads and claims</p>
        </div>
      )}

      {user.role === 'client' && (
        <div className="card">
          <h2 className="text-xl font-semibold mb-4">Client Portal</h2>
          <p className="text-gray-600">Manage your claims and view assigned products</p>
        </div>
      )}
    </div>
  );
}
