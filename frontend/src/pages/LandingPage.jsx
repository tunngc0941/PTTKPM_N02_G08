import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  GraduationCap,
  Sparkles,
  Users,
  Calendar,
  MessageCircle,
  ShieldCheck,
  ArrowRight,
  Star,
  CheckCircle2,
  BookOpen,
  Award,
  ChevronRight,
  Clock
} from 'lucide-react';

export default function LandingPage() {
  const navigate = useNavigate();

  const featuredMentors = [
    {
      id: 1,
      name: 'Nguyễn Văn Anh',
      role: 'Mentor - K15 CNTT',
      major: 'Công nghệ phần mềm',
      skills: ['ReactJS', 'Node.js', 'System Architecture'],
      bio: 'Cố vấn hơn 20+ dự án sinh viên xuất sắc, có kinh nghiệm thực tập tại FPT Software & Viettel.',
      rating: 4.9,
      reviews: 18,
      avatar: 'A'
    },
    {
      id: 2,
      name: 'Trần Thị Bích',
      role: 'Mentor - K15 KHMT',
      major: 'Khoa học dữ liệu & AI',
      skills: ['Python', 'Machine Learning', 'PyTorch'],
      bio: 'Nghiên cứu sinh Lab AI Phenikaa, hỗ trợ sinh viên nghiên cứu khoa học và chuẩn bị hồ sơ du học.',
      rating: 5.0,
      reviews: 24,
      avatar: 'B'
    },
    {
      id: 3,
      name: 'Lê Hoàng Nam',
      role: 'Mentor - K16 Mạng máy tính',
      major: 'An toàn thông tin',
      skills: ['Penetration Testing', 'Network Security', 'Docker'],
      bio: 'Giải Nhất CTF sinh viên Phenikaa 2025, định hướng bảo mật web & hệ thống đám mây.',
      rating: 4.8,
      reviews: 15,
      avatar: 'N'
    }
  ];

  return (
    <div className="min-h-screen bg-slate-50/70 font-sans text-slate-900 flex flex-col">
      {/* ── HERO BANNER ── */}
      <section className="relative bg-gradient-to-br from-slate-950 via-indigo-950 to-slate-900 text-white overflow-hidden py-16 sm:py-24 border-b border-indigo-900/40">
        {/* Glow Effects */}
        <div className="absolute top-0 right-1/4 w-96 h-96 bg-indigo-600/20 rounded-full blur-3xl pointer-events-none"></div>
        <div className="absolute bottom-0 left-10 w-96 h-96 bg-blue-600/20 rounded-full blur-3xl pointer-events-none"></div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            {/* Hero Left Content */}
            <div className="lg:col-span-7 space-y-6 text-left">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-indigo-900/60 border border-indigo-700/60 text-indigo-200 text-xs font-bold uppercase tracking-wider backdrop-blur-md">
                <Sparkles className="w-4 h-4 text-amber-400" />
                Trường Công Nghệ Thông Tin Phenikaa
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight leading-tight bg-gradient-to-r from-white via-slate-100 to-indigo-200 bg-clip-text text-transparent">
                Nền tảng Kết Nối Mentor - Mentee Trực Tuyến
              </h1>

              <p className="text-base sm:text-lg text-indigo-200/90 leading-relaxed max-w-2xl font-medium">
                Kết nối sinh viên với các cố vấn kinh nghiệm thuộc Trường CNTT Phenikaa. Tối ưu hóa lộ trình học tập, phát triển kỹ năng thực tế và xây dựng định hướng sự nghiệp bền vững.
              </p>

              {/* Action Buttons */}
              <div className="pt-2 flex flex-wrap items-center gap-4">
                <button
                  onClick={() => navigate('/auth/register')}
                  className="px-7 py-3.5 bg-gradient-to-r from-indigo-500 to-blue-600 hover:from-indigo-600 hover:to-blue-700 text-white font-extrabold rounded-2xl shadow-xl shadow-indigo-500/25 hover:shadow-indigo-500/40 transition-all flex items-center gap-2.5 text-sm cursor-pointer group"
                >
                  Đăng ký tài khoản ngay
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </button>
                <button
                  onClick={() => navigate('/auth/login')}
                  className="px-7 py-3.5 bg-white/10 hover:bg-white/20 text-white font-extrabold rounded-2xl border border-white/20 backdrop-blur-md transition-all flex items-center gap-2 text-sm cursor-pointer"
                >
                  Đăng nhập hệ thống
                </button>
              </div>

              {/* Key Quick Highlights */}
              <div className="pt-6 border-t border-indigo-900/60 grid grid-cols-3 gap-4 text-xs font-semibold text-indigo-300">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  100% Cố vấn được xác thực
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  Đặt lịch hẹn tự động
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  Trao đổi trực tiếp 1-1
                </div>
              </div>
            </div>

            {/* Hero Right Visual Card */}
            <div className="lg:col-span-5 relative">
              <div className="bg-gradient-to-b from-indigo-900/40 to-slate-900/60 p-6 sm:p-8 rounded-3xl border border-indigo-700/40 backdrop-blur-xl shadow-2xl space-y-6">
                <div className="flex items-center justify-between border-b border-indigo-800/40 pb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-indigo-600 text-white flex items-center justify-center font-bold">
                      <GraduationCap className="w-6 h-6" />
                    </div>
                    <div>
                      <h3 className="font-extrabold text-sm text-white">Phenikaa Mentor Hub</h3>
                      <p className="text-[11px] text-indigo-300">Cố vấn học tập thông minh</p>
                    </div>
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-[11px] font-bold flex items-center gap-1">
                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                    Hoạt động 24/7
                  </span>
                </div>

                <div className="space-y-3">
                  <div className="p-4 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-xl bg-blue-500/20 text-blue-300 flex items-center justify-center font-bold text-sm">
                        <Users className="w-4 h-4" />
                      </div>
                      <div>
                        <p className="text-xs font-bold text-slate-200">500+ Sinh viên đã kết nối</p>
                        <p className="text-[10px] text-indigo-300">Hỗ trợ đa chuyên ngành CNTT</p>
                      </div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-slate-400" />
                  </div>

                  <div className="p-4 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-xl bg-amber-500/20 text-amber-300 flex items-center justify-center font-bold text-sm">
                        <Calendar className="w-4 h-4" />
                      </div>
                      <div>
                        <p className="text-xs font-bold text-slate-200">1,200+ Buổi hẹn cố vấn</p>
                        <p className="text-[10px] text-indigo-300">Đặt lịch linh hoạt theo tuần</p>
                      </div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-slate-400" />
                  </div>

                  <div className="p-4 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-xl bg-emerald-500/20 text-emerald-300 flex items-center justify-center font-bold text-sm">
                        <MessageCircle className="w-4 h-4" />
                      </div>
                      <div>
                        <p className="text-xs font-bold text-slate-200">Trò chuyện thời gian thực</p>
                        <p className="text-[10px] text-indigo-300">Giải đáp thắc mắc tức thì</p>
                      </div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-slate-400" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── FEATURES & BENEFITS SECTION ── */}
      <section className="py-16 sm:py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        <div className="text-center max-w-3xl mx-auto space-y-3">
          <span className="text-xs font-bold uppercase tracking-wider text-indigo-600 bg-indigo-50 px-3 py-1 rounded-full border border-indigo-100">
            Tính Năng Nổi Bật
          </span>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
            Giải pháp toàn diện cho hành trình Cố vấn Học tập
          </h2>
          <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
            Hệ thống được thiết kế tối ưu cho quy trình kết nối giữa Sinh viên (Mentee) và Cố vấn (Mentor) thuộc Khoa CNTT.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="bg-white rounded-3xl p-8 border border-slate-200/80 shadow-sm hover:shadow-md transition-all space-y-4">
            <div className="w-14 h-14 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center border border-indigo-100">
              <Users className="w-7 h-7" />
            </div>
            <h3 className="text-xl font-bold text-slate-900">Tìm kiếm & Lọc Mentor thông minh</h3>
            <p className="text-slate-600 text-xs sm:text-sm leading-relaxed">
              Dễ dàng tra cứu Mentor theo Chuyên ngành chính (Kỹ thuật phần mềm, KHMT, Mạng, An toàn thông tin) và danh sách Kỹ năng thế mạnh.
            </p>
          </div>

          <div className="bg-white rounded-3xl p-8 border border-slate-200/80 shadow-sm hover:shadow-md transition-all space-y-4">
            <div className="w-14 h-14 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center border border-blue-100">
              <Calendar className="w-7 h-7" />
            </div>
            <h3 className="text-xl font-bold text-slate-900">Quản lý Thời gian biểu & Đặt lịch</h3>
            <p className="text-slate-600 text-xs sm:text-sm leading-relaxed">
              Mentor tự do tạo các khung giờ rảnh theo tuần. Mentee trực tiếp chọn ca hẹn, nhận thông báo và theo dõi trạng thái lịch tư vấn.
            </p>
          </div>

          <div className="bg-white rounded-3xl p-8 border border-slate-200/80 shadow-sm hover:shadow-md transition-all space-y-4">
            <div className="w-14 h-14 rounded-2xl bg-purple-50 text-purple-600 flex items-center justify-center border border-purple-100">
              <MessageCircle className="w-7 h-7" />
            </div>
            <h3 className="text-xl font-bold text-slate-900">Khung Chat & Đánh giá Chất lượng</h3>
            <p className="text-slate-600 text-xs sm:text-sm leading-relaxed">
              Trao đổi tin nhắn trực tiếp giữa hai bên đã kết nối thành công. Đánh giá chất lượng tư vấn sau mỗi buổi hẹn để nâng cao trải nghiệm.
            </p>
          </div>
        </div>
      </section>

      {/* ── FEATURED MENTORS PREVIEW ── */}
      <section className="py-16 bg-white border-y border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-indigo-600">Đội ngũ Cố vấn</span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1">
                Các Mentor tiêu biểu sẵn sàng hỗ trợ bạn
              </h2>
            </div>
            <button
              onClick={() => navigate('/auth/login')}
              className="inline-flex items-center gap-2 text-sm font-bold text-indigo-600 hover:text-indigo-800 transition-colors cursor-pointer"
            >
              Xem tất cả Mentor
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {featuredMentors.map((mentor) => (
              <div
                key={mentor.id}
                className="bg-slate-50/80 rounded-3xl p-6 border border-slate-200/80 hover:border-indigo-200 shadow-xs hover:shadow-md transition-all space-y-5 flex flex-col justify-between"
              >
                <div className="space-y-4">
                  <div className="flex items-center gap-4">
                    <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-indigo-600 to-blue-500 text-white flex items-center justify-center text-xl font-black shadow-md">
                      {mentor.avatar}
                    </div>
                    <div>
                      <h4 className="font-extrabold text-base text-slate-900">{mentor.name}</h4>
                      <p className="text-xs text-slate-500 font-medium">{mentor.role}</p>
                      <div className="flex items-center gap-1 mt-1 text-xs font-bold text-amber-600">
                        <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-500" />
                        {mentor.rating} ({mentor.reviews} đánh giá)
                      </div>
                    </div>
                  </div>

                  <p className="text-xs text-slate-600 leading-relaxed bg-white p-3.5 rounded-2xl border border-slate-100">
                    {mentor.bio}
                  </p>

                  <div className="space-y-1.5">
                    <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">Kỹ năng chuyên môn</span>
                    <div className="flex flex-wrap gap-1.5">
                      {mentor.skills.map((s, i) => (
                        <span key={i} className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-indigo-50 text-indigo-700 border border-indigo-100">
                          {s}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <button
                  onClick={() => navigate('/auth/login')}
                  className="w-full py-2.5 rounded-xl bg-white border border-slate-200 hover:bg-indigo-50 text-indigo-700 font-bold text-xs transition-all cursor-pointer text-center"
                >
                  Đăng nhập để kết nối
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CALL TO ACTION BANNER ── */}
      <section className="py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-gradient-to-r from-indigo-900 via-indigo-800 to-blue-900 rounded-3xl p-8 sm:p-12 text-white shadow-2xl relative overflow-hidden text-center space-y-6">
          <div className="absolute top-0 right-0 -mt-10 -mr-10 w-80 h-80 bg-blue-400/20 rounded-full blur-3xl pointer-events-none"></div>
          
          <h2 className="text-3xl sm:text-4xl font-black tracking-tight max-w-2xl mx-auto">
            Sẵn sàng khám phá tiềm năng của bạn cùng Phenikaa Mentor?
          </h2>
          <p className="text-indigo-200 text-sm sm:text-base max-w-xl mx-auto">
            Đăng ký tài khoản sinh viên ngay để kết nối với các cố vấn kinh nghiệm và khởi tạo lộ trình học tập hiệu quả nhất.
          </p>

          <div className="pt-2 flex justify-center gap-4">
            <button
              onClick={() => navigate('/auth/register')}
              className="px-8 py-3.5 bg-white text-indigo-950 font-extrabold rounded-2xl hover:bg-slate-100 transition-all shadow-lg text-sm cursor-pointer"
            >
              Tạo tài khoản sinh viên
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
