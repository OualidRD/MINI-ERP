import React, { useState, useEffect } from 'react';
import { Routes, Route } from 'react-router-dom';
import { authAPI, leadsAPI, claimsAPI } from '../../utils/api';
import toast from 'react-hot-toast';

export default function SupervisorDashboard() {
  const [operators, setOperators] = useState([]);
  const [claims, setClaimsData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [userId, setUserId] = useState(null);

  useEffect(() => {
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    setUserId(user.id);
    fetchData(user.id);
  }, []);

  const fetchData = async (supervisorId) => {
    try {
      const [operatorRes, claimsRes] = await Promise.all([
        authAPI.getSupervisorOperators(supervisorId),
        claimsAPI.getAllClaims(),
      ]);
      
      setOperators(operatorRes.data);
      setClaimsData(claimsRes.data);
      setLoading(false);
    } catch (error) {
      toast.error('Failed to fetch data');
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="p-8">Loading...</div>;
  }

  return (
    <Routes>
      <Route
        path="/"
        element={
          <div>
            <h1 className="text-3xl font-bold mb-6">Supervisor Dashboard</h1>
            
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Operators */}
              <div className="card">
                <h2 className="text-xl font-semibold mb-4">Your Team ({operators.length})</h2>
                <div className="space-y-2">
                  {operators.map((op) => (
                    <div key={op.id} className="p-3 border rounded-lg">
                      <p className="font-medium">{op.fullName}</p>
                      <p className="text-sm text-gray-500">{op.email}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Claims Overview */}
              <div className="card">
                <h2 className="text-xl font-semibold mb-4">Claims Overview</h2>
                <div className="space-y-2">
                  <div className="flex justify-between p-2 bg-gray-50 rounded">
                    <span>Submitted:</span>
                    <strong>{claims.filter(c => c.status === 'submitted').length}</strong>
                  </div>
                  <div className="flex justify-between p-2 bg-gray-50 rounded">
                    <span>In Review:</span>
                    <strong>{claims.filter(c => c.status === 'in_review').length}</strong>
                  </div>
                  <div className="flex justify-between p-2 bg-gray-50 rounded">
                    <span>Resolved:</span>
                    <strong>{claims.filter(c => c.status === 'resolved').length}</strong>
                  </div>
                </div>
              </div>
            </div>
          </div>
        }
      />
      
      <Route
        path="/leads"
        element={
          <div>
            <h1 className="text-3xl font-bold mb-6">Team Leads</h1>
            <div className="card">
              <p className="text-gray-600">View leads assigned to your team members</p>
            </div>
          </div>
        }
      />
      
      <Route
        path="/claims"
        element={
          <div>
            <h1 className="text-3xl font-bold mb-6">Team Claims</h1>
            <div className="card overflow-x-auto">
              <table className="table">
                <thead>
                  <tr>
                    <th>Title</th>
                    <th>Status</th>
                    <th>Assigned To</th>
                  </tr>
                </thead>
                <tbody>
                  {claims.map((claim) => (
                    <tr key={claim.id}>
                      <td>{claim.title}</td>
                      <td>
                        <span className={`badge ${
                          claim.status === 'resolved' ? 'badge-success' :
                          claim.status === 'in_review' ? 'badge-warning' :
                          'badge-info'
                        }`}>
                          {claim.status}
                        </span>
                      </td>
                      <td>{claim.assignedToId || 'Unassigned'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        }
      />
    </Routes>
  );
}
