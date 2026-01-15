export const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

export interface ApiError {
  error: string;
  message: string;
  details?: any;
}

async function handleResponse<T>(response: Response): Promise<T> {
  if (!response.ok) {
    const error: ApiError = await response.json();
    throw new Error(error.message || 'API request failed');
  }
  return response.json();
}

export async function fetchApi<T>(endpoint: string, options?: RequestInit): Promise<T> {
  const token = typeof window !== 'undefined' ? localStorage.getItem('accessToken') : null;
  const headers: HeadersInit = {
    ...(options?.headers || {}),
    ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
  };

  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers,
  });

  return handleResponse<T>(response);
}

export async function fetchProducts(params: {
  page?: number;
  page_size?: number;
  category_id?: number;
  min_price?: number;
  max_price?: number;
  in_stock?: boolean;
  sort_by?: string;
  search?: string;
}) {
  const searchParams = new URLSearchParams();
  if (params.page) searchParams.set('page', params.page.toString());
  if (params.page_size) searchParams.set('page_size', params.page_size.toString());
  if (params.category_id) searchParams.set('category_id', params.category_id.toString());
  if (params.min_price !== undefined) searchParams.set('min_price', params.min_price.toString());
  if (params.max_price !== undefined) searchParams.set('max_price', params.max_price.toString());
  if (params.in_stock !== undefined) searchParams.set('in_stock', params.in_stock.toString());
  if (params.sort_by) searchParams.set('sort_by', params.sort_by);
  if (params.search) searchParams.set('search', params.search);

  const queryString = searchParams.toString();
  return fetchApi(`/api/v1/products${queryString ? `?${queryString}` : ''}`);
}

export async function fetchProduct(id: number) {
  return fetchApi(`/api/v1/products/${id}`);
}

export async function searchProducts(query: string, page = 1, page_size = 20) {
  return fetchApi(`/api/v1/products/search?q=${encodeURIComponent(query)}&page=${page}&page_size=${page_size}`);
}

export async function fetchCategories() {
  return fetchApi('/api/v1/products/categories/list');
}

export async function fetchCategory(id: number) {
  return fetchApi(`/api/v1/products/categories/${id}`);
}

export const api = {
  async login(email: string, password: string) {
    const response = await fetch(`${API_URL}/api/v1/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
    return handleResponse<{
      access_token: string;
      token_type: string;
      user: { id: number; email: string; first_name?: string; is_active: boolean; created_at: string };
    }>(response);
  },

  async register(data: { email: string; password: string; first_name?: string }) {
    const response = await fetch(`${API_URL}/api/v1/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    return handleResponse<{
      access_token: string;
      token_type: string;
      user: { id: number; email: string; first_name?: string; is_active: boolean; created_at: string };
    }>(response);
  },

  async logout(refreshToken?: string, allDevices = false) {
    const token = typeof window !== 'undefined' ? localStorage.getItem('accessToken') : '';
    const response = await fetch(`${API_URL}/api/v1/auth/logout`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
      body: JSON.stringify({ refresh_token: refreshToken, all_devices: allDevices }),
    });
    return handleResponse<{ message: string }>(response);
  },

  async refreshToken(refreshToken: string) {
    const response = await fetch(`${API_URL}/api/v1/auth/refresh`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refresh_token: refreshToken }),
    });
    return handleResponse<{ access_token: string; token_type: string }>(response);
  },

  async requestPasswordReset(email: string) {
    const response = await fetch(`${API_URL}/api/v1/auth/password-reset/request`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email }),
    });
    return handleResponse<{ message: string }>(response);
  },

  async confirmPasswordReset(token: string, newPassword: string) {
    const response = await fetch(`${API_URL}/api/v1/auth/password-reset/confirm`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token, new_password: newPassword }),
    });
    return handleResponse<{ message: string }>(response);
  },

  async getCurrentUser() {
    const token = typeof window !== 'undefined' ? localStorage.getItem('accessToken') : null;
    if (!token) return null;

    const response = await fetch(`${API_URL}/api/v1/auth/me`, {
      headers: { 'Authorization': `Bearer ${token}` },
    });

    if (!response.ok) return null;
    return handleResponse<{ id: number; email: string; first_name?: string; is_active: boolean; created_at: string }>(response);
  },

  async verifyToken() {
    const token = typeof window !== 'undefined' ? localStorage.getItem('accessToken') : null;
    if (!token) return null;

    const response = await fetch(`${API_URL}/api/v1/auth/verify`, {
      headers: { 'Authorization': `Bearer ${token}` },
    });

    if (!response.ok) return null;
    return handleResponse<{ id: number; email: string; first_name?: string; is_active: boolean; created_at: string }>(response);
  },

  async checkPasswordStrength(password: string) {
    const response = await fetch(`${API_URL}/api/v1/auth/password-strength`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(password),
    });
    return handleResponse<{ score: number; feedback: string; suggestions: string[] }>(response);
  },

  async getHeroContent() {
    return fetchApi('/api/v1/content/hero');
  },

  async getAboutPage() {
    return fetchApi('/api/v1/content/about');
  },

  async getFAQs() {
    return fetchApi('/api/v1/content/faqs');
  },

  async getCart() {
    return fetchApi('/api/v1/cart');
  },

  async addToCart(productId: number, quantity = 1) {
    const response = await fetch(`${API_URL}/api/v1/cart/items`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ product_id: productId, quantity }),
    });
    return handleResponse(response);
  },

  async updateCartItem(itemId: number, quantity: number) {
    const response = await fetch(`${API_URL}/api/v1/cart/items/${itemId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ quantity }),
    });
    return handleResponse(response);
  },

  async removeFromCart(itemId: number) {
    const response = await fetch(`${API_URL}/api/v1/cart/items/${itemId}`, {
      method: 'DELETE',
    });
    return handleResponse(response);
  },

  async clearCart() {
    const response = await fetch(`${API_URL}/api/v1/cart`, {
      method: 'DELETE',
    });
    return handleResponse(response);
  },

  async mergeCart() {
    const response = await fetch(`${API_URL}/api/v1/cart/merge`, {
      method: 'POST',
    });
    return handleResponse(response);
  },
};
