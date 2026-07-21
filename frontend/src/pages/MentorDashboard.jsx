import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  Award,
  Users,
  Calendar,
  Star,
  Clock,
  CheckCircle2,
  XCircle,
  ArrowRight,
  UserCheck,
  MessageCircle,
  User
} from 'lucide-react';

export default function MentorDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const userName = user?.email ? user.email.split('@')[0] : 'Mentor';

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 animate-fade-in">
      {/* Welcome Banner (Hình 24) */}
      <div className="bg-gradient-to-r from-amber-900 via-amber-950 to-slate-950 rounded-3xl p-6 sm:p-10 text-white shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-amber-500/10 rounded-full blur-3xl pointer-events-none"></div>

        <div className="relative z-10 space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/20 border border-amber-400/30 text-amber-300 text-xs font-bold">
            <Award className="w-4 h-4 text-amber-400" />
            Trang Tổng Quan Mentor
          </div>
          <h1 className="text-2xl sm:text-4xl font-black tracking-tight">
            Xin chào Cố vấn, {userName}! 🎓
          </h1>
          <p className="text-amber-200/90 text-sm sm:text-base max-w-2xl leading-relaxed">
            Cảm ơn bạn đã đồng hành cùng các sinh viên Phenikaa. Quản lý danh sách Mentee, các yêu cầu kết nối và thời gian biểu cố vấn của bạn tại đây.
          </p>

          <div className="pt-4 flex flex-wrap gap-3">
            <button
              onClick={() => navigate('/connections')}
              className="py-3 px-5 bg-amber-500 hover:bg-amber-600 text-white font-bold rounded-2xl transition-all shadow-md flex items-center gap-2 text-sm cursor-pointer"
            >
              <UserCheck className="w-4 h-4" />
              Xem danh sách yêu cầu kết nối
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              onClick={() => navigate('/schedule')}
              className="py-3 px-5 bg-amber-700/80 hover:bg-amber-700 text-white font-bold rounded-2xl transition-all border border-amber-600/80 flex items-center gap-2 text-sm cursor-pointer"
            >
              <Calendar className="w-4 h-4" />
              Quản lý thời gian biểu
            </button>
            <button
              onClick={() => navigate('/profile')}
              className="py-3 px-5 bg-white/10 hover:bg-white/20 text-white font-bold rounded-2xl transition-all border border-white/20 flex items-center gap-2 text-sm cursor-pointer"
            >
              Chỉnh sửa hồ sơ Mentor
            </button>
          </div>
        </div>
      </div>

      {/* Stats Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <div
          onClick={() => navigate('/connections')}
          className="bg-white rounded-3xl p-6 shadow-sm border border-slate-200/80 hover:shadow-md hover:border-amber-200 transition-all cursor-pointer"
        >
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center border border-amber-100">
              <UserCheck className="w-6 h-6" />
            </div>
            <span className="text-xs font-bold text-amber-700 bg-amber-50 px-2.5 py-1 rounded-full border border-amber-200">
              Chờ duyệt
            </span>
          </div>
          <p className="text-3xl font-black text-slate-900">2</p>
          <p className="text-slate-500 text-sm font-medium mt-1">Yêu cầu kết nối mới từ Mentee</p>
        </div>

        <div
          onClick={() => navigate('/schedule')}
          className="bg-white rounded-3xl p-6 shadow-sm border border-slate-200/80 hover:shadow-md hover:border-blue-200 transition-all cursor-pointer"
        >
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center border border-blue-100">
              <Calendar className="w-6 h-6" />
            </div>
            <span className="text-xs font-bold text-blue-600 bg-blue-50 px-2.5 py-1 rounded-full border border-blue-200">
              Lịch dạy
            </span>
          </div>
          <p className="text-3xl font-black text-slate-900">3</p>
          <p className="text-slate-500 text-sm font-medium mt-1">Buổi cố vấn tuần tới</p>
        </div>

        <div
          onClick={() => navigate('/connections')}
          className="bg-white rounded-3xl p-6 shadow-sm border border-slate-200/80 hover:shadow-md hover:border-indigo-200 transition-all cursor-pointer"
        >
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center border border-indigo-100">
              <Users className="w-6 h-6" />
            </div>
            <span className="text-xs font-bold text-indigo-600 bg-indigo-50 px-2.5 py-1 rounded-full border border-indigo-200">
              Sức chứa
            </span>
          </div>
          <p className="text-3xl font-black text-slate-900">3 / 5</p>
          <p className="text-slate-500 text-sm font-medium mt-1">Mentee đang hướng dẫn</p>
        </div>

        <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-200/80 hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center border border-emerald-100">
              <Star className="w-6 h-6 text-amber-500 fill-amber-500" />
            </div>
            <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200">
              Đánh giá
            </span>
          </div>
          <p className="text-3xl font-black text-slate-900">4.9 ★</p>
          <p className="text-slate-500 text-sm font-medium mt-1">Điểm chất lượng từ Mentee</p>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left 2 Cols: Connection Requests Queue */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-sm border border-slate-200/80">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                <UserCheck className="w-5 h-5 text-amber-600" />
                Hàng chờ duyệt yêu cầu kết nối
              </h3>
              <button
                onClick={() => navigate('/connections')}
                className="text-xs font-bold text-amber-700 bg-amber-50 px-3 py-1 rounded-full border border-amber-200 hover:bg-amber-100 cursor-pointer"
              >
                2 Lời mời mới
              </button>
            </div>

            <div className="space-y-4">
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-2xl bg-indigo-600 text-white flex items-center justify-center font-bold text-lg shrink-0">
                    T
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-900 text-base">Nguyễn Văn A (MSSV: 21010001)</h4>
                    <p className="text-xs text-slate-600 font-medium mt-0.5">
                      Lời nhắn: "Em chào thầy/anh! Em đang làm đồ án tốt nghiệp Web ReactJS + Express và cần được tư vấn về kiến trúc RESTful APIs."
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    onClick={() => navigate('/connections')}
                    className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs transition-all flex items-center gap-1.5 cursor-pointer shadow-sm"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    Chấp nhận
                  </button>
                  <button
                    onClick={() => navigate('/connections')}
                    className="px-3.5 py-2 rounded-xl bg-slate-200 hover:bg-slate-300 text-slate-700 font-bold text-xs transition-all flex items-center gap-1.5 cursor-pointer"
                  >
                    <XCircle className="w-4 h-4" />
                    Từ chối
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right 1 Col: Quick Links */}
        <div className="space-y-6">
          <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-200/80 space-y-4">
            <h3 className="text-base font-bold text-slate-900">Quản lý hồ sơ Cố vấn</h3>

            <div className="space-y-2">
              <button
                onClick={() => navigate('/chat')}
                className="w-full p-4 rounded-2xl bg-slate-50 hover:bg-purple-50/80 border border-slate-200/80 hover:border-purple-200 text-left transition-all group flex items-center justify-between cursor-pointer"
              >
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-purple-100 text-purple-600 flex items-center justify-center font-bold">
                    <MessageCircle className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="font-bold text-sm text-slate-900 group-hover:text-purple-900">
                      Khung Chat trực tuyến
                    </p>
                    <p className="text-xs text-slate-500">Trò chuyện với Mentee đã duyệt</p>
                  </div>
                </div>
                <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-purple-600 group-hover:translate-x-1 transition-all" />
              </button>

              <button
                onClick={() => navigate('/profile')}
                className="w-full p-4 rounded-2xl bg-slate-50 hover:bg-amber-50/80 border border-slate-200/80 hover:border-amber-200 text-left transition-all group flex items-center justify-between cursor-pointer"
              >
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-amber-100 text-amber-600 flex items-center justify-center font-bold">
                    <User className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="font-bold text-sm text-slate-900 group-hover:text-amber-900">
                      Cập nhật Kỹ năng cố vấn & Số Mentee
                    </p>
                    <p className="text-xs text-slate-500">Điều chỉnh sức chứa và môn học phụ trách</p>
                  </div>
                </div>
                <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-amber-600 group-hover:translate-x-1 transition-all" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
