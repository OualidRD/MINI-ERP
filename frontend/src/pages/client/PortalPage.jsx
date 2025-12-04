import React, { useState, useEffect } from 'react';
import { Routes, Route } from 'react-router-dom';
import { claimsAPI, clientsAPI } from '../../utils/api';
import toast from 'react-hot-toast';

export default function ClientPortal() {
  const [userId, setUserId] = useState(null);
  const [userEmail, setUserEmail] = useState(null);

  useEffect(() => {
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    setUserId(user.id);
    setUserEmail(user.email);
  }, []);

  return (
    <Routes>
      <Route path="/" element={<ClientDashboard userId={userId} userEmail={userEmail} />} />
      <Route path="/claims" element={<ClientClaimsPage userId={userId} userEmail={userEmail} />} />
      <Route path="/products" element={<ClientProductsPage userId={userId} />} />
    </Routes>
  );
}

function ClientDashboard({ userId, userEmail }) {
  const [clientData, setClientData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await clientsAPI.getAllClients();
        const client = response.data.find(c => c.email === userEmail);
        if (client) {
          const clientDetails = await clientsAPI.getClientById(client.id);
          setClientData(clientDetails.data);
        } else {
          setError('No client profile found. Please contact an administrator.');
        }
        setLoading(false);
      } catch (error) {
        console.error('Failed to fetch client data:', error);
        setError('Failed to load your profile.');
        setLoading(false);
      }
    };

    if (userEmail) fetchData();
  }, [userEmail]);

  if (loading) {
    return (
      <div className="p-8 text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
        <p className="mt-4 text-gray-600">Loading...</p>
      </div>
    );
  }

  if (error || !clientData) {
    return (
      <div className="card p-8">
        <h1 className="text-3xl font-bold mb-4">Client Portal</h1>
        <div className="bg-yellow-50 border border-yellow-200 text-yellow-800 p-4 rounded">
          <p className="font-semibold">⚠️ Profile Not Found</p>
          <p className="text-sm mt-2">{error || 'Your client profile has not been created yet.'}</p>
          <p className="text-sm mt-2">Please contact an administrator to set up your profile.</p>
        </div>
      </div>
    );
  }

  return (
    <div>
      <h1 className="text-3xl font-bold mb-6">Welcome, {clientData.name}</h1>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="card bg-gradient-to-br from-blue-50 to-blue-100">
          <div className="text-sm text-gray-600">Email</div>
          <div className="font-medium">{clientData.email}</div>
        </div>
        
        <div className="card bg-gradient-to-br from-green-50 to-green-100">
          <div className="text-sm text-gray-600">Total Income</div>
          <div className="text-2xl font-bold text-green-600">${clientData.totalIncome || '0.00'}</div>
        </div>

        <div className="card bg-gradient-to-br from-purple-50 to-purple-100">
          <div className="text-sm text-gray-600">Assigned Products</div>
          <div className="text-2xl font-bold text-purple-600">
            {clientData.products ? clientData.products.length : 0}
          </div>
        </div>
      </div>
    </div>
  );
}

function ClientClaimsPage({ userId, userEmail }) {
  const [claims, setClaimsData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [clientId, setClientId] = useState(null);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
  });
  const [selectedFile, setSelectedFile] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const clientsRes = await clientsAPI.getAllClients();
        const client = clientsRes.data.find(c => c.email === userEmail);
        if (client) {
          setClientId(client.id);
          try {
            const claimsRes = await claimsAPI.getByClient(client.id);
            setClaimsData(claimsRes.data);
          } catch (err) {
            console.error('Failed to fetch claims:', err);
            setClaimsData([]);
          }
        } else {
          setError('Client profile not found');
        }
        setLoading(false);
      } catch (error) {
        console.error('Failed to fetch data:', error);
        setError('Failed to load your information');
        setLoading(false);
      }
    };

    if (userEmail) fetchData();
  }, [userEmail]);

  const handleCreateClaim = async (e) => {
    e.preventDefault();

    if (!clientId) {
      toast.error('Client information not found');
      return;
    }

    try {
      const claimRes = await claimsAPI.createClaim({
        clientId,
        title: formData.title,
        description: formData.description,
      });

      // Upload file if selected
      if (selectedFile) {
        await claimsAPI.uploadFile(claimRes.data.claim.id, selectedFile);
      }

      toast.success('Claim created successfully');
      setFormData({ title: '', description: '' });
      setSelectedFile(null);
      setShowCreateForm(false);

      // Refresh claims
      const updatedClaims = await claimsAPI.getByClient(clientId);
      setClaimsData(updatedClaims.data);
    } catch (error) {
      toast.error(error.response?.data?.error || 'Failed to create claim');
    }
  };

  if (loading) {
    return (
      <div className="p-8 text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
        <p className="mt-4 text-gray-600">Loading...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="card p-8">
        <h1 className="text-3xl font-bold mb-4">My Claims</h1>
        <div className="bg-yellow-50 border border-yellow-200 text-yellow-800 p-4 rounded">
          <p className="font-semibold">⚠️ Error</p>
          <p className="text-sm mt-2">{error}</p>
        </div>
      </div>
    );
  }

  if (!clientId) {
    return (
      <div className="card p-8">
        <h1 className="text-3xl font-bold mb-4">My Claims</h1>
        <div className="bg-yellow-50 border border-yellow-200 text-yellow-800 p-4 rounded">
          <p className="font-semibold">⚠️ Profile Not Found</p>
          <p className="text-sm mt-2">Please contact an administrator to set up your client profile.</p>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">My Claims</h1>
        <button
          onClick={() => setShowCreateForm(!showCreateForm)}
          className="btn-primary"
        >
          {showCreateForm ? 'Cancel' : 'Create Claim'}
        </button>
      </div>

      {showCreateForm && (
        <div className="card mb-6">
          <h2 className="text-xl font-semibold mb-4">Submit a Claim</h2>
          <form onSubmit={handleCreateClaim} className="space-y-4">
            <div>
              <label className="label">Claim Title</label>
              <input
                type="text"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                className="input"
                required
              />
            </div>
            <div>
              <label className="label">Description</label>
              <textarea
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                className="input"
                rows="4"
                required
              />
            </div>
            <div>
              <label className="label">Upload File (PDF, JPG, PNG)</label>
              <input
                type="file"
                accept=".pdf,.jpg,.jpeg,.png"
                onChange={(e) => setSelectedFile(e.target.files[0])}
                className="input"
              />
            </div>
            <button type="submit" className="btn-primary">Submit Claim</button>
          </form>
        </div>
      )}

      <div className="card">
        <h2 className="text-xl font-semibold mb-4">Your Claims</h2>
        {claims.length === 0 ? (
          <p className="text-gray-600">No claims yet</p>
        ) : (
          <div className="space-y-3">
            {claims.map((claim) => (
              <div key={claim.id} className="border rounded-lg p-4 hover:bg-gray-50">
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <h3 className="font-semibold">{claim.title}</h3>
                    <p className="text-sm text-gray-600 mt-1">{claim.description}</p>
                  </div>
                  <span className={`badge ${
                    claim.status === 'resolved' ? 'badge-success' :
                    claim.status === 'in_review' ? 'badge-warning' :
                    'badge-info'
                  }`}>
                    {claim.status}
                  </span>
                </div>
                <p className="text-xs text-gray-500 mt-2">
                  Submitted: {new Date(claim.submittedAt).toLocaleDateString()}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function ClientProductsPage({ userId }) {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const user = JSON.parse(localStorage.getItem('user') || '{}');
        const clientsRes = await clientsAPI.getAllClients();
        const client = clientsRes.data.find(c => c.email === user.email);
        
        if (client) {
          try {
            const clientDetails = await clientsAPI.getClientById(client.id);
            setProducts(clientDetails.data.products || []);
          } catch (err) {
            console.error('Failed to fetch client details:', err);
            setProducts([]);
          }
        } else {
          setError('Client profile not found');
        }
        setLoading(false);
      } catch (error) {
        console.error('Failed to fetch products:', error);
        setError('Failed to load your products');
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  if (loading) {
    return (
      <div className="p-8 text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
        <p className="mt-4 text-gray-600">Loading...</p>
      </div>
    );
  }

  return (
    <div>
      <h1 className="text-3xl font-bold mb-6">My Products/Services</h1>
      
      {error && (
        <div className="card mb-6 p-4 bg-yellow-50 border border-yellow-200">
          <p className="text-yellow-800">{error}</p>
        </div>
      )}

      {products.length === 0 ? (
        <div className="card">
          <p className="text-gray-600">No products assigned to your account yet.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {products.map((item) => (
            <div key={item.id} className="card">
              <h3 className="text-lg font-semibold">{item.product?.name || item.name}</h3>
              <p className="text-sm text-gray-600 mt-2">{item.product?.description || item.description}</p>
              <div className="mt-4 flex justify-between items-center">
                <span className="badge badge-info">{item.product?.type || item.type || 'service'}</span>
                <span className="font-bold text-green-600">${item.assignedPrice || item.basePrice}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
