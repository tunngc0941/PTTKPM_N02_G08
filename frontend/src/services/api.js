const API_BASE_URL = 'http://localhost:5000/api';

/**
 * Universal fetch wrapper for API calls
 */
export async function apiFetch(endpoint, options = {}) {
  const token = localStorage.getItem('jwt_token');
  const savedUser = JSON.parse(localStorage.getItem('user_info') || '{}');

  const headers = {
    'Content-Type': 'application/json',
    ...(token && { Authorization: `Bearer ${token}` }),
    ...(savedUser.id && { 'x-user-id': savedUser.id.toString() }),
    ...(savedUser.role && { 'x-user-role': savedUser.role }),
    ...options.headers
  };

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers,
    body: options.body ? JSON.stringify(options.body) : undefined
  });

  let data;
  try {
    data = await response.json();
  } catch (e) {
    data = { status: 'error', message: 'Lỗi định dạng dữ liệu từ phản hồi của máy chủ.' };
  }

  if (!response.ok) {
    const errorMessage = data?.message || `Lỗi máy chủ (${response.status})`;
    throw new Error(errorMessage);
  }

  return data;
}

export const authAPI = {
  login: (credentials) => apiFetch('/auth/login', { method: 'POST', body: credentials }),
  register: (userData) => apiFetch('/auth/register', { method: 'POST', body: userData }),
  verifyOtp: (payload) => apiFetch('/auth/verify-otp', { method: 'POST', body: payload }),
  forgotPassword: (payload) => apiFetch('/auth/forgot-password', { method: 'POST', body: payload }),
  resetPassword: (payload) => apiFetch('/auth/reset-password', { method: 'POST', body: payload })
};

export const userAPI = {
  getProfile: () => apiFetch('/users/profile'),
  updateProfile: (profileData) => apiFetch('/users/profile', { method: 'PUT', body: profileData })
};
