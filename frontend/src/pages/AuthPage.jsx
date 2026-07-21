import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  GraduationCap,
  Mail,
  Lock,
  UserCheck,
  User,
  ArrowRight,
  Eye,
  EyeOff,
  Sparkles
} from 'lucide-react';
import OtpModal from '../components/OtpModal';
import ForgotPasswordModal from '../components/ForgotPasswordModal';

export default function AuthPage({ defaultTab }) {
  const { login, register, showToast, loading, user } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  // Determine active tab based on prop or current path
  const [activeTab, setActiveTab] = useState(() => {
    if (defaultTab) return defaultTab;
    return location.pathname.includes('register') ? 'register' : 'login';
  });

  const [showPassword, setShowPassword] = useState(false);

  // Form states
  const [loginInput, setLoginInput] = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  const [regFullName, setRegFullName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regMssv, setRegMssv] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regConfirmPassword, setRegConfirmPassword] = useState('');
  const [regRole, setRegRole] = useState('MENTEE');

  // Modals
  const [otpModalOpen, setOtpModalOpen] = useState(false);
  const [forgotModalOpen, setForgotModalOpen] = useState(false);
  const [pendingUserEmail, setPendingUserEmail] = useState('');

  useEffect(() => {
    if (defaultTab) {
      setActiveTab(defaultTab);
    } else {
      setActiveTab(location.pathname.includes('register') ? 'register' : 'login');
    }
  }, [location.pathname, defaultTab]);

  // If already logged in, redirect home
  useEffect(() => {
    if (user) {
      const from = location.state?.from?.pathname || '/';
      navigate(from, { replace: true });
    }
  }, [user, navigate, location.state]);

  const handleTabSwitch = (tab) => {
    setActiveTab(tab);
    navigate(`/auth/${tab}`, { replace: true });
  };

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    if (!loginInput.trim()) {
      showToast('Vui lòng nhập Email hoặc Mã sinh viên.', 'error');
      return;
    }
    if (!loginPassword) {
      showToast('Vui lòng nhập Mật khẩu.', 'error');
      return;
    }

    try {
      const loggedUser = await login({ email: loginInput, password: loginPassword });
      if (loggedUser) {
        const from = location.state?.from?.pathname || '/';
        navigate(from, { replace: true });
      }
    } catch (err) {
      // Toast handles error display
    }
  };

  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    if (!regFullName.trim()) {
      showToast('Vui lòng nhập Họ và tên.', 'error');
      return;
    }
    if (!regEmail.trim()) {
      showToast('Vui lòng nhập Email sinh viên.', 'error');
      return;
    }
    if (!regPassword || regPassword.length < 6) {
      showToast('Mật khẩu phải chứa ít nhất 6 ký tự.', 'error');
      return;
    }
    if (regPassword !== regConfirmPassword) {
      showToast('Mật khẩu xác nhận không khớp. Vui lòng kiểm tra lại.', 'error');
      return;
    }

    try {
      setPendingUserEmail(regEmail);
      setOtpModalOpen(true);
    } catch (err) {
      // Error handled by AuthContext toast
    }
  };

  const handleOtpSuccess = async () => {
    try {
      const newUser = await register({
        fullName: regFullName,
        email: regEmail,
        mssv: regMssv,
        password: regPassword,
        role: regRole
      });
      if (newUser) {
        navigate('/', { replace: true });
      }
    } catch (err) {
      // Handled by AuthContext toast
    }
  };

  return (
    <div className="min-h-[90vh] bg-slate-900 flex items-center justify-center p-4 sm:p-6 relative overflow-hidden font-sans">
      {/* Background Glow Accents */}
      <div className="absolute -top-40 -left-40 w-96 h-96 bg-indigo-600/30 rounded-full blur-3xl pointer-events-none"></div>
      <div className="absolute -bottom-40 -right-40 w-96 h-96 bg-blue-600/30 rounded-full blur-3xl pointer-events-none"></div>

      <div className="max-w-5xl w-full grid grid-cols-1 lg:grid-cols-12 bg-white/95 backdrop-blur-xl rounded-3xl shadow-2xl border border-white/20 overflow-hidden relative z-10">
        
        {/* Left Branding Side */}
        <div className="lg:col-span-5 bg-gradient-to-br from-indigo-900 via-indigo-950 to-slate-950 p-8 sm:p-10 text-white flex flex-col justify-between relative overflow-hidden">
          <div className="absolute -right-20 -bottom-20 w-64 h-64 bg-indigo-500/10 rounded-full blur-2xl"></div>

          <div>
            <div className="flex items-center gap-3 mb-8 cursor-pointer" onClick={() => navigate('/')}>
              <div className="w-12 h-12 bg-gradient-to-tr from-indigo-500 to-blue-400 rounded-2xl flex items-center justify-center text-white shadow-lg shadow-indigo-500/30">
                <GraduationCap className="w-7 h-7" />
              </div>
              <div>
                <h1 className="text-xl font-black tracking-tight">Kết Nối Mentor</h1>
                <p className="text-xs text-indigo-300 font-semibold uppercase tracking-wider">Phenikaa University</p>
              </div>
            </div>

            <div className="space-y-4">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-800/40 border border-indigo-700/50 text-indigo-200 text-xs font-semibold">
                <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                Nền tảng Cố vấn Học tập hàng đầu
              </div>

              <h2 className="text-2xl sm:text-3xl font-extrabold leading-tight text-white">
                {activeTab === 'login' ? 'Đồng hành cùng phát triển năng lực sinh viên' : 'Khởi đầu hành trình kết nối ngay hôm nay'}
              </h2>

              <p className="text-indigo-200/80 text-sm leading-relaxed">
                Hệ thống kết nối Mentor - Mentee trực thuộc Trường Công nghệ Thông tin Phenikaa giúp sinh viên tìm kiếm người dẫn dắt chuyên môn và tối ưu lịch học tập.
              </p>
            </div>
          </div>

          <div className="mt-8 pt-6 border-t border-indigo-800/40 space-y-3">
            <div className="flex items-center gap-3 text-xs text-indigo-200">
              <div className="w-2 h-2 rounded-full bg-emerald-400"></div>
              Hơn 500+ Mentor chuyên môn cao
            </div>
            <div className="flex items-center gap-3 text-xs text-indigo-200">
              <div className="w-2 h-2 rounded-full bg-blue-400"></div>
              Hệ thống đặt lịch & trao đổi trực tuyến
            </div>
          </div>
        </div>

        {/* Right Form Side */}
        <div className="lg:col-span-7 p-6 sm:p-10 flex flex-col justify-center bg-white">
          
          {/* Tab Switcher */}
          <div className="flex p-1.5 bg-slate-100/90 rounded-2xl mb-8">
            <button
              onClick={() => handleTabSwitch('login')}
              className={`flex-1 py-3 text-sm font-bold rounded-xl transition-all cursor-pointer ${
                activeTab === 'login'
                  ? 'bg-white text-indigo-900 shadow-md shadow-slate-200/50'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              Đăng nhập
            </button>
            <button
              onClick={() => handleTabSwitch('register')}
              className={`flex-1 py-3 text-sm font-bold rounded-xl transition-all cursor-pointer ${
                activeTab === 'register'
                  ? 'bg-white text-indigo-900 shadow-md shadow-slate-200/50'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              Đăng ký tài khoản
            </button>
          </div>

          {/* LOGIN FORM */}
          {activeTab === 'login' && (
            <form onSubmit={handleLoginSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                  Email sinh viên / Mã SV
                </label>
                <div className="relative">
                  <Mail className="w-5 h-5 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    required
                    value={loginInput}
                    onChange={(e) => setLoginInput(e.target.value)}
                    placeholder="sv21010001@st.phenikaa-uni.edu.vn hoặc 21010001"
                    className="w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl focus:bg-white focus:border-indigo-600 focus:ring-4 focus:ring-indigo-100 transition-all outline-none text-slate-900 text-sm font-medium"
                  />
                </div>
              </div>

              <div>
                <div className="flex justify-between items-center mb-1.5">
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Mật khẩu
                  </label>
                  <button
                    type="button"
                    onClick={() => setForgotModalOpen(true)}
                    className="text-xs text-indigo-600 hover:text-indigo-700 font-semibold underline underline-offset-2"
                  >
                    Quên mật khẩu?
                  </button>
                </div>
                <div className="relative">
                  <Lock className="w-5 h-5 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full pl-11 pr-11 py-3 bg-slate-50 border border-slate-200 rounded-2xl focus:bg-white focus:border-indigo-600 focus:ring-4 focus:ring-indigo-100 transition-all outline-none text-slate-900 text-sm font-medium"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3.5 px-4 bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-700 hover:to-blue-700 active:from-indigo-800 text-white font-bold rounded-2xl shadow-lg shadow-indigo-200 transition-all flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer mt-2"
              >
                {loading ? (
                  <span className="inline-block animate-spin w-5 h-5 border-2 border-white border-t-transparent rounded-full"></span>
                ) : (
                  <>
                    Đăng nhập hệ thống
                    <ArrowRight className="w-5 h-5" />
                  </>
                )}
              </button>
            </form>
          )}

          {/* REGISTER FORM */}
          {activeTab === 'register' && (
            <form onSubmit={handleRegisterSubmit} className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1">
                  Họ và tên sinh viên
                </label>
                <div className="relative">
                  <User className="w-5 h-5 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    required
                    value={regFullName}
                    onChange={(e) => setRegFullName(e.target.value)}
                    placeholder="Nguyễn Văn A"
                    className="w-full pl-11 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-2xl focus:bg-white focus:border-indigo-600 focus:ring-4 focus:ring-indigo-100 transition-all outline-none text-slate-900 text-sm font-medium"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1">
                    Email sinh viên
                  </label>
                  <div className="relative">
                    <Mail className="w-5 h-5 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                      type="email"
                      required
                      value={regEmail}
                      onChange={(e) => setRegEmail(e.target.value)}
                      placeholder="sv21010001@st.phenikaa-uni.edu.vn"
                      className="w-full pl-11 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-2xl focus:bg-white focus:border-indigo-600 focus:ring-4 focus:ring-indigo-100 transition-all outline-none text-slate-900 text-sm font-medium"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1">
                    Mã sinh viên (MSSV)
                  </label>
                  <div className="relative">
                    <UserCheck className="w-5 h-5 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                      type="text"
                      value={regMssv}
                      onChange={(e) => setRegMssv(e.target.value)}
                      placeholder="21010001"
                      className="w-full pl-11 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-2xl focus:bg-white focus:border-indigo-600 focus:ring-4 focus:ring-indigo-100 transition-all outline-none text-slate-900 text-sm font-medium"
                    />
                  </div>
                </div>
              </div>

              {/* Role Selection */}
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1">
                  Chọn vai trò trên hệ thống
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setRegRole('MENTEE')}
                    className={`p-3 rounded-2xl border text-left flex items-center gap-3 transition-all cursor-pointer ${
                      regRole === 'MENTEE'
                        ? 'border-indigo-600 bg-indigo-50/70 text-indigo-900 ring-2 ring-indigo-600/20'
                        : 'border-slate-200 hover:border-slate-300 text-slate-600'
                    }`}
                  >
                    <div className="w-8 h-8 rounded-xl bg-indigo-100 text-indigo-600 flex items-center justify-center font-bold text-sm shrink-0">
                      M
                    </div>
                    <div>
                      <p className="font-bold text-sm leading-tight">Mentee</p>
                      <p className="text-[11px] text-slate-500">Sinh viên cần hỗ trợ</p>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setRegRole('MENTOR')}
                    className={`p-3 rounded-2xl border text-left flex items-center gap-3 transition-all cursor-pointer ${
                      regRole === 'MENTOR'
                        ? 'border-indigo-600 bg-indigo-50/70 text-indigo-900 ring-2 ring-indigo-600/20'
                        : 'border-slate-200 hover:border-slate-300 text-slate-600'
                    }`}
                  >
                    <div className="w-8 h-8 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center font-bold text-sm shrink-0">
                      T
                    </div>
                    <div>
                      <p className="font-bold text-sm leading-tight">Mentor</p>
                      <p className="text-[11px] text-slate-500">Cố vấn chuyên môn</p>
                    </div>
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1">
                    Mật khẩu
                  </label>
                  <div className="relative">
                    <Lock className="w-5 h-5 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                      type="password"
                      required
                      value={regPassword}
                      onChange={(e) => setRegPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full pl-11 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-2xl focus:bg-white focus:border-indigo-600 focus:ring-4 focus:ring-indigo-100 transition-all outline-none text-slate-900 text-sm font-medium"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1">
                    Xác nhận mật khẩu
                  </label>
                  <div className="relative">
                    <Lock className="w-5 h-5 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                      type="password"
                      required
                      value={regConfirmPassword}
                      onChange={(e) => setRegConfirmPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full pl-11 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-2xl focus:bg-white focus:border-indigo-600 focus:ring-4 focus:ring-indigo-100 transition-all outline-none text-slate-900 text-sm font-medium"
                    />
                  </div>
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-3.5 px-4 bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 text-white font-bold rounded-2xl shadow-lg shadow-indigo-200 transition-all flex items-center justify-center gap-2 cursor-pointer mt-1"
              >
                Tiếp tục nhập mã OTP
                <ArrowRight className="w-5 h-5" />
              </button>
            </form>
          )}
        </div>
      </div>

      {/* OTP Modal */}
      <OtpModal
        isOpen={otpModalOpen}
        onClose={() => setOtpModalOpen(false)}
        email={pendingUserEmail}
        onSuccess={handleOtpSuccess}
        showToast={showToast}
      />

      {/* Forgot Password Modal */}
      <ForgotPasswordModal
        isOpen={forgotModalOpen}
        onClose={() => setForgotModalOpen(false)}
        showToast={showToast}
      />
    </div>
  );
}
