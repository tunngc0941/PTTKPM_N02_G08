import React, { useState, useEffect } from 'react';
import { connectionAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import {
  Clock,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Send,
  User,
  MessageSquare,
  RefreshCw,
  X,
  ShieldAlert,
  Award,
  ChevronRight
} from 'lucide-react';

export default function ConnectionManagementPage() {
  const { user, showToast } = useAuth();
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);

  // Reject Modal state for Mentor
  const [rejectModalOpen, setRejectModalOpen] = useState(false);
  const [selectedRequestId, setSelectedRequestId] = useState(null);
  const [rejectReason, setRejectReason] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const isMentor = user?.role === 'MENTOR';

  const fetchRequests = async () => {
    setLoading(true);
    try {
      const res = await connectionAPI.getMyRequests();
      setRequests(res.data || []);
    } catch (err) {
      showToast(err.message || 'Lỗi lấy danh sách yêu cầu kết nối', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRequests();
  }, []);

  // Mentor Accept Action
  const handleAccept = async (requestId) => {
    try {
      await connectionAPI.respondConnection(requestId, { status: 'ACCEPTED' });
      showToast('Đã chấp nhận yêu cầu kết nối!', 'success');
      fetchRequests();
    } catch (err) {
      showToast(err.message || 'Không thể chấp nhận yêu cầu', 'error');
    }
  };

  // Mentor Open Reject Modal
  const handleOpenRejectModal = (requestId) => {
    setSelectedRequestId(requestId);
    setRejectReason('');
    setRejectModalOpen(true);
  };

  // Mentor Submit Reject with reason
  const handleRejectSubmit = async (e) => {
    e.preventDefault();
    if (!selectedRequestId) return;

    setSubmitting(true);
    try {
      await connectionAPI.respondConnection(selectedRequestId, {
        status: 'REJECTED',
        reject_reason: rejectReason
      });
      showToast('Đã từ chối yêu cầu kết nối', 'info');
      setRejectModalOpen(false);
      setSelectedRequestId(null);
      fetchRequests();
    } catch (err) {
      showToast(err.message || 'Không thể từ chối yêu cầu', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  // Calculate pending count for Mentee
  const pendingCount = requests.filter(r => r.status === 'PENDING').length;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 animate-fade-in">
      {/* Header Banner */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-xs flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-indigo-50 text-indigo-700 border border-indigo-100">
            {isMentor ? <Award className="w-3.5 h-3.5 text-indigo-600" /> : <Send className="w-3.5 h-3.5 text-indigo-600" />}
            {isMentor ? 'Giao diện Mentor (Cố vấn)' : 'Giao diện Mentee (Sinh viên)'}
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
            {isMentor ? 'Quản lý yêu cầu kết nối gửi đến' : 'Lịch sử yêu cầu kết nối đã gửi'}
          </h1>
          <p className="text-xs sm:text-sm text-slate-500">
            {isMentor
              ? 'Xem và duyệt các lời nhắn xin hướng dẫn từ sinh viên Mentee.'
              : 'Theo dõi tiến độ phản hồi từ các Mentor mà bạn đã đăng ký kết nối.'}
          </p>
        </div>

        <button
          onClick={fetchRequests}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 text-xs font-bold transition-all cursor-pointer shadow-xs"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin text-indigo-600' : ''}`} />
          Làm mới
        </button>
      </div>

      {/* Mentee Notice Banner */}
      {!isMentor && (
        <div className={`p-4 rounded-2xl border text-xs flex items-center justify-between gap-4 ${
          pendingCount >= 3
            ? 'bg-amber-50 border-amber-200 text-amber-900'
            : 'bg-indigo-50/70 border-indigo-100 text-indigo-900'
        }`}>
          <div className="flex items-center gap-2.5">
            <ShieldAlert className={`w-5 h-5 shrink-0 ${pendingCount >= 3 ? 'text-amber-600' : 'text-indigo-600'}`} />
            <div>
              <p className="font-extrabold">Quy định số lượng yêu cầu kết nối:</p>
              <p className="opacity-90">
                Mỗi Mentee được gửi tối đa <strong>3 yêu cầu ở trạng thái chờ duyệt (PENDING)</strong> cùng lúc.
              </p>
            </div>
          </div>
          <div className="px-3 py-1.5 rounded-xl bg-white font-black text-xs shadow-xs border border-slate-200">
            {pendingCount} / 3 Chờ duyệt
          </div>
        </div>
      )}

      {/* Requests List Grid / Table */}
      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map(i => (
            <div key={i} className="bg-white rounded-2xl p-6 border border-slate-200/60 shadow-xs animate-pulse flex items-center justify-between">
              <div className="space-y-2 flex-1">
                <div className="h-4 bg-slate-200 rounded-md w-1/3"></div>
                <div className="h-3 bg-slate-200 rounded-md w-1/2"></div>
              </div>
              <div className="w-24 h-8 bg-slate-200 rounded-xl"></div>
            </div>
          ))}
        </div>
      ) : requests.length === 0 ? (
        <div className="bg-white rounded-3xl p-12 text-center border border-slate-200/80 shadow-xs space-y-4">
          <div className="w-16 h-16 bg-slate-100 text-slate-400 rounded-2xl mx-auto flex items-center justify-center">
            <MessageSquare className="w-8 h-8" />
          </div>
          <div className="max-w-md mx-auto space-y-1">
            <h3 className="text-lg font-extrabold text-slate-800">Chưa có yêu cầu kết nối nào</h3>
            <p className="text-xs text-slate-500">
              {isMentor
                ? 'Hiện tại chưa có Mentee nào gửi yêu cầu kết nối tới bạn.'
                : 'Bạn chưa gửi yêu cầu kết nối nào. Hãy tra cứu Mentor để bắt đầu kết nối nhé!'}
            </p>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          {requests.map(req => {
            const isPending = req.status === 'PENDING';
            const isAccepted = req.status === 'ACCEPTED';
            const isRejected = req.status === 'REJECTED';

            const partnerInfo = isMentor ? req.mentee : req.mentor;
            const partnerProfile = isMentor ? partnerInfo?.menteeProfile : partnerInfo?.mentorProfile;
            const partnerEmail = partnerInfo?.email || 'N/A';
            const partnerName = partnerEmail.split('@')[0];

            return (
              <div
                key={req.id}
                className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-xs hover:border-indigo-100 transition-all flex flex-col md:flex-row md:items-center justify-between gap-6"
              >
                {/* User & Request Detail */}
                <div className="space-y-3 flex-1">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-xl bg-gradient-to-tr from-indigo-500 to-indigo-700 text-white flex items-center justify-center font-bold text-lg shadow-xs">
                      {partnerEmail.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="text-base font-extrabold text-slate-900">{partnerName}</h3>
                        <span className="text-xs text-slate-400">
                          ({partnerEmail} - {partnerProfile?.mssv || 'N/A'})
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 flex items-center gap-1 mt-0.5">
                        <Clock className="w-3.5 h-3.5 text-slate-400" />
                        Ngày gửi: {new Date(req.createdAt).toLocaleDateString('vi-VN')} {new Date(req.createdAt).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })}
                      </p>
                    </div>
                  </div>

                  {/* Request Message */}
                  {req.message && (
                    <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-100 text-xs text-slate-700 space-y-1">
                      <span className="font-bold text-slate-400 uppercase tracking-wider block text-[10px]">
                        Lời nhắn {isMentor ? 'từ Mentee' : 'đã gửi'}:
                      </span>
                      <p className="italic leading-relaxed">{req.message}</p>
                    </div>
                  )}

                  {/* Reject Reason if any */}
                  {isRejected && req.reject_reason && (
                    <div className="bg-rose-50 p-3.5 rounded-xl border border-rose-100 text-xs text-rose-800 space-y-1">
                      <span className="font-bold text-rose-500 uppercase tracking-wider block text-[10px]">
                        Lý do từ chối:
                      </span>
                      <p className="italic">{req.reject_reason}</p>
                    </div>
                  )}
                </div>

                {/* Status & Action Buttons */}
                <div className="flex flex-col sm:flex-row md:flex-col items-start sm:items-center md:items-end justify-between gap-3 border-t md:border-t-0 border-slate-100 pt-4 md:pt-0">
                  {/* Status Badge */}
                  <div>
                    {isPending && (
                      <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-amber-50 text-amber-700 border border-amber-200">
                        <Clock className="w-3.5 h-3.5 text-amber-600 animate-pulse" />
                        Chờ duyệt (PENDING)
                      </span>
                    )}
                    {isAccepted && (
                      <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                        Đã chấp nhận (ACCEPTED)
                      </span>
                    )}
                    {isRejected && (
                      <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-rose-50 text-rose-700 border border-rose-200">
                        <XCircle className="w-3.5 h-3.5 text-rose-600" />
                        Từ chối (REJECTED)
                      </span>
                    )}
                  </div>

                  {/* Mentor Actions (Only when PENDING and user is Mentor) */}
                  {isMentor && isPending && (
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleOpenRejectModal(req.id)}
                        className="px-3.5 py-2 rounded-xl border border-rose-200 text-rose-600 hover:bg-rose-50 text-xs font-bold transition-all cursor-pointer"
                      >
                        Từ chối
                      </button>
                      <button
                        onClick={() => handleAccept(req.id)}
                        className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-xs transition-all cursor-pointer"
                      >
                        Chấp nhận
                      </button>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Modal Popup Nhập lý do từ chối (Hình 31) */}
      {rejectModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4 animate-fade-in">
          <form onSubmit={handleRejectSubmit} className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-8 shadow-2xl border border-slate-100 space-y-6 relative">
            <button
              type="button"
              onClick={() => setRejectModalOpen(false)}
              className="absolute top-6 right-6 p-2 rounded-full hover:bg-slate-100 text-slate-400 hover:text-slate-600 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="space-y-1">
              <h2 className="text-lg font-extrabold text-slate-900 flex items-center gap-2 text-rose-600">
                <XCircle className="w-5 h-5" />
                Từ chối yêu cầu kết nối
              </h2>
              <p className="text-xs text-slate-500">
                Vui lòng cung cấp lý do ngắn gọn để gửi phản hồi cho sinh viên.
              </p>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block">
                Lý do từ chối <span className="text-slate-400 font-normal">(Tùy chọn)</span>
              </label>
              <textarea
                rows={3}
                value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value)}
                placeholder="Ví dụ: Anh/chị hiện đã nhận đủ số lượng Mentee hướng dẫn trong kỳ này..."
                className="w-full p-3.5 text-xs rounded-2xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-rose-500 focus:border-rose-500 transition-all"
              />
            </div>

            <div className="pt-2 flex gap-3">
              <button
                type="button"
                onClick={() => setRejectModalOpen(false)}
                className="flex-1 py-3 border border-slate-200 rounded-xl text-slate-700 font-bold text-xs hover:bg-slate-50 transition-colors cursor-pointer"
              >
                Hủy
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="flex-1 py-3 bg-rose-600 hover:bg-rose-700 text-white rounded-xl font-bold text-xs shadow-md transition-all cursor-pointer flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {submitting ? 'Đang gửi...' : 'Xác nhận từ chối'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
