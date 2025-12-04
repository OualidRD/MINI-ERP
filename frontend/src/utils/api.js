import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add token to requests
apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Handle errors
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// User endpoints
export const authAPI = {
  login: (email, password) => apiClient.post('/auth/login', { email, password }),
  signup: (email, fullName, password, confirmPassword) => apiClient.post('/auth/signup', { email, fullName, password, confirmPassword }),
  createUser: (userData) => apiClient.post('/auth/users', userData),
  getAllUsers: () => apiClient.get('/auth/users'),
  getUserById: (id) => apiClient.get(`/auth/users/${id}`),
  updateUser: (id, userData) => apiClient.put(`/auth/users/${id}`, userData),
  resetPassword: (id) => apiClient.post(`/auth/users/${id}/reset-password`),
  deactivateUser: (id) => apiClient.post(`/auth/users/${id}/deactivate`),
  getSupervisorOperators: (supervisorId) => apiClient.get(`/auth/supervisors/${supervisorId}/operators`),
};

// Lead endpoints
export const leadsAPI = {
  createLead: (leadData) => apiClient.post('/leads', leadData),
  getAllLeads: () => apiClient.get('/leads'),
  getLeadById: (id) => apiClient.get(`/leads/${id}`),
  updateLead: (id, leadData) => apiClient.put(`/leads/${id}`, leadData),
  deleteLead: (id) => apiClient.delete(`/leads/${id}`),
  assignLead: (id, assignedToId) => apiClient.post(`/leads/${id}/assign`, { assignedToId }),
  convertLeadToClient: (id, clientData) => apiClient.post(`/leads/${id}/convert`, clientData),
  addComment: (id, comment) => apiClient.post(`/leads/${id}/comment`, { comment }),
  getByOperator: (operatorId) => apiClient.get(`/leads/operator/${operatorId}`),
  getByStatus: (status) => apiClient.get(`/leads/status/${status}`),
};

// Client endpoints
export const clientsAPI = {
  getAllClients: () => apiClient.get('/clients'),
  getClientById: (id) => apiClient.get(`/clients/${id}`),
  updateClient: (id, clientData) => apiClient.put(`/clients/${id}`, clientData),
  addComment: (id, comment) => apiClient.post(`/clients/${id}/comment`, { comment }),
  logActivity: (id, action, description) => apiClient.post(`/clients/${id}/activity`, { action, description }),
  assignProduct: (id, productId, assignedPrice) => apiClient.post(`/clients/${id}/products`, { productId, assignedPrice }),
  removeProduct: (clientId, assignmentId) => apiClient.delete(`/clients/${clientId}/products/${assignmentId}`),
  getIncomeBreakdown: () => apiClient.get('/clients/analytics/income'),
};

// Product endpoints
export const productsAPI = {
  createProduct: (productData) => apiClient.post('/products', productData),
  getAllProducts: () => apiClient.get('/products'),
  getProductById: (id) => apiClient.get(`/products/${id}`),
  updateProduct: (id, productData) => apiClient.put(`/products/${id}`, productData),
  deleteProduct: (id) => apiClient.delete(`/products/${id}`),
  getByType: (type) => apiClient.get(`/products/type/${type}`),
  getByCategory: (category) => apiClient.get(`/products/category/${category}`),
  getActive: () => apiClient.get('/products/active/list'),
  getTypes: () => apiClient.get('/products/meta/types'),
  getCategories: () => apiClient.get('/products/meta/categories'),
};

// Claim endpoints
export const claimsAPI = {
  createClaim: (claimData) => apiClient.post('/claims', claimData),
  getAllClaims: () => apiClient.get('/claims'),
  getClaimById: (id) => apiClient.get(`/claims/${id}`),
  updateStatus: (id, status) => apiClient.put(`/claims/${id}/status`, { status }),
  deleteClaim: (id) => apiClient.delete(`/claims/${id}`),
  assignClaim: (id, assignedToId) => apiClient.post(`/claims/${id}/assign`, { assignedToId }),
  addComment: (id, comment) => apiClient.post(`/claims/${id}/comment`, { comment }),
  uploadFile: (id, file) => {
    const formData = new FormData();
    formData.append('file', file);
    return apiClient.post(`/claims/${id}/upload`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
  getByClient: (clientId) => apiClient.get(`/claims/client/${clientId}`),
  getByStatus: (status) => apiClient.get(`/claims/status/${status}`),
  getByAssignee: (assigneeId) => apiClient.get(`/claims/assignee/${assigneeId}`),
  getAnalytics: () => apiClient.get('/claims/analytics/overview'),
};

export default apiClient;
