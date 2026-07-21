import React, { createContext, useContext, useState, useEffect } from 'react';
import { authAPI, userAPI } from '../services/api';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('user_info');
    return saved ? JSON.parse(saved) : null;
  });

  const [token, setToken] = useState(() => localStorage.getItem('jwt_token') || null);
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState(null);

  const showToast = (message, type = 'error') => {
    setToast({ message, type });
    setTimeout(() => {
      setToast(null);
    }, 4000);
  };

  const login = async (credentials) => {
    setLoading(true);
    try {
      const res = await authAPI.login(credentials);
      const { token: jwt, user: userData } = res.data;

      setToken(jwt);
      setUser(userData);

      localStorage.setItem('jwt_token', jwt);
      localStorage.setItem('user_info', JSON.stringify(userData));

      showToast('Đăng nhập thành công! Chào mừng bạn quay trở lại.', 'success');
      return userData;
    } catch (err) {
      showToast(err.message || 'Đăng nhập thất bại. Kiểm tra lại thông tin.', 'error');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const register = async (userData) => {
    setLoading(true);
    try {
      const res = await authAPI.register(userData);
      const { token: jwt, user: newUser } = res.data;

      setToken(jwt);
      setUser(newUser);

      localStorage.setItem('jwt_token', jwt);
      localStorage.setItem('user_info', JSON.stringify(newUser));

      showToast('Đăng ký tài khoản thành công!', 'success');
      return newUser;
    } catch (err) {
      showToast(err.message || 'Đăng ký thất bại.', 'error');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    setToken(null);
    setUser(null);
    localStorage.removeItem('jwt_token');
    localStorage.removeItem('user_info');
    showToast('Đã đăng xuất tài khoản thành công.', 'info');
  };

  const updateUserProfileState = (updatedUser) => {
    setUser(prev => {
      const newObj = { ...prev, ...updatedUser };
      localStorage.setItem('user_info', JSON.stringify(newObj));
      return newObj;
    });
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        toast,
        showToast,
        setToast,
        login,
        register,
        logout,
        updateUserProfileState
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
