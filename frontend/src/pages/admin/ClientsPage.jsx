import React, { useState, useEffect } from 'react';
import { clientsAPI, productsAPI } from '../../utils/api';
import toast from 'react-hot-toast';

export default function AdminClientsPage() {
  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedClient, setSelectedClient] = useState(null);
  const [products, setProducts] = useState([]);
  const [showAssignForm, setShowAssignForm] = useState(false);
  const [assignFormData, setAssignFormData] = useState({
    productId: '',
    assignedPrice: '',
  });

  useEffect(() => {
    fetchClients();
    fetchProducts();
  }, []);

  const fetchClients = async () => {
    try {
      const response = await clientsAPI.getAllClients();
      setClients(response.data);
      setLoading(false);
    } catch (error) {
      toast.error('Failed to fetch clients');
      setLoading(false);
    }
  };

  const fetchProducts = async () => {
    try {
      const response = await productsAPI.getAllProducts();
      setProducts(response.data);
    } catch (error) {
      console.error('Failed to fetch products');
    }
  };

  const handleAssignProduct = async (e) => {
    e.preventDefault();
    if (!selectedClient) return;

    try {
      await clientsAPI.assignProduct(
        selectedClient.id,
        assignFormData.productId,
        assignFormData.assignedPrice
      );
      toast.success('Product assigned successfully');
      setAssignFormData({ productId: '', assignedPrice: '' });
      setShowAssignForm(false);
      fetchClients();
      setSelectedClient(null);
    } catch (error) {
      toast.error(error.response?.data?.error || 'Failed to assign product');
    }
  };

  const handleRemoveProduct = async (assignmentId) => {
    if (confirm('Remove this product?')) {
      try {
        await clientsAPI.removeProduct(selectedClient.id, assignmentId);
        toast.success('Product removed');
        fetchClients();
      } catch (error) {
        toast.error('Failed to remove product');
      }
    }
  };

  return (
    <div>
      <h1 className="text-3xl font-bold mb-6">Clients Management</h1>

      {loading ? (
        <div className="text-center py-8">Loading...</div>
      ) : (
        <div className="grid grid-cols-3 gap-6">
          {/* Clients List */}
          <div className="col-span-1">
            <div className="card">
              <h2 className="text-xl font-semibold mb-4">All Clients</h2>
              <div className="space-y-2 max-h-96 overflow-y-auto">
                {clients.map((client) => (
                  <button
                    key={client.id}
                    onClick={() => {
                      setSelectedClient(client);
                      setShowAssignForm(false);
                    }}
                    className={`w-full text-left p-3 rounded transition-colors ${
                      selectedClient?.id === client.id
                        ? 'bg-blue-100 text-blue-900'
                        : 'hover:bg-gray-100'
                    }`}
                  >
                    <div className="font-medium">{client.name}</div>
                    <div className="text-sm text-gray-500">{client.email}</div>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Client Details */}
          <div className="col-span-2">
            {selectedClient ? (
              <div className="space-y-4">
                <div className="card">
                  <h2 className="text-xl font-semibold mb-4">{selectedClient.name}</h2>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm text-gray-600">Email</p>
                      <p className="font-medium">{selectedClient.email}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Phone</p>
                      <p className="font-medium">{selectedClient.phone || '-'}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Company</p>
                      <p className="font-medium">{selectedClient.company || '-'}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Total Income</p>
                      <p className="font-medium text-green-600">${selectedClient.totalIncome}</p>
                    </div>
                  </div>
                </div>

                {/* Products */}
                <div className="card">
                  <div className="flex justify-between items-center mb-4">
                    <h3 className="text-lg font-semibold">Assigned Products</h3>
                    <button
                      onClick={() => setShowAssignForm(!showAssignForm)}
                      className="btn-secondary text-sm"
                    >
                      {showAssignForm ? 'Cancel' : 'Assign Product'}
                    </button>
                  </div>

                  {showAssignForm && (
                    <form onSubmit={handleAssignProduct} className="mb-4 p-4 bg-gray-50 rounded">
                      <div className="grid grid-cols-2 gap-2 mb-3">
                        <select
                          value={assignFormData.productId}
                          onChange={(e) => setAssignFormData({ ...assignFormData, productId: e.target.value })}
                          className="input"
                          required
                        >
                          <option value="">Select Product</option>
                          {products.map((p) => (
                            <option key={p.id} value={p.id}>
                              {p.name}
                            </option>
                          ))}
                        </select>
                        <input
                          type="number"
                          placeholder="Price"
                          value={assignFormData.assignedPrice}
                          onChange={(e) => setAssignFormData({ ...assignFormData, assignedPrice: e.target.value })}
                          className="input"
                          required
                        />
                      </div>
                      <button type="submit" className="btn-primary text-sm">Assign</button>
                    </form>
                  )}

                  <div className="space-y-2">
                    {selectedClient.products && selectedClient.products.length > 0 ? (
                      selectedClient.products.map((item) => (
                        <div key={item.id} className="flex justify-between items-center p-2 border rounded">
                          <div>
                            <p className="font-medium">{item.product?.name}</p>
                            <p className="text-sm text-gray-600">${item.assignedPrice}</p>
                          </div>
                          <button
                            onClick={() => handleRemoveProduct(item.id)}
                            className="text-red-600 hover:underline text-sm"
                          >
                            Remove
                          </button>
                        </div>
                      ))
                    ) : (
                      <p className="text-gray-500 text-sm">No products assigned</p>
                    )}
                  </div>
                </div>
              </div>
            ) : (
              <div className="card text-center py-8 text-gray-500">
                Select a client to view details
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
