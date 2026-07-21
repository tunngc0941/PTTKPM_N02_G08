import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import { bookingAPI } from '../services/api';
import {
  CalendarCheck,
  Clock,
  User,
  CheckCircle2,
  XCircle,
  Loader2,
  BookOpen,
  AlertCircle,
  ChevronRight
} from 'lucide-react';

// ── Helpers ───────────────────────────────────────────────────────────────────
function StatusBadge({ status }) {
  const map = {
    UPCOMING: { label: 'Sắp tới', cls: 'bg-blue-50 text-blue-700 border-blue-200' },
    COMPLETED: { label: 'Hoàn thành', cls: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
    CANCELLED: { label: 'Đã hủy', cls: 'bg-slate-100 text-slate-500 border-slate-200' }
  };
  const cfg = map[status] || map.UPCOMING;
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold border ${cfg.cls}`}>
      {cfg.label}
    </span>
  );
}

function BookingCard({ booking, onMarkComplete, onCancel, busy }) {
  const start = new Date(booking.availability?.start_time);
  const end = new Date(booking.availability?.end_time);
  const menteeEmail = booking.mentee?.email || 'Mentee';
  const menteeLabel = menteeEmail.split('@')[0];

  return (
    <div className={`bg-white border rounded-2xl shadow-sm overflow-hidden transition-all duration-200 hover:shadow-md ${
      booking.status === 'CANCELLED' ? 'opacity-60' : ''
    }`}>
      {/* Top stripe */}
      <div className={`h-1 w-full ${
        booking.status === 'COMPLETED' ? 'bg-emerald-400' :
        booking.status === 'CANCELLED' ? 'bg-slate-300' :
        'bg-indigo-500'
      }`} />

      <div className="p-5">
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div className="flex items-center gap-3">
            {/* Avatar */}
            <div className="w-11 h-11 rounded-xl bg-gradient-to-tr from-indigo-500 to-blue-500 flex items-center justify-center text-white font-bold text-sm shadow-sm shrink-0">
              {menteeLabel.charAt(0).toUpperCase()}
            </div>
            <div>
              <p className="font-bold text-slate-800 text-sm">{menteeLabel}</p>
              <p className="text-xs text-slate-400">{menteeEmail}</p>
            </div>
          </div>
          <StatusBadge status={booking.status} />
        </div>

        {/* Booking details */}
        <div className="mt-4 space-y-2">
          <div className="flex items-center gap-2 text-xs text-slate-600">
            <Clock className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
            <span>
              {start.toLocaleDateString('vi-VN', { weekday: 'short', day: '2-digit', month: '2-digit', year: 'numeric' })}
              {' '}
              {start.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })}
              {' — '}
              {end.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })}
            </span>
          </div>

          {booking.note && (
            <div className="flex items-start gap-2 text-xs text-slate-600">
              <BookOpen className="w-3.5 h-3.5 text-indigo-400 shrink-0 mt-0.5" />
              <span className="line-clamp-2 text-slate-500 italic">"{booking.note}"</span>
            </div>
          )}
        </div>

        {/* Action buttons — only for UPCOMING */}
        {booking.status === 'UPCOMING' && (
          <div className="mt-4 flex gap-2">
            <button
              onClick={() => onMarkComplete(booking.id)}
              disabled={busy === booking.id}
              className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 transition-colors shadow-sm shadow-emerald-200 cursor-pointer disabled:opacity-60"
            >
              {busy === booking.id ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <CheckCircle2 className="w-3.5 h-3.5" />
              )}
              Hoàn thành buổi học
            </button>
            <button
              onClick={() => onCancel(booking.id)}
              disabled={busy === booking.id}
              className="px-3 py-2 rounded-xl text-xs font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 transition-colors cursor-pointer disabled:opacity-60"
            >
              <XCircle className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {booking.status === 'COMPLETED' && !booking.review && (
          <div className="mt-3 flex items-center gap-1.5 text-xs text-emerald-600 font-medium">
            <CheckCircle2 className="w-3.5 h-3.5" />
            Đã hoàn thành — chờ Mentee đánh giá
          </div>
        )}
        {booking.status === 'COMPLETED' && booking.review && (
          <div className="mt-3 flex items-center gap-1.5 text-xs text-slate-500">
            <span>⭐ {booking.review.rating}/5</span>
            {booking.review.comment && (
              <span className="italic truncate">"{booking.review.comment}"</span>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

// ── Confirm Dialog ─────────────────────────────────────────────────────────────
function ConfirmDialog({ title, message, confirmLabel, confirmCls, onConfirm, onCancel }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in">
      <div className="w-full max-w-sm bg-white rounded-2xl shadow-2xl border border-slate-100 p-6 space-y-4">
        <div className="flex items-center gap-3">
          <AlertCircle className="w-6 h-6 text-amber-500 shrink-0" />
          <h3 className="font-bold text-slate-800">{title}</h3>
        </div>
        <p className="text-sm text-slate-600">{message}</p>
        <div className="flex gap-3">
          <button onClick={onCancel} className="flex-1 py-2.5 rounded-xl text-sm font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 transition-colors cursor-pointer">
            Hủy bỏ
          </button>
          <button onClick={onConfirm} className={`flex-1 py-2.5 rounded-xl text-sm font-semibold text-white transition-colors cursor-pointer ${confirmCls}`}>
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Main Page ──────────────────────────────────────────────────────────────────
const FILTER_TABS = [
  { id: 'all', label: 'Tất cả' },
  { id: 'UPCOMING', label: 'Sắp tới' },
  { id: 'COMPLETED', label: 'Đã hoàn thành' },
  { id: 'CANCELLED', label: 'Đã hủy' }
];

export default function MentorBookingsPage() {
  const { showToast } = useAuth();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeFilter, setActiveFilter] = useState('UPCOMING');
  const [busy, setBusy] = useState(null); // booking id being updated
  const [confirmDlg, setConfirmDlg] = useState(null);

  const fetchBookings = useCallback(async () => {
    setLoading(true);
    try {
      const res = await bookingAPI.getMyBookings();
      setBookings(res.data || []);
    } catch {
      setBookings([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchBookings(); }, [fetchBookings]);

  async function handleUpdateStatus(bookingId, status) {
    setBusy(bookingId);
    try {
      await bookingAPI.updateStatus(bookingId, status);
      const label = status === 'COMPLETED' ? 'Đã đánh dấu hoàn thành!' : 'Đã hủy lịch hẹn.';
      showToast(label, 'success');
      setBookings(prev =>
        prev.map(b => b.id === bookingId ? { ...b, status } : b)
      );
    } catch (err) {
      showToast(err.message || 'Cập nhật thất bại.', 'error');
    } finally {
      setBusy(null);
      setConfirmDlg(null);
    }
  }

  function askComplete(id) {
    setConfirmDlg({
      title: 'Xác nhận hoàn thành?',
      message: 'Bạn xác nhận buổi học với Mentee đã diễn ra thành công? Hành động này không thể hoàn tác.',
      confirmLabel: 'Xác nhận Hoàn thành',
      confirmCls: 'bg-emerald-600 hover:bg-emerald-700',
      onConfirm: () => handleUpdateStatus(id, 'COMPLETED')
    });
  }

  function askCancel(id) {
    setConfirmDlg({
      title: 'Hủy lịch hẹn?',
      message: 'Bạn chắc chắn muốn hủy buổi học này? Khung giờ sẽ được mở lại cho Mentee khác.',
      confirmLabel: 'Xác nhận Hủy',
      confirmCls: 'bg-rose-600 hover:bg-rose-700',
      onConfirm: () => handleUpdateStatus(id, 'CANCELLED')
    });
  }

  const filtered = activeFilter === 'all'
    ? bookings
    : bookings.filter(b => b.status === activeFilter);

  const counts = {
    all: bookings.length,
    UPCOMING: bookings.filter(b => b.status === 'UPCOMING').length,
    COMPLETED: bookings.filter(b => b.status === 'COMPLETED').length,
    CANCELLED: bookings.filter(b => b.status === 'CANCELLED').length
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900 flex items-center gap-2">
          <CalendarCheck className="w-7 h-7 text-indigo-600" />
          Danh sách Lịch hẹn
        </h1>
        <p className="text-sm text-slate-500 mt-0.5">
          Quản lý và theo dõi tất cả các buổi học với Mentee
        </p>
      </div>

      {/* Summary stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {FILTER_TABS.map(({ id, label }) => (
          <div key={id} className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm text-center">
            <p className="text-2xl font-extrabold text-slate-900">{counts[id]}</p>
            <p className="text-xs text-slate-500 mt-0.5 font-medium">{label}</p>
          </div>
        ))}
      </div>

      {/* Filter Tabs */}
      <div className="flex gap-2 flex-wrap">
        {FILTER_TABS.map(({ id, label }) => (
          <button
            key={id}
            onClick={() => setActiveFilter(id)}
            className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all cursor-pointer ${
              activeFilter === id
                ? 'bg-indigo-600 text-white shadow-md shadow-indigo-200'
                : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
            }`}
          >
            {label}
            {counts[id] > 0 && (
              <span className={`ml-1.5 text-xs px-1.5 py-0.5 rounded-full font-bold ${
                activeFilter === id ? 'bg-white/25 text-white' : 'bg-slate-100 text-slate-500'
              }`}>{counts[id]}</span>
            )}
          </button>
        ))}
      </div>

      {/* Bookings Grid */}
      {loading ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="w-8 h-8 animate-spin text-indigo-400" />
        </div>
      ) : filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-slate-400 bg-white rounded-2xl border border-slate-200">
          <CalendarCheck className="w-14 h-14 mb-3 text-slate-200" />
          <p className="font-semibold text-slate-500">Không có lịch hẹn nào</p>
          <p className="text-xs mt-1">
            {activeFilter === 'UPCOMING'
              ? 'Chưa có buổi học sắp tới. Mở thêm khung giờ để Mentee đặt lịch!'
              : 'Không có lịch hẹn phù hợp với bộ lọc này.'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {filtered
            .sort((a, b) => new Date(a.availability?.start_time) - new Date(b.availability?.start_time))
            .map(booking => (
              <BookingCard
                key={booking.id}
                booking={booking}
                onMarkComplete={askComplete}
                onCancel={askCancel}
                busy={busy}
              />
            ))}
        </div>
      )}

      {confirmDlg && (
        <ConfirmDialog
          {...confirmDlg}
          onCancel={() => setConfirmDlg(null)}
        />
      )}
    </div>
  );
}
