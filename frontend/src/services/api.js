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

export const mentorAPI = {
  getMentors: (filters = {}) => {
    const params = new URLSearchParams();
    if (filters.major_id) params.append('major_id', filters.major_id);
    if (filters.skill_id) params.append('skill_id', filters.skill_id);
    if (filters.search) params.append('search', filters.search);
    const queryString = params.toString();
    return apiFetch(`/mentors${queryString ? `?${queryString}` : ''}`);
  },
  getMentorById: (id) => apiFetch(`/mentors/${id}`)
};

export const connectionAPI = {
  requestConnection: (payload) => apiFetch('/connections/request', { method: 'POST', body: payload }),
  getMyRequests: () => apiFetch('/connections/my-requests'),
  respondConnection: (id, payload) => apiFetch(`/connections/${id}/respond`, { method: 'PATCH', body: payload })
};

export const adminAPI = {
  getCategories: () => apiFetch('/admin/categories'),
  createCategory: (payload) => apiFetch('/admin/categories', { method: 'POST', body: payload }),
  updateCategory: (id, payload) => apiFetch(`/admin/categories/${id}`, { method: 'PATCH', body: payload }),
  deleteCategory: (id) => apiFetch(`/admin/categories/${id}`, { method: 'DELETE' }),
  getUsers: () => apiFetch('/admin/users'),
  approveMentor: (id) => apiFetch(`/admin/users/${id}/approve`, { method: 'PATCH' }),
  rejectMentor: (id) => apiFetch(`/admin/users/${id}/reject`, { method: 'PATCH' }),
  updateUserStatus: (id, status) => apiFetch(`/admin/users/${id}/status`, { method: 'PATCH', body: { status } })
};

