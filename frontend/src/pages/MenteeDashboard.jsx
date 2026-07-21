import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  Users,
  Calendar,
  Sparkles,
  Search,
  MessageSquare,
  Clock,
  ArrowRight,
  ShieldCheck,
  MessageCircle,
  User,
  CalendarCheck
} from 'lucide-react';

export default function MenteeDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const userName = user?.email ? user.email.split('@')[0] : 'Sinh viên';

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 animate-fade-in">
      {/* Welcome Banner (Hình 23) */}
      <div className="bg-gradient-to-r from-indigo-900 via-blue-900 to-indigo-950 rounded-3xl p-6 sm:p-10 text-white shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-indigo-500/20 rounded-full blur-3xl pointer-events-none"></div>

        <div className="relative z-10 space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-800/60 border border-indigo-700/60 text-indigo-200 text-xs font-bold">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            Trang Tổng Quan Mentee
          </div>
          <h1 className="text-2xl sm:text-4xl font-black tracking-tight">
            Xin chào, {userName}! 👋
          </h1>
          <p className="text-indigo-200/90 text-sm sm:text-base max-w-2xl leading-relaxed">
            Chào mừng bạn đến với Hệ thống Kết nối Mentor Phenikaa. Hãy tìm kiếm Mentor phù hợp hoặc kiểm tra lịch hẹn sắp tới của bạn.
          </p>

          <div className="pt-4 flex flex-wrap gap-3">
            <button
              onClick={() => navigate('/mentors')}
              className="py-3 px-5 bg-white text-indigo-950 font-bold rounded-2xl hover:bg-slate-100 transition-all shadow-md flex items-center gap-2 text-sm cursor-pointer"
            >
              <Search className="w-4 h-4 text-indigo-600" />
              Khám phá Mentor ngay
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              onClick={() => navigate('/connections')}
              className="py-3 px-5 bg-indigo-800/80 text-white font-bold rounded-2xl hover:bg-indigo-800 transition-all border border-indigo-700/80 flex items-center gap-2 text-sm cursor-pointer"
            >
              <MessageSquare className="w-4 h-4 text-indigo-300" />
              Lịch sử kết nối
            </button>
          </div>
        </div>
      </div>

      {/* Stats Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <div
          onClick={() => navigate('/connections')}
          className="bg-white rounded-3xl p-6 shadow-sm border border-slate-200/80 hover:shadow-md hover:border-indigo-200 transition-all cursor-pointer"
        >
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center border border-indigo-100">
              <Users className="w-6 h-6" />
            </div>
            <span className="text-xs font-bold text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200">
              Đã kết nối
            </span>
          </div>
          <p className="text-3xl font-black text-slate-900">2</p>
          <p className="text-slate-500 text-sm font-medium mt-1">Mentor đang hướng dẫn bạn</p>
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
              Trong tuần này
            </span>
          </div>
          <p className="text-3xl font-black text-slate-900">1</p>
          <p className="text-slate-500 text-sm font-medium mt-1">Buổi hẹn cố vấn sắp tới</p>
        </div>

        <div
          onClick={() => navigate('/mentors')}
          className="bg-white rounded-3xl p-6 shadow-sm border border-slate-200/80 hover:shadow-md hover:border-amber-200 transition-all cursor-pointer"
        >
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center border border-amber-100">
              <Sparkles className="w-6 h-6" />
            </div>
            <span className="text-xs font-bold text-amber-600 bg-amber-50 px-2.5 py-1 rounded-full border border-amber-200">
              Nổi bật
            </span>
          </div>
          <p className="text-3xl font-black text-slate-900">15+</p>
          <p className="text-slate-500 text-sm font-medium mt-1">Mentor phù hợp với ngành học</p>
        </div>
      </div>

      {/* Quick Action Cards & Upcoming Mentoring */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left 2 Cols: Upcoming Sessions */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-sm border border-slate-200/80">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                <Calendar className="w-5 h-5 text-indigo-600" />
                Lịch hẹn cố vấn gần nhất
              </h3>
              <button
                onClick={() => navigate('/schedule')}
                className="text-xs font-bold text-indigo-600 hover:text-indigo-800 transition-colors cursor-pointer"
              >
                Xem tất cả
              </button>
            </div>

            <div className="p-4 rounded-2xl bg-indigo-50/60 border border-indigo-100 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-2xl bg-indigo-600 text-white flex items-center justify-center font-bold text-lg shrink-0">
                  T
                </div>
                <div>
                  <h4 className="font-bold text-slate-900 text-base">Mentor Đỗ Công Tiến</h4>
                  <p className="text-xs text-indigo-700 font-semibold mt-0.5">Chuyên ngành: Kỹ thuật phần mềm (ReactJS / Node.js)</p>
                  <p className="text-xs text-slate-500 mt-1 flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-slate-400" />
                    Thứ Tư, 14:00 - 15:30 (Phòng B204 / Google Meet)
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => navigate('/chat')}
                  className="px-3 py-2 rounded-xl bg-white border border-slate-200 hover:bg-indigo-50 text-indigo-700 text-xs font-bold flex items-center gap-1 cursor-pointer"
                >
                  <MessageCircle className="w-3.5 h-3.5 text-indigo-600" />
                  Chat
                </button>
                <span className="px-3 py-2 rounded-xl bg-emerald-100 text-emerald-800 text-xs font-bold">
                  Đã xác nhận
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Right 1 Col: Quick Links */}
        <div className="space-y-6">
          <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-200/80 space-y-4">
            <h3 className="text-base font-bold text-slate-900">Thao tác nhanh</h3>

            <div className="space-y-2">
              <button
                onClick={() => navigate('/mentors')}
                className="w-full p-4 rounded-2xl bg-slate-50 hover:bg-indigo-50/80 border border-slate-200/80 hover:border-indigo-200 text-left transition-all group flex items-center justify-between cursor-pointer"
              >
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-indigo-100 text-indigo-600 flex items-center justify-center font-bold">
                    <Search className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="font-bold text-sm text-slate-900 group-hover:text-indigo-900">
                      Tìm kiếm Mentor
                    </p>
                    <p className="text-xs text-slate-500">Khám phá cố vấn ngành CNTT</p>
                  </div>
                </div>
                <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-indigo-600 group-hover:translate-x-1 transition-all" />
              </button>

              <button
                onClick={() => navigate('/chat')}
                className="w-full p-4 rounded-2xl bg-slate-50 hover:bg-indigo-50/80 border border-slate-200/80 hover:border-indigo-200 text-left transition-all group flex items-center justify-between cursor-pointer"
              >
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-purple-100 text-purple-600 flex items-center justify-center font-bold">
                    <MessageCircle className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="font-bold text-sm text-slate-900 group-hover:text-indigo-900">
                      Khung Chat trực tuyến
                    </p>
                    <p className="text-xs text-slate-500">Trao đổi 1-1 với Mentor</p>
                  </div>
                </div>
                <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-indigo-600 group-hover:translate-x-1 transition-all" />
              </button>

              <button
                onClick={() => navigate('/profile')}
                className="w-full p-4 rounded-2xl bg-slate-50 hover:bg-indigo-50/80 border border-slate-200/80 hover:border-indigo-200 text-left transition-all group flex items-center justify-between cursor-pointer"
              >
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-emerald-100 text-emerald-600 flex items-center justify-center font-bold">
                    <User className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="font-bold text-sm text-slate-900 group-hover:text-indigo-900">
                      Cập nhật Chuyên ngành & Skill
                    </p>
                    <p className="text-xs text-slate-500">Giúp hệ thống gợi ý Mentor chuẩn hơn</p>
                  </div>
                </div>
                <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-indigo-600 group-hover:translate-x-1 transition-all" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
