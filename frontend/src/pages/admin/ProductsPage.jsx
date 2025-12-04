import React, { useState, useEffect } from 'react';
import { productsAPI } from '../../utils/api';
import toast from 'react-hot-toast';

export default function AdminProductsPage() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    type: 'insurance',
    category: '',
    basePrice: '',
  });

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      const response = await productsAPI.getAllProducts();
      setProducts(response.data);
      setLoading(false);
    } catch (error) {
      toast.error('Failed to fetch products');
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await productsAPI.createProduct(formData);
      toast.success('Product created successfully');
      setFormData({ name: '', description: '', type: 'insurance', category: '', basePrice: '' });
      setShowForm(false);
      fetchProducts();
    } catch (error) {
      toast.error(error.response?.data?.error || 'Failed to create product');
    }
  };

  const handleDelete = async (productId) => {
    if (confirm('Delete this product?')) {
      try {
        await productsAPI.deleteProduct(productId);
        toast.success('Product deleted');
        fetchProducts();
      } catch (error) {
        toast.error('Failed to delete product');
      }
    }
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">Products/Services</h1>
        <button onClick={() => setShowForm(!showForm)} className="btn-primary">
          {showForm ? 'Cancel' : 'Create Product'}
        </button>
      </div>

      {showForm && (
        <div className="card mb-6">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <input
                type="text"
                placeholder="Product Name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="input"
                required
              />
              <input
                type="number"
                placeholder="Base Price"
                value={formData.basePrice}
                onChange={(e) => setFormData({ ...formData, basePrice: e.target.value })}
                className="input"
                required
              />
              <select
                value={formData.type}
                onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                className="input"
              >
                <option value="insurance">Insurance</option>
                <option value="real_estate">Real Estate</option>
                <option value="service">Service</option>
                <option value="other">Other</option>
              </select>
              <input
                type="text"
                placeholder="Category"
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                className="input"
              />
            </div>
            <textarea
              placeholder="Description"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="input"
              rows="3"
            />
            <button type="submit" className="btn-primary">Create Product</button>
          </form>
        </div>
      )}

      {loading ? (
        <div className="text-center py-8">Loading...</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {products.map((product) => (
            <div key={product.id} className="card">
              <h3 className="text-lg font-semibold mb-2">{product.name}</h3>
              <div className="space-y-2 mb-4">
                <p className="text-sm text-gray-600">{product.description}</p>
                <div className="flex justify-between">
                  <span className="badge badge-info">{product.type}</span>
                  <span className="font-semibold text-green-600">${product.basePrice}</span>
                </div>
              </div>
              <button
                onClick={() => handleDelete(product.id)}
                className="btn-danger w-full text-sm"
              >
                Delete
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
