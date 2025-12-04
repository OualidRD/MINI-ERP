import React, { useState, useEffect } from 'react';
import { leadsAPI, authAPI } from '../../utils/api';
import toast from 'react-hot-toast';

export default function AdminLeadsPage() {
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [operators, setOperators] = useState([]);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    company: '',
    source: '',
    estimatedValue: '',
  });

  useEffect(() => {
    fetchLeads();
    fetchOperators();
  }, []);

  const fetchLeads = async () => {
    try {
      const response = await leadsAPI.getAllLeads();
      setLeads(response.data);
      setLoading(false);
    } catch (error) {
      toast.error('Failed to fetch leads');
      setLoading(false);
    }
  };

  const fetchOperators = async () => {
    try {
      const response = await authAPI.getAllUsers();
      setOperators(response.data.filter(u => u.role === 'operator'));
    } catch (error) {
      console.error('Failed to fetch operators');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await leadsAPI.createLead(formData);
      toast.success('Lead created successfully');
      setFormData({ name: '', email: '', phone: '', company: '', source: '', estimatedValue: '' });
      setShowForm(false);
      fetchLeads();
    } catch (error) {
      toast.error(error.response?.data?.error || 'Failed to create lead');
    }
  };

  const handleConvertToClient = async (leadId) => {
    if (confirm('Convert this lead to client?')) {
      try {
        await leadsAPI.convertLeadToClient(leadId, {});
        toast.success('Lead converted to client');
        fetchLeads();
      } catch (error) {
        toast.error('Failed to convert lead');
      }
    }
  };

  const handleDeleteLead = async (leadId) => {
    if (confirm('Delete this lead?')) {
      try {
        await leadsAPI.deleteLead(leadId);
        toast.success('Lead deleted');
        fetchLeads();
      } catch (error) {
        toast.error('Failed to delete lead');
      }
    }
  };

  const getStatusColor = (status) => {
    const colors = {
      new: 'badge-info',
      contacted: 'badge-warning',
      qualified: 'badge-info',
      proposal: 'badge-warning',
      converted: 'badge-success',
      lost: 'badge-danger',
    };
    return colors[status] || 'badge-info';
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">Leads Management</h1>
        <button onClick={() => setShowForm(!showForm)} className="btn-primary">
          {showForm ? 'Cancel' : 'Create Lead'}
        </button>
      </div>

      {showForm && (
        <div className="card mb-6">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <input
                type="text"
                placeholder="Name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="input"
                required
              />
              <input
                type="email"
                placeholder="Email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                className="input"
                required
              />
              <input
                type="tel"
                placeholder="Phone"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                className="input"
              />
              <input
                type="text"
                placeholder="Company"
                value={formData.company}
                onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                className="input"
              />
              <input
                type="text"
                placeholder="Source"
                value={formData.source}
                onChange={(e) => setFormData({ ...formData, source: e.target.value })}
                className="input"
              />
              <input
                type="number"
                placeholder="Estimated Value"
                value={formData.estimatedValue}
                onChange={(e) => setFormData({ ...formData, estimatedValue: e.target.value })}
                className="input"
              />
            </div>
            <button type="submit" className="btn-primary">Create Lead</button>
          </form>
        </div>
      )}

      {loading ? (
        <div className="text-center py-8">Loading...</div>
      ) : (
        <div className="card overflow-x-auto">
          <table className="table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Company</th>
                <th>Status</th>
                <th>Value</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {leads.map((lead) => (
                <tr key={lead.id}>
                  <td>{lead.name}</td>
                  <td>{lead.email}</td>
                  <td>{lead.company || '-'}</td>
                  <td>
                    <span className={`badge ${getStatusColor(lead.status)}`}>
                      {lead.status}
                    </span>
                  </td>
                  <td>${lead.estimatedValue || '0'}</td>
                  <td>
                    <button
                      onClick={() => handleConvertToClient(lead.id)}
                      className="text-green-600 hover:underline mr-2 text-sm"
                    >
                      Convert
                    </button>
                    <button
                      onClick={() => handleDeleteLead(lead.id)}
                      className="text-red-600 hover:underline text-sm"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
