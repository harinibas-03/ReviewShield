const API_BASE_URL = 'http://localhost:5000/api';

// Helper for HTTP requests with authorization header
async function request(endpoint, options = {}) {
  const token = localStorage.getItem('reviewshield_token');
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
    ...options.headers
  };

  const config = {
    ...options,
    headers
  };

  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, config);
    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      throw new Error(data.error || data.message || `HTTP error! status: ${response.status}`);
    }
    return data;
  } catch (err) {
    console.error(`API Error on ${endpoint}:`, err.message);
    throw err;
  }
}

export const ApiService = {
  // Auth API
  async login(email, password, role) {
    const data = await request('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password, role })
    });
    if (data.token) {
      localStorage.setItem('reviewshield_token', data.token);
      localStorage.setItem('reviewshield_user', JSON.stringify(data.user));
    }
    return data;
  },

  async register(userData) {
    const data = await request('/auth/register', {
      method: 'POST',
      body: JSON.stringify(userData)
    });
    if (data.token) {
      localStorage.setItem('reviewshield_token', data.token);
      localStorage.setItem('reviewshield_user', JSON.stringify(data.user));
    }
    return data;
  },

  async getCurrentUser() {
    return await request('/auth/me');
  },

  logout() {
    localStorage.removeItem('reviewshield_token');
    localStorage.removeItem('reviewshield_user');
  },

  getStoredUser() {
    const u = localStorage.getItem('reviewshield_user');
    return u ? JSON.parse(u) : null;
  },

  // Users API
  async getUsers(role = null) {
    const query = role ? `?role=${encodeURIComponent(role)}` : '';
    return await request(`/users${query}`);
  },

  async updateUser(userId, data) {
    return await request(`/users/${userId}`, {
      method: 'PUT',
      body: JSON.stringify(data)
    });
  },

  async deleteUser(userId) {
    return await request(`/users/${userId}`, {
      method: 'DELETE'
    });
  },

  // Products API
  async getProducts(businessId = null) {
    const query = businessId ? `?business_id=${businessId}` : '';
    return await request(`/products${query}`);
  },

  async createProduct(productData) {
    return await request('/products', {
      method: 'POST',
      body: JSON.stringify(productData)
    });
  },

  async updateProduct(productId, data) {
    return await request(`/products/${productId}`, {
      method: 'PUT',
      body: JSON.stringify(data)
    });
  },

  async deleteProduct(productId) {
    return await request(`/products/${productId}`, {
      method: 'DELETE'
    });
  },

  // Reviews API
  async getReviews(params = {}) {
    let query = '';
    const searchParams = new URLSearchParams();
    if (params.productId) searchParams.append('product_id', params.productId);
    if (params.userId) searchParams.append('user_id', params.userId);
    if (searchParams.toString()) query = `?${searchParams.toString()}`;
    
    return await request(`/reviews${query}`);
  },

  async createReview(reviewData) {
    return await request('/reviews', {
      method: 'POST',
      body: JSON.stringify(reviewData)
    });
  },

  async deleteReview(reviewId) {
    return await request(`/reviews/${reviewId}`, {
      method: 'DELETE'
    });
  },

  // Analysis API
  async getAnalyses() {
    return await request('/analyses');
  },

  async scanText(text) {
    return await request('/analyses/scan', {
      method: 'POST',
      body: JSON.stringify({ text })
    });
  },

  // Reports API
  async getReports() {
    return await request('/reports');
  },

  async getReportDetails(reportId) {
    return await request(`/reports/${reportId}/details`);
  },

  async getReviewDetails(reviewId, reportId = null) {
    const query = reportId ? `?report_id=${reportId}` : '';
    return await request(`/reviews/${reviewId}${query}`);
  },

  async createReport(reportData) {
    return await request('/reports', {
      method: 'POST',
      body: JSON.stringify(reportData)
    });
  },

  async updateReportStatus(reportId, status) {
    return await request(`/reports/${reportId}`, {
      method: 'PUT',
      body: JSON.stringify({ Status: status })
    });
  },

  async deleteReport(reportId) {
    return await request(`/reports/${reportId}`, {
      method: 'DELETE'
    });
  },

  // Analytics API
  async getBusinessAnalytics(businessId) {
    return await request(`/analytics/business/${businessId}`);
  },

  async uploadBusinessDataset(file, businessId) {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('business_id', businessId);
    
    const token = localStorage.getItem('reviewshield_token');
    
    const response = await fetch(`${API_BASE_URL}/business/analyze-upload`, {
      method: 'POST',
      headers: {
        ...(token ? { 'Authorization': `Bearer ${token}` } : {})
      },
      body: formData
    });
    
    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      throw new Error(data.error || data.message || `HTTP error! status: ${response.status}`);
    }
    return data;
  },

  async getLatestBusinessUpload() {
    return await request('/business/latest-upload');
  },

  async getAdminOverview() {
    return await request('/admin/overview');
  },

  // Product Analyzer API
  async analyzeProductUrl(url) {
    return await request('/product-analyzer', {
      method: 'POST',
      body: JSON.stringify({ url })
    });
  }
};
