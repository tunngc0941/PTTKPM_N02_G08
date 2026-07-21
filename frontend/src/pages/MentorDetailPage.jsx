import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { mentorAPI, connectionAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import {
  GraduationCap,
  Award,
  Send,
  Star,
  UserCheck,
  ArrowLeft,
  X,
  Sparkles,
  Info,
  CheckCircle2
} from 'lucide-react';

export default function MentorDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { showToast, user } = useAuth();

  const [mentor, setMentor] = useState(null);
  const [loading, setLoading] = useState(true);
  const [requestModalOpen, setRequestModalOpen] = useState(false);
  const [requestMessage, setRequestMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    async function loadMentorDetail() {
      setLoading(true);
      try {
        const res = await mentorAPI.getMentors();
        const list = res.data || [];
        const found = list.find(m => m.id === Number(id) || m.id === id);
        if (found) {
          setMentor(found);
        } else {
          showToast('Không tìm thấy thông tin Mentor', 'error');
        }
      } catch (err) {
        showToast(err.message || 'Lỗi tải thông tin Mentor', 'error');
      } finally {
        setLoading(false);
      }
    }
    if (id) {
      loadMentorDetail();
    }
  }, [id]);

  const handleSendRequest = async (e) => {
    e.preventDefault();
    if (!mentor) return;

    setSubmitting(true);
    try {
      await connectionAPI.requestConnection({
        mentor_id: mentor.id,
        message: requestMessage
      });
      showToast('Gửi yêu cầu kết nối thành công! Đang chờ Mentor phản hồi.', 'success');
      setRequestModalOpen(false);
    } catch (err) {
      showToast(err.message || 'Không thể gửi yêu cầu kết nối', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-12 space-y-6">
        <div className="h-8 w-32 bg-slate-200 rounded-xl animate-pulse"></div>
        <div className="bg-white rounded-3xl p-8 border border-slate-200 animate-pulse space-y-6">
          <div className="flex items-center gap-4">
            <div className="w-20 h-20 bg-slate-200 rounded-2xl"></div>
            <div className="space-y-2 flex-1">
              <div className="h-6 bg-slate-200 rounded-md w-1/3"></div>
              <div className="h-4 bg-slate-200 rounded-md w-1/4"></div>
            </div>
          </div>
          <div className="h-24 bg-slate-100 rounded-2xl"></div>
        </div>
      </div>
    );
  }

  if (!mentor) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center space-y-4">
        <h2 className="text-xl font-bold text-slate-800">Không tìm thấy thông tin Mentor</h2>
        <button
          onClick={() => navigate('/mentors')}
          className="px-5 py-2.5 bg-indigo-600 text-white rounded-xl font-bold text-xs hover:bg-indigo-700 transition-colors"
        >
          Quay lại danh sách Mentor
        </button>
      </div>
    );
  }

  const profile = mentor.mentorProfile || {};
  const isMentee = user?.role === 'MENTEE';

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 animate-fade-in">
      {/* Back Button */}
      <button
        onClick={() => navigate(-1)}
        className="inline-flex items-center gap-2 text-xs font-bold text-slate-600 hover:text-indigo-600 transition-colors cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" />
        Quay lại
      </button>

      {/* Main Mentor Card */}
      <div className="bg-white rounded-3xl p-6 sm:p-10 border border-slate-200/80 shadow-md space-y-8">
        {/* Profile Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 pb-6 border-b border-slate-100">
          <div className="flex items-center gap-5">
            <div className="w-20 h-20 rounded-2xl bg-gradient-to-tr from-indigo-600 to-blue-500 text-white flex items-center justify-center text-3xl font-black shadow-lg shadow-indigo-200">
              {mentor.email ? mentor.email.charAt(0).toUpperCase() : 'M'}
            </div>
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <h1 className="text-2xl font-black text-slate-900">
                  {mentor.email ? mentor.email.split('@')[0] : `Mentor #${mentor.id}`}
                </h1>
                <span className="px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-700 text-xs font-bold border border-amber-200 flex items-center gap-1">
                  <Award className="w-3.5 h-3.5 text-amber-600" />
                  Mentor Cố vấn
                </span>
              </div>
              <p className="text-xs text-slate-500 font-medium">{mentor.email}</p>
              <div className="flex items-center gap-3 pt-1">
                <span className="inline-flex items-center gap-1 text-xs font-bold text-amber-600 bg-amber-50 px-2.5 py-0.5 rounded-md border border-amber-200">
                  <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-500" />
                  4.9 / 5.0 (Đánh giá)
                </span>
                <span className="text-xs text-slate-400 font-semibold">• MSSV: {profile.mssv || 'N/A'}</span>
              </div>
            </div>
          </div>

          {isMentee && (
            <button
              onClick={() => setRequestModalOpen(true)}
              className="px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold rounded-2xl text-xs shadow-md shadow-indigo-200 transition-all flex items-center justify-center gap-2 cursor-pointer shrink-0"
            >
              <Send className="w-4 h-4" />
              Gửi yêu cầu kết nối
            </button>
          )}
        </div>

        {/* Detailed Info Sections */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-slate-50 p-5 rounded-2xl border border-slate-100 space-y-2">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider block">Chuyên ngành chính</span>
            <p className="text-base font-extrabold text-indigo-900 flex items-center gap-2">
              <GraduationCap className="w-5 h-5 text-indigo-600" />
              {profile.major?.name || 'Công nghệ thông tin'}
            </p>
          </div>

          <div className="bg-emerald-50 p-5 rounded-2xl border border-emerald-100 space-y-2">
            <span className="text-xs font-bold text-emerald-700 uppercase tracking-wider block">Số lượng Mentee tối đa</span>
            <p className="text-base font-extrabold text-emerald-900 flex items-center gap-2">
              <UserCheck className="w-5 h-5 text-emerald-600" />
              {profile.maxMentees || 3} sinh viên / học kỳ
            </p>
          </div>
        </div>

        {/* Bio */}
        <div className="space-y-2">
          <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider">Giới thiệu bản thân & Kinh nghiệm</h3>
          <div className="p-5 rounded-2xl bg-slate-50 border border-slate-100 text-sm text-slate-700 leading-relaxed font-normal">
            {profile.bio || 'Chưa cập nhật phần giới thiệu cá nhân.'}
          </div>
        </div>

        {/* Skills */}
        <div className="space-y-3">
          <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider">Các kỹ năng chuyên môn hỗ trợ</h3>
          <div className="flex flex-wrap gap-2">
            {profile.skills && profile.skills.length > 0 ? (
              profile.skills.map(s => (
                <span
                  key={s.id}
                  className="px-3.5 py-2 rounded-xl bg-indigo-50 text-indigo-700 border border-indigo-100 font-semibold text-xs shadow-xs"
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

      {/* Modal Connection Request */}
      {requestModalOpen && (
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
                Gửi lời nhắn tới Mentor <span className="font-extrabold text-indigo-700">{mentor.email?.split('@')[0]}</span> để giới thiệu mục tiêu học tập của bạn.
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
