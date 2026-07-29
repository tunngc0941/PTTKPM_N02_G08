import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { mentorAPI, userAPI, connectionAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import {
  Search,
  Filter,
  GraduationCap,
  Award,
  Send,
  Star,
  UserCheck,
  X,
  CheckCircle2,
  AlertCircle,
  Sparkles,
  BookOpen,
  ChevronRight,
  RefreshCw,
  Info
} from 'lucide-react';

export default function MentorSearchPage() {
  const navigate = useNavigate();
  const { showToast } = useAuth();
  const [mentors, setMentors] = useState([]);
  const [majors, setMajors] = useState([]);
  const [skills, setSkills] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedMajor, setSelectedMajor] = useState('');
  const [selectedSkills, setSelectedSkills] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  
  // Modal states
  const [selectedMentor, setSelectedMentor] = useState(null);
  const [requestModalOpen, setRequestModalOpen] = useState(false);
  const [requestMessage, setRequestMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Fetch categories (Majors & Skills)
  useEffect(() => {
    async function loadCategories() {
      try {
        const res = await userAPI.getProfile();
        if (res?.data?.categories) {
          setMajors(res.data.categories.majors || []);
          setSkills(res.data.categories.skills || []);
        }
      } catch (err) {
        console.error('Failed to load categories', err);
      }
    }
    loadCategories();
  }, []);

  // Fetch mentors list
  const fetchMentors = async () => {
    setLoading(true);
    try {
      // If we have selectedSkills, we can filter or pass first skill_id
      const skillId = selectedSkills.length > 0 ? selectedSkills[0] : null;
      const res = await mentorAPI.getMentors({
        major_id: selectedMajor || undefined,
        skill_id: skillId || undefined,
        search: searchTerm || undefined
      });
      let result = res.data || [];

      // If multiple skills selected, filter locally for all checked skills
      if (selectedSkills.length > 1) {
        result = result.filter(mentor => {
          const mentorSkillIds = mentor.mentorProfile?.skills?.map(s => s.id) || [];
          return selectedSkills.every(sId => mentorSkillIds.includes(Number(sId)));
        });
      }

      setMentors(result);
    } catch (err) {
      showToast(err.message || 'Lỗi tải danh sách Mentor', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMentors();
  }, [selectedMajor, selectedSkills, searchTerm]);

  const toggleSkill = (skillId) => {
    setSelectedSkills(prev =>
      prev.includes(skillId)
        ? prev.filter(id => id !== skillId)
        : [...prev, skillId]
    );
  };

  const handleOpenDetail = (mentor) => {
    setSelectedMentor(mentor);
  };

  const handleOpenRequest = (mentor) => {
    setSelectedMentor(mentor);
    setRequestMessage('');
    setRequestModalOpen(true);
  };

  const handleSendRequest = async (e) => {
    e.preventDefault();
    if (!selectedMentor) return;

    setSubmitting(true);
    try {
      await connectionAPI.requestConnection({
        mentor_id: selectedMentor.id,
        message: requestMessage
      });
      showToast('Gửi yêu cầu kết nối thành công! Đang chờ Mentor phản hồi.', 'success');
      setRequestModalOpen(false);
      setSelectedMentor(null);
    } catch (err) {
      showToast(err.message || 'Không thể gửi yêu cầu kết nối', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 animate-fade-in">
      {/* Header Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-indigo-900 via-indigo-800 to-blue-900 text-white p-8 sm:p-10 shadow-xl border border-indigo-700/30">
        <div className="absolute right-0 top-0 -mt-10 -mr-10 w-96 h-96 bg-blue-500/20 rounded-full blur-3xl pointer-events-none"></div>
        <div className="relative z-10 max-w-3xl space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-indigo-200 backdrop-blur-md text-xs font-bold uppercase tracking-wider border border-white/10">
            <Sparkles className="w-3.5 h-3.5 text-amber-300" />
            Tìm kiếm Mentor phù hợp
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
            Kết nối với các Mentor giàu kinh nghiệm
          </h1>
          <p className="text-indigo-100 text-sm sm:text-base leading-relaxed opacity-90">
            Lựa chọn Mentor theo Chuyên ngành và Kỹ năng thế mạnh để được tư vấn lộ trình học tập, định hướng sự nghiệp và các dự án thực tế tại Trường CNTT Phenikaa.
          </p>
        </div>
      </div>

      {/* Main Content Layout: Filters Sidebar + Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Left Filter Sidebar */}
        <aside className="lg:col-span-1 space-y-6">
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200/80 space-y-6 sticky top-24">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <Filter className="w-4 h-4 text-indigo-600" />
                Bộ lọc tìm kiếm
              </h2>
              {(selectedMajor || selectedSkills.length > 0 || searchTerm) && (
                <button
                  onClick={() => {
                    setSelectedMajor('');
                    setSelectedSkills([]);
                    setSearchTerm('');
                  }}
                  className="text-xs font-semibold text-indigo-600 hover:text-indigo-800 transition-colors cursor-pointer"
                >
                  Xóa lọc
                </button>
              )}
            </div>

            {/* Keyword Search */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">Từ khóa tìm kiếm</label>
              <div className="relative">
                <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  placeholder="Nhập tên, email hoặc MSSV..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 rounded-xl text-sm border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all"
                />
              </div>
            </div>

            {/* Major Dropdown */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">Chuyên ngành</label>
              <select
                value={selectedMajor}
                onChange={(e) => setSelectedMajor(e.target.value)}
                className="w-full px-3 py-2 rounded-xl text-sm border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all bg-white"
              >
                <option value="">Tất cả chuyên ngành</option>
                {majors.map(m => (
                  <option key={m.id} value={m.id}>{m.name}</option>
                ))}
              </select>
            </div>

            {/* Skills Checkboxes / Badges */}
            <div className="space-y-3">
              <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block">
                Kỹ năng thế mạnh ({selectedSkills.length})
              </label>
              <div className="flex flex-wrap gap-2 max-h-56 overflow-y-auto pr-1">
                {skills.map(skill => {
                  const isChecked = selectedSkills.includes(skill.id);
                  return (
                    <button
                      key={skill.id}
                      onClick={() => toggleSkill(skill.id)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all cursor-pointer flex items-center gap-1.5 ${
                        isChecked
                          ? 'bg-indigo-600 text-white border-indigo-600 shadow-xs'
                          : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      {skill.name}
                      {isChecked && <X className="w-3 h-3 text-white" />}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </aside>

        {/* Right Mentor Cards Grid */}
        <main className="lg:col-span-3 space-y-6">
          {/* Status Bar */}
          <div className="flex items-center justify-between bg-white px-6 py-4 rounded-2xl shadow-sm border border-slate-200/80">
            <p className="text-sm font-semibold text-slate-600">
              Hiển thị <span className="font-extrabold text-indigo-600">{mentors.length}</span> Mentor phù hợp
            </p>
            <button
              onClick={fetchMentors}
              className="p-2 text-slate-500 hover:text-indigo-600 rounded-xl hover:bg-slate-50 transition-all cursor-pointer"
              title="Tải lại danh sách"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin text-indigo-600' : ''}`} />
            </button>
          </div>

          {/* Cards */}
          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {[1, 2, 3, 4].map(i => (
                <div key={i} className="bg-white rounded-2xl p-6 border border-slate-200/60 shadow-xs animate-pulse space-y-4">
                  <div className="flex items-center gap-4">
                    <div className="w-14 h-14 bg-slate-200 rounded-2xl"></div>
                    <div className="space-y-2 flex-1">
                      <div className="h-4 bg-slate-200 rounded-md w-3/4"></div>
                      <div className="h-3 bg-slate-200 rounded-md w-1/2"></div>
                    </div>
                  </div>
                  <div className="h-12 bg-slate-100 rounded-xl"></div>
                  <div className="h-8 bg-slate-200 rounded-xl"></div>
                </div>
              ))}
            </div>
          ) : mentors.length === 0 ? (
            <div className="bg-white rounded-3xl p-12 text-center border border-slate-200/80 shadow-xs space-y-4">
              <div className="w-16 h-16 bg-indigo-50 text-indigo-500 rounded-2xl mx-auto flex items-center justify-center">
                <Search className="w-8 h-8" />
              </div>
              <div className="max-w-md mx-auto space-y-2">
                <h3 className="text-lg font-extrabold text-slate-800">Không tìm thấy Mentor phù hợp</h3>
                <p className="text-xs text-slate-500">
                  Hãy thử điều chỉnh lại bộ lọc chuyên ngành hoặc kỹ năng để xem thêm danh sách Mentor sẵn sàng hỗ trợ bạn.
                </p>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {mentors.map(mentor => {
                const profile = mentor.mentorProfile || {};
                return (
                  <div
                    key={mentor.id}
                    className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-xs hover:shadow-md hover:border-indigo-200 transition-all flex flex-col justify-between space-y-5 group"
                  >
                    {/* Header: Avatar & Main Info */}
                    <div className="space-y-4">
                      <div className="flex items-start justify-between">
                        <div className="flex items-center gap-3.5">
                          <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-indigo-600 to-blue-500 text-white flex items-center justify-center text-xl font-black shadow-md shadow-indigo-100 group-hover:scale-105 transition-transform">
                            {mentor.email ? mentor.email.charAt(0).toUpperCase() : 'M'}
                          </div>
                          <div>
                            <h3 className="text-base font-extrabold text-slate-900 group-hover:text-indigo-600 transition-colors">
                              {mentor.email ? mentor.email.split('@')[0] : `Mentor #${mentor.id}`}
                            </h3>
                            <p className="text-xs text-slate-500">{mentor.email}</p>
                            <span className="inline-flex items-center gap-1 mt-1 text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-100">
                              <GraduationCap className="w-3 h-3 text-emerald-600" />
                              {profile.major?.name || 'Chuyên ngành CNTT'}
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Bio Excerpt */}
                      <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed bg-slate-50 p-3 rounded-xl border border-slate-100">
                        {profile.bio || 'Chưa cập nhật giới thiệu cá nhân.'}
                      </p>

                      {/* Skills Badges */}
                      <div className="space-y-1.5">
                        <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Kỹ năng thế mạnh</span>
                        <div className="flex flex-wrap gap-1.5">
                          {profile.skills && profile.skills.length > 0 ? (
                            profile.skills.map(s => (
                              <span
                                key={s.id}
                                className="px-2.5 py-1 rounded-lg text-xs font-medium bg-indigo-50 text-indigo-700 border border-indigo-100/80"
                              >
                                {s.name}
                              </span>
                            ))
                          ) : (
                            <span className="text-xs text-slate-400 italic">Chưa đăng ký kỹ năng</span>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="pt-3 border-t border-slate-100 flex items-center gap-3">
                      <button
                        onClick={() => navigate(`/mentors/${mentor.id}`)}
                        className="flex-1 px-4 py-2.5 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 text-xs font-bold transition-all cursor-pointer text-center"
                      >
                        Xem chi tiết
                      </button>
                      <button
                        onClick={() => handleOpenRequest(mentor)}
                        className="flex-1 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-xs transition-all cursor-pointer flex items-center justify-center gap-1.5"
                      >
                        <Send className="w-3.5 h-3.5" />
                        Gửi yêu cầu
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </main>
      </div>

      {/* Modal: Xem chi tiết Mentor */}
      {selectedMentor && !requestModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4 animate-fade-in">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl border border-slate-100 space-y-6 relative max-h-[90vh] overflow-y-auto">
            <button
              onClick={() => setSelectedMentor(null)}
              className="absolute top-6 right-6 p-2 rounded-full hover:bg-slate-100 text-slate-400 hover:text-slate-600 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Profile Header */}
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-indigo-600 to-blue-500 text-white flex items-center justify-center text-2xl font-black shadow-md">
                {selectedMentor.email ? selectedMentor.email.charAt(0).toUpperCase() : 'M'}
              </div>
              <div>
                <h2 className="text-xl font-extrabold text-slate-900">
                  {selectedMentor.email ? selectedMentor.email.split('@')[0] : `Mentor #${selectedMentor.id}`}
                </h2>
                <p className="text-xs text-slate-500">{selectedMentor.email}</p>
                <div className="flex items-center gap-2 mt-1">
                  <span className="inline-flex items-center gap-1 text-xs font-bold text-amber-600 bg-amber-50 px-2 py-0.5 rounded-md border border-amber-200">
                    <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-500" />
                    4.9 / 5.0 (Đánh giá)
                  </span>
                  <span className="text-xs text-slate-400">• MSSV: {selectedMentor.mentorProfile?.mssv || 'N/A'}</span>
                </div>
              </div>
            </div>

            {/* Info Grid */}
            <div className="space-y-4 text-xs">
              <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 space-y-1">
                <span className="font-bold text-slate-500 uppercase tracking-wider block">Chuyên ngành chính</span>
                <p className="text-sm font-extrabold text-indigo-900">
                  {selectedMentor.mentorProfile?.major?.name || 'Chưa đăng ký chuyên ngành'}
                </p>
              </div>

              <div className="space-y-2">
                <span className="font-bold text-slate-500 uppercase tracking-wider block">Giới thiệu bản thân (Bio)</span>
                <p className="text-slate-700 bg-slate-50 p-4 rounded-2xl border border-slate-100 leading-relaxed text-xs">
                  {selectedMentor.mentorProfile?.bio || 'Chưa cập nhật giới thiệu.'}
                </p>
              </div>

              <div className="space-y-2">
                <span className="font-bold text-slate-500 uppercase tracking-wider block">Các kỹ năng chuyên môn</span>
                <div className="flex flex-wrap gap-2">
                  {selectedMentor.mentorProfile?.skills?.map(s => (
                    <span key={s.id} className="px-3 py-1.5 rounded-xl bg-indigo-50 text-indigo-700 border border-indigo-100 font-semibold text-xs">
                      {s.name}
                    </span>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-between bg-emerald-50 text-emerald-800 p-3.5 rounded-2xl border border-emerald-200">
                <span className="font-medium flex items-center gap-1.5">
                  <UserCheck className="w-4 h-4 text-emerald-600" />
                  Số lượng Mentee tối đa:
                </span>
                <span className="font-extrabold text-sm">{selectedMentor.mentorProfile?.maxMentees || 3} sinh viên</span>
              </div>
            </div>

            {/* Action */}
            <div className="pt-4 border-t border-slate-100 flex gap-3">
              <button
                onClick={() => setSelectedMentor(null)}
                className="flex-1 py-3 border border-slate-200 rounded-xl text-slate-700 font-bold text-xs hover:bg-slate-50 transition-colors cursor-pointer"
              >
                Đóng
              </button>
              <button
                onClick={() => handleOpenRequest(selectedMentor)}
                className="flex-1 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold text-xs shadow-md transition-all cursor-pointer flex items-center justify-center gap-2"
              >
                <Send className="w-4 h-4" />
                Gửi yêu cầu kết nối
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal: Form gửi Lời nhắn yêu cầu kết nối */}
      {requestModalOpen && selectedMentor && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4 animate-fade-in">
          <form onSubmit={handleSendRequest} className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl border border-slate-100 space-y-6 relative">
            <button
              type="button"
              onClick={() => setRequestModalOpen(false)}
              className="absolute top-6 right-6 p-2 rounded-full hover:bg-slate-100 text-slate-400 hover:text-slate-600 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="space-y-1">
              <h2 className="text-xl font-extrabold text-slate-900 flex items-center gap-2">
                <Send className="w-5 h-5 text-indigo-600" />
                Gửi yêu cầu kết nối Mentor
              </h2>
              <p className="text-xs text-slate-500">
                Gửi lời nhắn tới Mentor <span className="font-extrabold text-indigo-700">{selectedMentor.email?.split('@')[0]}</span> để giới thiệu mục tiêu học tập của bạn.
              </p>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block">
                Lời nhắn gửi Mentor <span className="text-slate-400 font-normal">(Không bắt buộc)</span>
              </label>
              <textarea
                rows={4}
                value={requestMessage}
                onChange={(e) => setRequestMessage(e.target.value)}
                placeholder="Ví dụ: Chào anh/chị, em là sinh viên K16 chuyên ngành CNTT. Em mong muốn được anh/chị hỗ trợ định hướng lập trình Web và chọn đề tài tốt nghiệp..."
                className="w-full p-3.5 text-xs rounded-2xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all"
              />
            </div>

            <div className="bg-amber-50 border border-amber-200 p-3.5 rounded-2xl flex items-start gap-2 text-xs text-amber-800">
              <Info className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
              <p>
                Theo quy định hệ thống, bạn có thể gửi tối đa <strong>3 yêu cầu ở trạng thái chờ duyệt</strong> cùng lúc.
              </p>
            </div>

            <div className="pt-2 flex gap-3">
              <button
                type="button"
                onClick={() => setRequestModalOpen(false)}
                className="flex-1 py-3 border border-slate-200 rounded-xl text-slate-700 font-bold text-xs hover:bg-slate-50 transition-colors cursor-pointer"
              >
                Hủy bỏ
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="flex-1 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold text-xs shadow-md transition-all cursor-pointer flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {submitting ? 'Đang gửi...' : 'Xác nhận gửi'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
