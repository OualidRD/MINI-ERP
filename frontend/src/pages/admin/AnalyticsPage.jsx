import React, { useState, useEffect } from 'react';
import { claimsAPI, leadsAPI, clientsAPI, productsAPI } from '../../utils/api';
import { BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

export default function AdminAnalyticsPage() {
  const [analytics, setAnalytics] = useState({
    claimsData: [],
    leadsData: [],
    clientsData: [],
    productsData: [],
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAnalytics();
  }, []);

  const fetchAnalytics = async () => {
    try {
      const [claims, leads, clients, products] = await Promise.all([
        claimsAPI.getAllClaims(),
        leadsAPI.getAllLeads(),
        clientsAPI.getAllClients(),
        productsAPI.getAllProducts(),
      ]);

      // Process claims by status
      const claimsByStatus = {
        submitted: claims.data.filter(c => c.status === 'submitted').length,
        in_review: claims.data.filter(c => c.status === 'in_review').length,
        resolved: claims.data.filter(c => c.status === 'resolved').length,
      };

      // Process leads by status
      const leadsByStatus = {
        new: leads.data.filter(l => l.status === 'new').length,
        contacted: leads.data.filter(l => l.status === 'contacted').length,
        qualified: leads.data.filter(l => l.status === 'qualified').length,
        proposal: leads.data.filter(l => l.status === 'proposal').length,
        converted: leads.data.filter(l => l.status === 'converted').length,
      };

      // Income per client
      const incomeData = clients.data
        .map(c => ({ name: c.name, income: parseFloat(c.totalIncome) }))
        .sort((a, b) => b.income - a.income)
        .slice(0, 10);

      // Revenue by product type
      const productTypes = {};
      products.data.forEach(p => {
        if (!productTypes[p.type]) productTypes[p.type] = 0;
        productTypes[p.type]++;
      });

      const productData = Object.entries(productTypes).map(([type, count]) => ({
        name: type,
        value: count,
      }));

      setAnalytics({
        claimsByStatus: Object.entries(claimsByStatus).map(([name, value]) => ({ name, value })),
        leadsByStatus: Object.entries(leadsByStatus).map(([name, value]) => ({ name, value })),
        incomeData,
        productData,
        totalClients: clients.data.length,
        totalLeads: leads.data.length,
        totalClaims: claims.data.length,
        totalProducts: products.data.length,
      });
      setLoading(false);
    } catch (error) {
      console.error('Failed to fetch analytics');
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="text-center py-8">Loading analytics...</div>;
  }

  const COLORS = ['#3B82F6', '#10B981', '#EF4444', '#F59E0B', '#8B5CF6'];

  return (
    <div>
      <h1 className="text-3xl font-bold mb-6">Analytics Dashboard</h1>

      {/* KPIs */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <div className="card bg-gradient-to-br from-blue-50 to-blue-100">
          <div className="text-2xl font-bold text-blue-600">{analytics.totalLeads}</div>
          <div className="text-gray-600 text-sm">Total Leads</div>
        </div>
        <div className="card bg-gradient-to-br from-green-50 to-green-100">
          <div className="text-2xl font-bold text-green-600">{analytics.totalClients}</div>
          <div className="text-gray-600 text-sm">Total Clients</div>
        </div>
        <div className="card bg-gradient-to-br from-red-50 to-red-100">
          <div className="text-2xl font-bold text-red-600">{analytics.totalClaims}</div>
          <div className="text-gray-600 text-sm">Total Claims</div>
        </div>
        <div className="card bg-gradient-to-br from-purple-50 to-purple-100">
          <div className="text-2xl font-bold text-purple-600">{analytics.totalProducts}</div>
          <div className="text-gray-600 text-sm">Products/Services</div>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Claims by Status */}
        <div className="card">
          <h2 className="text-lg font-semibold mb-4">Claims by Status</h2>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={analytics.claimsByStatus}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="value" fill="#3B82F6" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Leads by Status */}
        <div className="card">
          <h2 className="text-lg font-semibold mb-4">Leads by Status</h2>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={analytics.leadsByStatus}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, value }) => `${name}: ${value}`}
                outerRadius={100}
                fill="#8884d8"
                dataKey="value"
              >
                {analytics.leadsByStatus.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Income per Client */}
        <div className="card lg:col-span-2">
          <h2 className="text-lg font-semibold mb-4">Top 10 Clients by Income</h2>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={analytics.incomeData} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis type="number" />
              <YAxis dataKey="name" type="category" width={150} />
              <Tooltip />
              <Bar dataKey="income" fill="#10B981" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Product Types */}
        <div className="card lg:col-span-2">
          <h2 className="text-lg font-semibold mb-4">Products by Type</h2>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={analytics.productData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, value }) => `${name}: ${value}`}
                outerRadius={100}
                fill="#8884d8"
                dataKey="value"
              >
                {analytics.productData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
