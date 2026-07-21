import React, { useState, useEffect } from 'react';
import { adminAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import {
  ShieldCheck,
  FolderTree,
  UserCheck,
  Users,
  Plus,
  Edit2,
  Trash2,
  CheckCircle2,
  XCircle,
  Lock,
  Unlock,
  Eye,
  X,
  RefreshCw,
  Search,
  Sparkles,
  Award,
  GraduationCap
} from 'lucide-react';

export default function AdminDashboardPage() {
  const { showToast } = useAuth();
  const [activeSubTab, setActiveSubTab] = useState('categories'); // 'categories' | 'approval' | 'users'
  const [loading, setLoading] = useState(true);

  // Categories State
  const [categories, setCategories] = useState([]);
  const [catName, setCatName] = useState('');
  const [catType, setCatType] = useState('MAJOR');
  const [editingCategory, setEditingCategory] = useState(null);
  const [catSubmitting, setCatSubmitting] = useState(false);

  // Users & Mentors Approval State
  const [users, setUsers] = useState([]);
  const [pendingMentors, setPendingMentors] = useState([]);
  const [selectedMentor, setSelectedMentor] = useState(null);

  // Search/Filter for Admin tables
  const [catFilterType, setCatFilterType] = useState('ALL');
  const [userSearchTerm, setUserSearchTerm] = useState('');

  // Load all Admin Data
  const loadAdminData = async () => {
    setLoading(true);
    try {
      const [catRes, userRes] = await Promise.all([
        adminAPI.getCategories(),
        adminAPI.getUsers()
      ]);
      setCategories(catRes.data || []);
      setUsers(userRes.data?.users || []);
      setPendingMentors(userRes.data?.pendingMentors || []);
    } catch (err) {
      showToast(err.message || 'Lỗi tải dữ liệu quản trị', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAdminData();
  }, []);

  // --- CATEGORY CRUD HANDLERS ---
  const handleAddCategory = async (e) => {
    e.preventDefault();
    if (!catName.trim()) return;

    setCatSubmitting(true);
    try {
      if (editingCategory) {
        await adminAPI.updateCategory(editingCategory.id, { name: catName, type: catType });
        showToast('Cập nhật danh mục thành công', 'success');
        setEditingCategory(null);
      } else {
        await adminAPI.createCategory({ name: catName, type: catType });
        showToast('Thêm danh mục mới thành công', 'success');
      }
      setCatName('');
      loadAdminData();
    } catch (err) {
      showToast(err.message || 'Không thể lưu danh mục', 'error');
    } finally {
      setCatSubmitting(false);
    }
  };

  const handleEditCategory = (cat) => {
    setEditingCategory(cat);
    setCatName(cat.name);
    setCatType(cat.type);
  };

  const handleDeleteCategory = async (catId) => {
    if (!window.confirm('Bạn có chắc chắn muốn xóa danh mục này?')) return;
    try {
      await adminAPI.deleteCategory(catId);
      showToast('Đã xóa danh mục', 'info');
      loadAdminData();
    } catch (err) {
      showToast(err.message || 'Không thể xóa danh mục', 'error');
    }
  };

  // --- MENTOR APPROVAL HANDLERS ---
  const handleApproveMentor = async (mentorId) => {
    try {
      await adminAPI.approveMentor(mentorId);
      showToast('Duyệt hồ sơ Mentor thành công!', 'success');
      setSelectedMentor(null);
      loadAdminData();
    } catch (err) {
      showToast(err.message || 'Lỗi khi duyệt Mentor', 'error');
    }
  };

  const handleRejectMentor = async (mentorId) => {
    if (!window.confirm('Bạn có chắc chắn muốn từ chối hồ sơ Mentor này?')) return;
    try {
      await adminAPI.rejectMentor(mentorId);
      showToast('Đã từ chối hồ sơ Mentor', 'info');
      setSelectedMentor(null);
      loadAdminData();
    } catch (err) {
      showToast(err.message || 'Lỗi khi từ chối Mentor', 'error');
    }
  };

  // --- USER STATUS HANDLER ---
  const handleToggleUserStatus = async (userId, currentStatus) => {
    const newStatus = currentStatus === 'BLOCKED' ? 'ACTIVE' : 'BLOCKED';
    try {
      await adminAPI.updateUserStatus(userId, newStatus);
      showToast(`Đã ${newStatus === 'BLOCKED' ? 'khóa' : 'kích hoạt'} tài khoản`, 'success');
      loadAdminData();
    } catch (err) {
      showToast(err.message || 'Không thể thay đổi trạng thái', 'error');
    }
  };

  // Filtered lists
  const filteredCategories = categories.filter(c => {
    if (catFilterType === 'MAJOR') return c.type === 'MAJOR';
    if (catFilterType === 'SKILL') return c.type === 'SKILL';
    return true;
  });

  const filteredUsers = users.filter(u =>
    u.email.toLowerCase().includes(userSearchTerm.toLowerCase()) ||
    u.role.toLowerCase().includes(userSearchTerm.toLowerCase())
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 animate-fade-in">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 rounded-3xl p-6 sm:p-8 text-white shadow-xl border border-slate-800 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-amber-400/20 text-amber-300 border border-amber-400/30">
            <ShieldCheck className="w-4 h-4 text-amber-400" />
            Trang Quản trị Hệ thống (Admin Portal)
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Bảng điều khiển Quản trị viên
          </h1>
          <p className="text-xs sm:text-sm text-slate-300 opacity-90 max-w-2xl">
            Quản lý danh mục Chuyên ngành & Kỹ năng, xét duyệt hồ sơ đăng ký làm Mentor và phân quyền tài khoản người dùng hệ thống.
          </p>
        </div>

        <button
          onClick={loadAdminData}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold border border-white/10 transition-all cursor-pointer"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          Tải lại dữ liệu
        </button>
      </div>

      {/* Admin Sub-Tabs */}
      <div className="flex border-b border-slate-200 gap-2 overflow-x-auto pb-1">
        <button
          onClick={() => setActiveSubTab('categories')}
          className={`flex items-center gap-2 px-5 py-3 rounded-t-2xl font-bold text-xs sm:text-sm transition-all cursor-pointer whitespace-nowrap border-t border-x ${
            activeSubTab === 'categories'
              ? 'bg-white text-indigo-700 border-slate-200 shadow-xs -mb-px'
              : 'text-slate-500 hover:text-slate-900 border-transparent hover:bg-slate-100/60'
          }`}
        >
          <FolderTree className="w-4 h-4 text-indigo-600" />
          Quản lý danh mục ({categories.length})
        </button>

        <button
          onClick={() => setActiveSubTab('approval')}
          className={`flex items-center gap-2 px-5 py-3 rounded-t-2xl font-bold text-xs sm:text-sm transition-all cursor-pointer whitespace-nowrap border-t border-x ${
            activeSubTab === 'approval'
              ? 'bg-white text-indigo-700 border-slate-200 shadow-xs -mb-px'
              : 'text-slate-500 hover:text-slate-900 border-transparent hover:bg-slate-100/60'
          }`}
        >
          <UserCheck className="w-4 h-4 text-indigo-600" />
          Duyệt Mentor ({pendingMentors.length})
          {pendingMentors.length > 0 && (
            <span className="w-2 h-2 rounded-full bg-rose-500 animate-ping"></span>
          )}
        </button>

        <button
          onClick={() => setActiveSubTab('users')}
          className={`flex items-center gap-2 px-5 py-3 rounded-t-2xl font-bold text-xs sm:text-sm transition-all cursor-pointer whitespace-nowrap border-t border-x ${
            activeSubTab === 'users'
              ? 'bg-white text-indigo-700 border-slate-200 shadow-xs -mb-px'
              : 'text-slate-500 hover:text-slate-900 border-transparent hover:bg-slate-100/60'
          }`}
        >
          <Users className="w-4 h-4 text-indigo-600" />
          Quản lý Người dùng ({users.length})
        </button>
      </div>

      {/* --- TAB 1: CATEGORY MANAGEMENT (HÌNH 7 - 9) --- */}
      {activeSubTab === 'categories' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Add / Edit Form */}
          <div className="lg:col-span-1 bg-white rounded-2xl p-6 border border-slate-200/80 shadow-xs space-y-6 self-start">
            <div className="border-b border-slate-100 pb-4">
              <h2 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
                <Plus className="w-4 h-4 text-indigo-600" />
                {editingCategory ? 'Sửa thông tin danh mục' : 'Thêm danh mục mới'}
              </h2>
              <p className="text-xs text-slate-500 mt-1">
                Tạo Chuyên ngành (MAJOR) hoặc Kỹ năng (SKILL) dùng cho bộ lọc hệ thống.
              </p>
            </div>

            <form onSubmit={handleAddCategory} className="space-y-4 text-xs">
              <div className="space-y-2">
                <label className="font-bold text-slate-700 uppercase tracking-wider block">Tên danh mục</label>
                <input
                  type="text"
                  required
                  placeholder="Ví dụ: Công nghệ thông tin, ReactJS..."
                  value={catName}
                  onChange={(e) => setCatName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                />
              </div>

              <div className="space-y-2">
                <label className="font-bold text-slate-700 uppercase tracking-wider block">Loại danh mục</label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setCatType('MAJOR')}
                    className={`py-2 rounded-xl font-bold border transition-all cursor-pointer ${
                      catType === 'MAJOR'
                        ? 'bg-indigo-50 text-indigo-700 border-indigo-300 shadow-xs'
                        : 'bg-slate-50 text-slate-600 border-slate-200'
                    }`}
                  >
                    Chuyên ngành (MAJOR)
                  </button>
                  <button
                    type="button"
                    onClick={() => setCatType('SKILL')}
                    className={`py-2 rounded-xl font-bold border transition-all cursor-pointer ${
                      catType === 'SKILL'
                        ? 'bg-indigo-50 text-indigo-700 border-indigo-300 shadow-xs'
                        : 'bg-slate-50 text-slate-600 border-slate-200'
                    }`}
                  >
                    Kỹ năng (SKILL)
                  </button>
                </div>
              </div>

              <div className="pt-2 flex gap-2">
                {editingCategory && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingCategory(null);
                      setCatName('');
                    }}
                    className="flex-1 py-2.5 border border-slate-200 rounded-xl font-bold text-slate-600 hover:bg-slate-50 transition-colors"
                  >
                    Hủy sửa
                  </button>
                )}
                <button
                  type="submit"
                  disabled={catSubmitting}
                  className="flex-1 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold shadow-xs transition-all cursor-pointer disabled:opacity-50"
                >
                  {catSubmitting ? 'Đang lưu...' : editingCategory ? 'Cập nhật' : 'Thêm mới'}
                </button>
              </div>
            </form>
          </div>

          {/* Categories List Table */}
          <div className="lg:col-span-2 bg-white rounded-2xl p-6 border border-slate-200/80 shadow-xs space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
              <h2 className="text-base font-extrabold text-slate-900">Danh sách Chuyên ngành & Kỹ năng</h2>

              {/* Type Filter Buttons */}
              <div className="flex items-center gap-1.5 bg-slate-100 p-1 rounded-xl text-xs font-bold">
                <button
                  onClick={() => setCatFilterType('ALL')}
                  className={`px-3 py-1 rounded-lg transition-all cursor-pointer ${
                    catFilterType === 'ALL' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500'
                  }`}
                >
                  Tất cả
                </button>
                <button
                  onClick={() => setCatFilterType('MAJOR')}
                  className={`px-3 py-1 rounded-lg transition-all cursor-pointer ${
                    catFilterType === 'MAJOR' ? 'bg-white text-indigo-700 shadow-xs' : 'text-slate-500'
                  }`}
                >
                  Chuyên ngành
                </button>
                <button
                  onClick={() => setCatFilterType('SKILL')}
                  className={`px-3 py-1 rounded-lg transition-all cursor-pointer ${
                    catFilterType === 'SKILL' ? 'bg-white text-emerald-700 shadow-xs' : 'text-slate-500'
                  }`}
                >
                  Kỹ năng
                </button>
              </div>
            </div>

            {/* Table */}
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-slate-500 uppercase tracking-wider font-bold">
                    <th className="py-3 px-4">ID</th>
                    <th className="py-3 px-4">Tên danh mục</th>
                    <th className="py-3 px-4">Phân loại</th>
                    <th className="py-3 px-4 text-right">Thao tác</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-medium">
                  {filteredCategories.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="py-8 text-center text-slate-400">
                        Chưa có danh mục nào.
                      </td>
                    </tr>
                  ) : (
                    filteredCategories.map(cat => (
                      <tr key={cat.id} className="hover:bg-slate-50/70 transition-colors">
                        <td className="py-3.5 px-4 text-slate-400 font-mono">#{cat.id}</td>
                        <td className="py-3.5 px-4 font-bold text-slate-900">{cat.name}</td>
                        <td className="py-3.5 px-4">
                          <span
                            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold ${
                              cat.type === 'MAJOR'
                                ? 'bg-indigo-50 text-indigo-700 border border-indigo-100'
                                : 'bg-emerald-50 text-emerald-700 border border-emerald-100'
                            }`}
                          >
                            {cat.type === 'MAJOR' ? 'Chuyên ngành' : 'Kỹ năng'}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 text-right">
                          <div className="flex items-center justify-end gap-2">
                            <button
                              onClick={() => handleEditCategory(cat)}
                              className="p-1.5 text-slate-600 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors cursor-pointer"
                              title="Chỉnh sửa"
                            >
                              <Edit2 className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => handleDeleteCategory(cat.id)}
                              className="p-1.5 text-slate-600 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                              title="Xóa"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* --- TAB 2: MENTOR APPROVAL (HÌNH 10 - 13) --- */}
      {activeSubTab === 'approval' && (
        <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-xs space-y-6">
          <div className="flex items-center justify-between border-b border-slate-100 pb-4">
            <div>
              <h2 className="text-base font-extrabold text-slate-900">Danh sách Mentor đang chờ xét duyệt (PENDING)</h2>
              <p className="text-xs text-slate-500">Xem xét hồ sơ thông tin cá nhân của Mentor trước khi cho phép hoạt động trên hệ thống.</p>
            </div>
            <span className="px-3 py-1 rounded-full bg-amber-50 text-amber-700 border border-amber-200 text-xs font-bold">
              {pendingMentors.length} Yêu cầu chờ duyệt
            </span>
          </div>

          {pendingMentors.length === 0 ? (
            <div className="p-12 text-center space-y-3">
              <div className="w-12 h-12 bg-emerald-50 text-emerald-600 rounded-2xl mx-auto flex items-center justify-center">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <h3 className="text-base font-bold text-slate-800">Không có hồ sơ nào đang chờ duyệt</h3>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">
                Tất cả đăng ký Mentor đã được xử lý xong.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {pendingMentors.map(mentor => {
                const profile = mentor.mentorProfile || {};
                return (
                  <div
                    key={mentor.id}
                    className="bg-slate-50/70 rounded-2xl p-5 border border-slate-200/80 hover:border-indigo-300 transition-all space-y-4"
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 rounded-xl bg-gradient-to-tr from-amber-500 to-amber-700 text-white flex items-center justify-center font-bold text-lg shadow-xs">
                          {mentor.email.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <h3 className="text-base font-extrabold text-slate-900">{mentor.email.split('@')[0]}</h3>
                          <p className="text-xs text-slate-500">{mentor.email}</p>
                          <span className="text-[10px] font-mono text-slate-400">MSSV: {profile.mssv || 'N/A'}</span>
                        </div>
                      </div>
                      <span className="px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[10px] font-extrabold border border-amber-200">
                        PENDING
                      </span>
                    </div>

                    <div className="text-xs space-y-2">
                      <div className="bg-white p-3 rounded-xl border border-slate-200/60">
                        <span className="font-bold text-slate-400 uppercase tracking-wider block text-[10px]">Giới thiệu (Bio):</span>
                        <p className="text-slate-700 line-clamp-2 mt-0.5">{profile.bio || 'Chưa cập nhật bio'}</p>
                      </div>
                    </div>

                    <div className="pt-2 flex items-center gap-2">
                      <button
                        onClick={() => setSelectedMentor(mentor)}
                        className="flex-1 py-2 rounded-xl border border-slate-200 text-slate-700 hover:bg-white text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        Xem chi tiết hồ sơ
                      </button>
                      <button
                        onClick={() => handleRejectMentor(mentor.id)}
                        className="px-3 py-2 rounded-xl border border-rose-200 text-rose-600 hover:bg-rose-50 text-xs font-bold transition-all cursor-pointer"
                      >
                        Từ chối
                      </button>
                      <button
                        onClick={() => handleApproveMentor(mentor.id)}
                        className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-xs transition-all cursor-pointer"
                      >
                        Duyệt Mentor
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* --- TAB 3: USER MANAGEMENT --- */}
      {activeSubTab === 'users' && (
        <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-xs space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
            <div>
              <h2 className="text-base font-extrabold text-slate-900">Quản lý Tài khoản Người dùng</h2>
              <p className="text-xs text-slate-500">Khóa hoặc kích hoạt quyền truy cập của người dùng trên toàn hệ thống.</p>
            </div>

            {/* User Search Bar */}
            <div className="relative min-w-[240px]">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Tìm email hoặc vai trò..."
                value={userSearchTerm}
                onChange={(e) => setUserSearchTerm(e.target.value)}
                className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-slate-500 uppercase tracking-wider font-bold">
                  <th className="py-3 px-4">ID</th>
                  <th className="py-3 px-4">Email</th>
                  <th className="py-3 px-4">Vai trò (Role)</th>
                  <th className="py-3 px-4">Trạng thái</th>
                  <th className="py-3 px-4">Ngày tạo</th>
                  <th className="py-3 px-4 text-right">Khóa / Mở khóa</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium">
                {filteredUsers.map(u => {
                  const isBlocked = u.status === 'BLOCKED';
                  const isAdmin = u.role === 'ADMIN';

                  return (
                    <tr key={u.id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="py-3.5 px-4 text-slate-400 font-mono">#{u.id}</td>
                      <td className="py-3.5 px-4 font-bold text-slate-900">{u.email}</td>
                      <td className="py-3.5 px-4">
                        <span
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold ${
                            u.role === 'ADMIN'
                              ? 'bg-amber-50 text-amber-800 border border-amber-200'
                              : u.role === 'MENTOR'
                              ? 'bg-indigo-50 text-indigo-700 border border-indigo-200'
                              : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          }`}
                        >
                          {u.role}
                        </span>
                      </td>
                      <td className="py-3.5 px-4">
                        <span
                          className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md text-[10px] font-extrabold ${
                            isBlocked
                              ? 'bg-rose-50 text-rose-700 border border-rose-200'
                              : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          }`}
                        >
                          {u.status}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-slate-400">
                        {new Date(u.createdAt).toLocaleDateString('vi-VN')}
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        {!isAdmin && (
                          <button
                            onClick={() => handleToggleUserStatus(u.id, u.status)}
                            className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all cursor-pointer flex items-center gap-1.5 ml-auto ${
                              isBlocked
                                ? 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100'
                                : 'bg-rose-50 text-rose-700 border-rose-200 hover:bg-rose-100'
                            }`}
                          >
                            {isBlocked ? <Unlock className="w-3.5 h-3.5" /> : <Lock className="w-3.5 h-3.5" />}
                            {isBlocked ? 'Mở khóa' : 'Khóa TK'}
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Modal Chi tiết Hồ sơ Mentor Pending (Hình 13) */}
      {selectedMentor && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4 animate-fade-in">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl border border-slate-100 space-y-6 relative max-h-[90vh] overflow-y-auto">
            <button
              onClick={() => setSelectedMentor(null)}
              className="absolute top-6 right-6 p-2 rounded-full hover:bg-slate-100 text-slate-400 hover:text-slate-600 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-amber-500 to-amber-700 text-white flex items-center justify-center text-2xl font-black shadow-md">
                {selectedMentor.email.charAt(0).toUpperCase()}
              </div>
              <div>
                <h2 className="text-xl font-extrabold text-slate-900">{selectedMentor.email.split('@')[0]}</h2>
                <p className="text-xs text-slate-500">{selectedMentor.email}</p>
                <span className="inline-block mt-1 px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[10px] font-extrabold">
                  Chờ duyệt (PENDING)
                </span>
              </div>
            </div>

            <div className="space-y-4 text-xs">
              <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 space-y-1">
                <span className="font-bold text-slate-500 uppercase tracking-wider block">Mã số sinh viên (MSSV)</span>
                <p className="text-sm font-extrabold text-slate-900">{selectedMentor.mentorProfile?.mssv || 'N/A'}</p>
              </div>

              <div className="space-y-2">
                <span className="font-bold text-slate-500 uppercase tracking-wider block">Bio Giới thiệu</span>
                <p className="text-slate-700 bg-slate-50 p-4 rounded-2xl border border-slate-100 leading-relaxed">
                  {selectedMentor.mentorProfile?.bio || 'Chưa cập nhật.'}
                </p>
              </div>
            </div>

            <div className="pt-4 border-t border-slate-100 flex gap-3">
              <button
                onClick={() => handleRejectMentor(selectedMentor.id)}
                className="flex-1 py-3 border border-rose-200 text-rose-600 rounded-xl font-bold text-xs hover:bg-rose-50 transition-colors cursor-pointer"
              >
                Từ chối hồ sơ
              </button>
              <button
                onClick={() => handleApproveMentor(selectedMentor.id)}
                className="flex-1 py-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold text-xs shadow-md transition-all cursor-pointer"
              >
                Duyệt Hồ sơ Mentor
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
