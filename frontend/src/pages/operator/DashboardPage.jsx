import React, { useState, useEffect } from 'react';
import { Routes, Route } from 'react-router-dom';
import { leadsAPI, claimsAPI } from '../../utils/api';
import toast from 'react-hot-toast';

export default function OperatorDashboard() {
  const [leads, setLeads] = useState([]);
  const [claims, setClaimsData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [userId, setUserId] = useState(null);

  useEffect(() => {
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    setUserId(user.id);
    fetchData(user.id);
  }, []);

  const fetchData = async (operatorId) => {
    try {
      const [leadsRes, claimsRes] = await Promise.all([
        leadsAPI.getByOperator(operatorId),
        claimsAPI.getByAssignee(operatorId),
      ]);
      
      setLeads(leadsRes.data);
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
            <h1 className="text-3xl font-bold mb-6">Your Workload</h1>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="card bg-gradient-to-br from-blue-50 to-blue-100">
                <div className="text-2xl font-bold text-blue-600">{leads.length}</div>
                <div className="text-gray-600">Assigned Leads</div>
              </div>
              
              <div className="card bg-gradient-to-br from-red-50 to-red-100">
                <div className="text-2xl font-bold text-red-600">{claims.length}</div>
                <div className="text-gray-600">Assigned Claims</div>
              </div>

              <div className="card bg-gradient-to-br from-green-50 to-green-100">
                <div className="text-2xl font-bold text-green-600">
                  {claims.filter(c => c.status === 'resolved').length}
                </div>
                <div className="text-gray-600">Resolved</div>
              </div>
            </div>
          </div>
        }
      />
      
      <Route
        path="/leads"
        element={
          <div>
            <h1 className="text-3xl font-bold mb-6">My Leads</h1>
            <div className="card overflow-x-auto">
              <table className="table">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Company</th>
                    <th>Status</th>
                    <th>Value</th>
                  </tr>
                </thead>
                <tbody>
                  {leads.map((lead) => (
                    <tr key={lead.id}>
                      <td>{lead.name}</td>
                      <td>{lead.email}</td>
                      <td>{lead.company || '-'}</td>
                      <td>
                        <span className="badge badge-info">{lead.status}</span>
                      </td>
                      <td>${lead.estimatedValue || '0'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        }
      />
      
      <Route
        path="/claims"
        element={
          <div>
            <h1 className="text-3xl font-bold mb-6">My Claims</h1>
            <div className="card overflow-x-auto">
              <table className="table">
                <thead>
                  <tr>
                    <th>Title</th>
                    <th>Description</th>
                    <th>Status</th>
                    <th>Submitted</th>
                  </tr>
                </thead>
                <tbody>
                  {claims.map((claim) => (
                    <tr key={claim.id}>
                      <td className="font-medium">{claim.title}</td>
                      <td>{claim.description.substring(0, 50)}...</td>
                      <td>
                        <span className={`badge ${
                          claim.status === 'resolved' ? 'badge-success' :
                          claim.status === 'in_review' ? 'badge-warning' :
                          'badge-info'
                        }`}>
                          {claim.status}
                        </span>
                      </td>
                      <td>{new Date(claim.submittedAt).toLocaleDateString()}</td>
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
