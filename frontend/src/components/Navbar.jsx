import React, { useState } from 'react';
import { NavLink, Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  GraduationCap,
  LayoutDashboard,
  User,
  LogOut,
  Menu,
  X,
  ChevronDown,
  ShieldCheck,
  Award,
  Search,
  MessageSquare,
  Shield,
  Calendar,
  MessageCircle,
  LogIn,
  UserPlus
} from 'lucide-react';

export default function Navbar() {
  const { user, logout, token } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);

  const isMentor = user?.role === 'MENTOR';
  const isAdmin = user?.role === 'ADMIN';

  let navItems = [];
  if (!token || !user) {
    navItems = [
      { path: '/', label: 'Trang chủ', icon: LayoutDashboard },
      { path: '/mentors', label: 'Khám phá Mentor', icon: Search }
    ];
  } else if (isAdmin) {
    navItems = [
      { path: '/admin', label: 'Quản trị hệ thống', icon: Shield },
      { path: '/connections', label: 'Quản lý Kết nối', icon: MessageSquare },
      { path: '/profile', label: 'Hồ sơ cá nhân', icon: User }
    ];
  } else if (isMentor) {
    navItems = [
      { path: '/', label: 'Tổng quan', icon: LayoutDashboard },
      { path: '/connections', label: 'Kết nối', icon: MessageSquare },
      { path: '/schedule', label: 'Thời gian biểu', icon: Calendar },
      { path: '/chat', label: 'Tin nhắn', icon: MessageCircle },
      { path: '/profile', label: 'Hồ sơ', icon: User }
    ];
  } else {
    // MENTEE
    navItems = [
      { path: '/', label: 'Tổng quan', icon: LayoutDashboard },
      { path: '/mentors', label: 'Khám phá', icon: Search },
      { path: '/connections', label: 'Kết nối', icon: MessageSquare },
      { path: '/schedule', label: 'Lịch hẹn', icon: Calendar },
      { path: '/chat', label: 'Tin nhắn', icon: MessageCircle },
      { path: '/profile', label: 'Hồ sơ', icon: User }
    ];
  }

  const handleLogout = () => {
    logout();
    navigate('/auth/login');
  };

  return (
    <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-slate-200/80 shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-3 cursor-pointer">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 to-blue-500 flex items-center justify-center text-white shadow-md shadow-indigo-200">
              <GraduationCap className="w-6 h-6" />
            </div>
            <div>
              <span className="text-lg font-extrabold bg-gradient-to-r from-slate-900 via-indigo-950 to-blue-900 bg-clip-text text-transparent">
                Kết Nối Mentor
              </span>
              <span className="block text-[10px] uppercase tracking-wider font-semibold text-indigo-600">
                Phenikaa University
              </span>
            </div>
          </Link>

          {/* Desktop Nav Links */}
          <nav className="hidden md:flex items-center gap-1.5">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname === item.path;

              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-sm font-semibold transition-all ${
                    isActive
                      ? 'bg-indigo-50 text-indigo-700 border border-indigo-100 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                  }`}
                >
                  <Icon className={`w-4 h-4 ${isActive ? 'text-indigo-600' : 'text-slate-400'}`} />
                  {item.label}
                </NavLink>
              );
            })}
          </nav>

          {/* User Section */}
          <div className="hidden md:flex items-center gap-3">
            {user && token ? (
              <>
                {/* Role Badge */}
                <span
                  className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold ${
                    isAdmin
                      ? 'bg-purple-50 text-purple-700 border border-purple-200'
                      : isMentor
                      ? 'bg-amber-50 text-amber-700 border border-amber-200'
                      : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                  }`}
                >
                  {isAdmin ? (
                    <>
                      <Shield className="w-3.5 h-3.5 text-purple-600" />
                      Admin (Quản trị)
                    </>
                  ) : isMentor ? (
                    <>
                      <Award className="w-3.5 h-3.5 text-amber-600" />
                      Mentor (Cố vấn)
                    </>
                  ) : (
                    <>
                      <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                      Mentee (Sinh viên)
                    </>
                  )}
                </span>

                {/* Profile Dropdown */}
                <div className="relative">
                  <button
                    onClick={() => setUserMenuOpen(!userMenuOpen)}
                    className="flex items-center gap-2.5 p-1.5 rounded-full hover:bg-slate-100 transition-all border border-slate-200/60 cursor-pointer"
                  >
                    <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-indigo-500 to-indigo-700 text-white flex items-center justify-center font-bold text-sm shadow-xs">
                      {user?.email ? user.email.charAt(0).toUpperCase() : 'U'}
                    </div>
                    <span className="text-sm font-semibold text-slate-800 max-w-[120px] truncate">
                      {user?.email?.split('@')[0] || 'User'}
                    </span>
                    <ChevronDown className="w-4 h-4 text-slate-400" />
                  </button>

                  {userMenuOpen && (
                    <div className="absolute right-0 mt-2 w-56 bg-white rounded-2xl shadow-xl border border-slate-100 py-2 z-50 animate-fade-in">
                      <div className="px-4 py-2.5 border-b border-slate-100">
                        <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Đang đăng nhập</p>
                        <p className="text-sm font-bold text-slate-800 truncate">{user?.email}</p>
                      </div>
                      <button
                        onClick={() => {
                          navigate('/profile');
                          setUserMenuOpen(false);
                        }}
                        className="w-full text-left px-4 py-2.5 text-sm text-slate-700 hover:bg-slate-50 flex items-center gap-2.5 font-medium transition-colors cursor-pointer"
                      >
                        <User className="w-4 h-4 text-slate-400" />
                        Chỉnh sửa hồ sơ
                      </button>
                      <button
                        onClick={() => {
                          setUserMenuOpen(false);
                          handleLogout();
                        }}
                        className="w-full text-left px-4 py-2.5 text-sm text-rose-600 hover:bg-rose-50 flex items-center gap-2.5 font-semibold transition-colors border-t border-slate-100 cursor-pointer"
                      >
                        <LogOut className="w-4 h-4 text-rose-500" />
                        Đăng xuất
                      </button>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <div className="flex items-center gap-2">
                <Link
                  to="/auth/login"
                  className="px-4 py-2 rounded-xl text-xs font-extrabold text-slate-700 hover:text-indigo-600 hover:bg-slate-50 border border-slate-200 transition-all flex items-center gap-1.5"
                >
                  <LogIn className="w-3.5 h-3.5" />
                  Đăng nhập
                </Link>
                <Link
                  to="/auth/register"
                  className="px-4 py-2 rounded-xl text-xs font-extrabold text-white bg-indigo-600 hover:bg-indigo-700 shadow-xs transition-all flex items-center gap-1.5"
                >
                  <UserPlus className="w-3.5 h-3.5" />
                  Đăng ký
                </Link>
              </div>
            )}
          </div>

          {/* Mobile Hamburger Button */}
          <div className="flex md:hidden items-center gap-2">
            <button
              onClick={() => setMobileOpen(!mobileOpen)}
              className="p-2 text-slate-600 hover:text-slate-900 rounded-xl hover:bg-slate-100 cursor-pointer"
            >
              {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileOpen && (
        <div className="md:hidden bg-white border-b border-slate-200 px-4 pt-2 pb-4 space-y-3 animate-fade-in">
          {user && token && (
            <div className="flex items-center justify-between py-2 border-b border-slate-100">
              <span className="text-xs font-bold text-slate-400 uppercase">Tài khoản</span>
              <span
                className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold ${
                  isMentor ? 'bg-amber-50 text-amber-700' : 'bg-emerald-50 text-emerald-700'
                }`}
              >
                {isMentor ? 'Mentor' : 'Mentee'}
              </span>
            </div>
          )}

          <div className="space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname === item.path;
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  onClick={() => setMobileOpen(false)}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-colors ${
                    isActive ? 'bg-indigo-50 text-indigo-700' : 'text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <Icon className={`w-5 h-5 ${isActive ? 'text-indigo-600' : 'text-slate-400'}`} />
                  {item.label}
                </Link>
              );
            })}
          </div>

          {user && token ? (
            <button
              onClick={() => {
                setMobileOpen(false);
                handleLogout();
              }}
              className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold text-rose-600 hover:bg-rose-50 transition-colors border-t border-slate-100 cursor-pointer"
            >
              <LogOut className="w-5 h-5 text-rose-500" />
              Đăng xuất
            </button>
          ) : (
            <div className="pt-2 border-t border-slate-100 grid grid-cols-2 gap-2">
              <Link
                to="/auth/login"
                onClick={() => setMobileOpen(false)}
                className="py-2.5 text-center text-xs font-bold text-slate-700 border border-slate-200 rounded-xl"
              >
                Đăng nhập
              </Link>
              <Link
                to="/auth/register"
                onClick={() => setMobileOpen(false)}
                className="py-2.5 text-center text-xs font-bold text-white bg-indigo-600 rounded-xl"
              >
                Đăng ký
              </Link>
            </div>
          )}
        </div>
      )}
    </header>
  );
}
