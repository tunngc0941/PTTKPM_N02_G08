import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import { bookingAPI, availabilityAPI, connectionAPI, reviewAPI } from '../services/api';
import {
  CalendarCheck,
  Clock,
  Star,
  CheckCircle2,
  XCircle,
  Loader2,
  BookOpen,
  MessageSquare,
  ChevronRight,
  ChevronLeft,
  Send,
  Calendar,
  User,
  Plus,
  AlertCircle
} from 'lucide-react';

// ── Status Badge ───────────────────────────────────────────────────────────────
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

// ── Star Rating ────────────────────────────────────────────────────────────────
function StarRating({ value, onChange, readOnly = false }) {
  const [hovered, setHovered] = useState(0);
  return (
    <div className="flex gap-1">
      {[1, 2, 3, 4, 5].map(star => (
        <button
          key={star}
          type="button"
          disabled={readOnly}
          onClick={() => !readOnly && onChange(star)}
          onMouseEnter={() => !readOnly && setHovered(star)}
          onMouseLeave={() => !readOnly && setHovered(0)}
          className={`transition-transform duration-100 ${!readOnly ? 'cursor-pointer hover:scale-110' : 'cursor-default'}`}
        >
          <Star
            className={`w-7 h-7 transition-colors ${
              star <= (hovered || value) ? 'text-amber-400 fill-amber-400' : 'text-slate-200'
            }`}
          />
        </button>
      ))}
    </div>
  );
}

// ── Review Form (inline, shown only for COMPLETED without review) ──────────────
function ReviewForm({ booking, onReviewSubmitted }) {
  const { showToast } = useAuth();
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    if (rating === 0) {
      showToast('Vui lòng chọn số sao đánh giá.', 'error');
      return;
    }
    setLoading(true);
    try {
      await reviewAPI.submitReview({ booking_id: booking.id, rating, comment });
      setSubmitted(true);
      showToast('Gửi đánh giá thành công! Cảm ơn bạn.', 'success');
      onReviewSubmitted(booking.id);
    } catch (err) {
      showToast(err.message || 'Gửi đánh giá thất bại.', 'error');
    } finally {
      setLoading(false);
    }
  }

  if (submitted) {
    return (
      <div className="mt-4 px-4 py-3 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center gap-2">
        <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
        <p className="text-xs text-emerald-700 font-semibold">Đánh giá đã được gửi. Cảm ơn!</p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="mt-4 p-4 rounded-xl bg-amber-50 border border-amber-200 space-y-3">
      <p className="text-xs font-bold text-amber-700 flex items-center gap-1.5">
        <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
        Đánh giá buổi học với Mentor
      </p>
      <StarRating value={rating} onChange={setRating} />
      <textarea
        value={comment}
        onChange={e => setComment(e.target.value)}
        placeholder="Nhận xét về buổi học (tuỳ chọn)..."
        rows={2}
        className="w-full text-xs border border-amber-200 rounded-lg px-3 py-2 resize-none focus:outline-none focus:ring-2 focus:ring-amber-300 bg-white text-slate-700 placeholder-slate-300"
      />
      <button
        type="submit"
        disabled={loading || rating === 0}
        className="w-full py-2 rounded-xl text-xs font-bold text-white bg-amber-500 hover:bg-amber-600 transition-colors flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-60"
      >
        {loading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
        Gửi đánh giá
      </button>
    </form>
  );
}

// ── Booking Card ───────────────────────────────────────────────────────────────
function BookingCard({ booking, onReviewSubmitted }) {
  const start = new Date(booking.availability?.start_time);
  const end = new Date(booking.availability?.end_time);
  const mentorEmail = booking.mentor?.email || 'Mentor';
  const mentorLabel = mentorEmail.split('@')[0];
  const canReview = booking.status === 'COMPLETED' && !booking.review;

  return (
    <div className={`bg-white border rounded-2xl shadow-sm overflow-hidden transition-all duration-200 hover:shadow-md ${
      booking.status === 'CANCELLED' ? 'opacity-60' : ''
    }`}>
      <div className={`h-1 w-full ${
        booking.status === 'COMPLETED' ? 'bg-emerald-400' :
        booking.status === 'CANCELLED' ? 'bg-slate-300' : 'bg-indigo-500'
      }`} />
      <div className="p-5">
        <div className="flex items-start justify-between gap-3 flex-wrap">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-gradient-to-tr from-amber-500 to-orange-500 flex items-center justify-center text-white font-bold text-sm shadow-sm shrink-0">
              {mentorLabel.charAt(0).toUpperCase()}
            </div>
            <div>
              <p className="font-bold text-slate-800 text-sm">{mentorLabel}</p>
              <p className="text-xs text-slate-400">Mentor</p>
            </div>
          </div>
          <StatusBadge status={booking.status} />
        </div>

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
            <div className="flex items-start gap-2 text-xs text-slate-500">
              <BookOpen className="w-3.5 h-3.5 text-indigo-400 shrink-0 mt-0.5" />
              <span className="italic">"{booking.note}"</span>
            </div>
          )}
        </div>

        {/* Existing review */}
        {booking.status === 'COMPLETED' && booking.review && (
          <div className="mt-3 flex items-center gap-2 text-xs text-slate-500">
            <StarRating value={booking.review.rating} readOnly />
            {booking.review.comment && (
              <span className="italic text-slate-400">"{booking.review.comment}"</span>
            )}
          </div>
        )}

        {/* Review form */}
        {canReview && (
          <ReviewForm booking={booking} onReviewSubmitted={onReviewSubmitted} />
        )}
      </div>
    </div>
  );
}

// ── Booking Modal: 3 Steps ─────────────────────────────────────────────────────
function BookingModal({ acceptedMentors, onClose, onSuccess }) {
  const { showToast } = useAuth();
  const [step, setStep] = useState(1);
  const [selectedMentor, setSelectedMentor] = useState(null);
  const [slots, setSlots] = useState([]);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [note, setNote] = useState('');
  const [booking, setBooking] = useState(false);

  async function loadSlots(mentorId) {
    setLoadingSlots(true);
    try {
      const res = await availabilityAPI.getMyAvailabilities({ mentor_id: mentorId, is_booked: false });
      const future = (res.data || []).filter(s => new Date(s.start_time) > new Date());
      setSlots(future);
    } catch {
      setSlots([]);
    } finally {
      setLoadingSlots(false);
    }
  }

  function chooseStep1(mentor) {
    setSelectedMentor(mentor);
    setStep(2);
    loadSlots(mentor.id);
  }

  function chooseStep2(slot) {
    setSelectedSlot(slot);
    setStep(3);
  }

  async function handleBook() {
    setBooking(true);
    try {
      await bookingAPI.createBooking({ availability_id: selectedSlot.id, note });
      showToast('Đặt lịch hẹn thành công!', 'success');
      onSuccess();
    } catch (err) {
      showToast(err.message || 'Đặt lịch thất bại.', 'error');
    } finally {
      setBooking(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in">
      <div className="w-full max-w-lg bg-white rounded-2xl shadow-2xl border border-slate-100 overflow-hidden">
        {/* Header */}
        <div className="px-6 py-5 border-b border-slate-100 bg-gradient-to-r from-indigo-50 to-blue-50">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-indigo-600 flex items-center justify-center text-white shadow-md shadow-indigo-200">
                <Calendar className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-800">Đặt Lịch Hẹn Mới</h3>
                <p className="text-xs text-slate-500">
                  Bước {step} / 3 —{' '}
                  {step === 1 ? 'Chọn Mentor' : step === 2 ? 'Chọn khung giờ' : 'Xác nhận'}
                </p>
              </div>
            </div>
            <button onClick={onClose} className="text-slate-400 hover:text-slate-600 cursor-pointer transition-colors">
              <XCircle className="w-5 h-5" />
            </button>
          </div>

          {/* Progress bar */}
          <div className="mt-4 flex gap-1">
            {[1, 2, 3].map(n => (
              <div
                key={n}
                className={`h-1 flex-1 rounded-full transition-all duration-300 ${
                  n <= step ? 'bg-indigo-600' : 'bg-slate-200'
                }`}
              />
            ))}
          </div>
        </div>

        <div className="px-6 py-5">
          {/* STEP 1: Choose Mentor */}
          {step === 1 && (
            <div className="space-y-3">
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Mentor đã kết nối</p>
              {acceptedMentors.length === 0 ? (
                <div className="text-center py-10 text-slate-400">
                  <User className="w-10 h-10 mx-auto mb-2 text-slate-200" />
                  <p className="text-sm font-semibold text-slate-500">Chưa có Mentor nào</p>
                  <p className="text-xs mt-1">Vào "Quản lý Kết nối" để kết nối với Mentor trước.</p>
                </div>
              ) : (
                acceptedMentors.map(conn => {
                  const mentor = conn.mentor;
                  const label = mentor?.email?.split('@')[0] || 'Mentor';
                  return (
                    <button
                      key={conn.id}
                      onClick={() => chooseStep1({ id: mentor.id, email: mentor.email, label })}
                      className="w-full flex items-center justify-between p-4 rounded-xl border border-slate-200 hover:border-indigo-300 hover:bg-indigo-50 transition-all cursor-pointer group"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-amber-500 to-orange-500 flex items-center justify-center text-white font-bold text-sm shadow-sm shrink-0">
                          {label.charAt(0).toUpperCase()}
                        </div>
                        <div className="text-left">
                          <p className="font-bold text-sm text-slate-800">{label}</p>
                          <p className="text-xs text-slate-400">{mentor?.email}</p>
                          {mentor?.mentorProfile?.bio && (
                            <p className="text-xs text-slate-500 mt-0.5 line-clamp-1 italic">
                              {mentor.mentorProfile.bio}
                            </p>
                          )}
                        </div>
                      </div>
                      <ChevronRight className="w-4 h-4 text-slate-300 group-hover:text-indigo-500 transition-colors" />
                    </button>
                  );
                })
              )}
            </div>
          )}

          {/* STEP 2: Choose Slot */}
          {step === 2 && (
            <div className="space-y-3">
              <div className="flex items-center gap-2 mb-1">
                <button onClick={() => { setStep(1); setSelectedSlot(null); }} className="text-slate-400 hover:text-slate-600 cursor-pointer">
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                  Khung giờ trống của <span className="text-indigo-600">{selectedMentor?.label}</span>
                </p>
              </div>

              {loadingSlots ? (
                <div className="flex justify-center py-10">
                  <Loader2 className="w-6 h-6 animate-spin text-indigo-400" />
                </div>
              ) : slots.length === 0 ? (
                <div className="text-center py-10 text-slate-400">
                  <Clock className="w-10 h-10 mx-auto mb-2 text-slate-200" />
                  <p className="text-sm font-semibold text-slate-500">Không có khung giờ trống</p>
                  <p className="text-xs mt-1">Mentor chưa thiết lập thời gian rảnh cho tuần này.</p>
                </div>
              ) : (
                <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
                  {slots.map(slot => {
                    const start = new Date(slot.start_time);
                    const end = new Date(slot.end_time);
                    return (
                      <button
                        key={slot.id}
                        onClick={() => chooseStep2(slot)}
                        className="w-full flex items-center justify-between p-4 rounded-xl border border-slate-200 hover:border-indigo-300 hover:bg-indigo-50 transition-all cursor-pointer group"
                      >
                        <div className="flex items-center gap-3 text-left">
                          <div className="w-10 h-10 rounded-xl bg-indigo-50 flex items-center justify-center shrink-0">
                            <Clock className="w-5 h-5 text-indigo-600" />
                          </div>
                          <div>
                            <p className="font-bold text-sm text-slate-800">
                              {start.toLocaleDateString('vi-VN', { weekday: 'long', day: '2-digit', month: '2-digit' })}
                            </p>
                            <p className="text-xs text-slate-500 mt-0.5">
                              {start.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })}
                              {' — '}
                              {end.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })}
                            </p>
                          </div>
                        </div>
                        <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 shrink-0">
                          Còn trống
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* STEP 3: Confirm */}
          {step === 3 && (
            <div className="space-y-4">
              <div className="flex items-center gap-2 mb-1">
                <button onClick={() => { setStep(2); setSelectedSlot(null); }} className="text-slate-400 hover:text-slate-600 cursor-pointer">
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Xác nhận thông tin</p>
              </div>

              {/* Summary card */}
              <div className="rounded-xl border border-indigo-100 bg-indigo-50/60 p-4 space-y-3">
                <div className="flex items-center gap-2 text-sm text-slate-700">
                  <User className="w-4 h-4 text-indigo-500 shrink-0" />
                  <span className="font-semibold">Mentor:</span>
                  <span>{selectedMentor?.label}</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-slate-700">
                  <Clock className="w-4 h-4 text-indigo-500 shrink-0" />
                  <span className="font-semibold">Thời gian:</span>
                  <span>
                    {new Date(selectedSlot?.start_time).toLocaleDateString('vi-VN', { weekday: 'short', day: '2-digit', month: '2-digit' })}
                    {' '}
                    {new Date(selectedSlot?.start_time).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })}
                    {' — '}
                    {new Date(selectedSlot?.end_time).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
              </div>

              {/* Note */}
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                  Chủ đề / Nội dung buổi học <span className="text-slate-400 font-normal">(tuỳ chọn)</span>
                </label>
                <textarea
                  value={note}
                  onChange={e => setNote(e.target.value)}
                  placeholder="VD: Hỏi về đồ án ReactJS, ôn luyện giải thuật, định hướng thực tập..."
                  rows={3}
                  className="w-full text-sm border border-slate-200 rounded-xl px-4 py-2.5 resize-none focus:outline-none focus:ring-2 focus:ring-indigo-300 focus:border-indigo-400 placeholder-slate-300 text-slate-700"
                />
              </div>

              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={onClose}
                  className="flex-1 py-3 rounded-xl text-sm font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 transition-colors cursor-pointer"
                >
                  Hủy
                </button>
                <button
                  type="button"
                  onClick={handleBook}
                  disabled={booking}
                  className="flex-1 py-3 rounded-xl text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 transition-colors flex items-center justify-center gap-2 shadow-md shadow-indigo-200 cursor-pointer disabled:opacity-60"
                >
                  {booking ? <Loader2 className="w-4 h-4 animate-spin" /> : <CalendarCheck className="w-4 h-4" />}
                  Xác nhận đặt lịch
                </button>
              </div>
            </div>
          )}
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

export default function MenteeBookingsPage() {
  const { showToast } = useAuth();
  const [bookings, setBookings] = useState([]);
  const [acceptedConnections, setAcceptedConnections] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeFilter, setActiveFilter] = useState('all');
  const [showModal, setShowModal] = useState(false);

  const fetchAll = useCallback(async () => {
    setLoading(true);
    try {
      const [bookRes, connRes] = await Promise.all([
        bookingAPI.getMyBookings(),
        connectionAPI.getMyRequests()
      ]);
      setBookings(bookRes.data || []);
      const accepted = (connRes.data || []).filter(c => c.status === 'ACCEPTED');
      setAcceptedConnections(accepted);
    } catch {
      setBookings([]);
      setAcceptedConnections([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchAll(); }, [fetchAll]);

  function handleReviewSubmitted(bookingId) {
    // Mark locally that a review was submitted (will re-fetch to get actual data)
    setBookings(prev =>
      prev.map(b => b.id === bookingId ? { ...b, review: { rating: 0 } } : b)
    );
    setTimeout(fetchAll, 1000);
  }

  function handleBookingSuccess() {
    setShowModal(false);
    fetchAll();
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

  const pendingReviews = bookings.filter(b => b.status === 'COMPLETED' && !b.review).length;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 flex items-center gap-2">
            <CalendarCheck className="w-7 h-7 text-indigo-600" />
            Lịch hẹn của tôi
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Xem và quản lý các buổi học đã đặt với Mentor
          </p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold transition-all shadow-md shadow-indigo-200 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          Đặt lịch hẹn mới
        </button>
      </div>

      {/* Pending review alert */}
      {pendingReviews > 0 && (
        <div
          onClick={() => setActiveFilter('COMPLETED')}
          className="flex items-center gap-3 px-5 py-3.5 rounded-xl bg-amber-50 border border-amber-200 cursor-pointer hover:bg-amber-100 transition-colors"
        >
          <Star className="w-5 h-5 text-amber-500 fill-amber-400 shrink-0" />
          <p className="text-sm font-semibold text-amber-800">
            Bạn có <span className="underline">{pendingReviews} buổi học</span> chờ đánh giá Mentor!
          </p>
          <ChevronRight className="w-4 h-4 text-amber-500 ml-auto" />
        </div>
      )}

      {/* Stats */}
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

      {/* Bookings */}
      {loading ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="w-8 h-8 animate-spin text-indigo-400" />
        </div>
      ) : filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-slate-400 bg-white rounded-2xl border border-slate-200">
          <CalendarCheck className="w-14 h-14 mb-3 text-slate-200" />
          <p className="font-semibold text-slate-500">Không có lịch hẹn nào</p>
          <p className="text-xs mt-1 text-slate-400">
            {activeFilter === 'all' || activeFilter === 'UPCOMING'
              ? 'Bấm "Đặt lịch hẹn mới" để bắt đầu.'
              : 'Không có kết quả phù hợp bộ lọc.'}
          </p>
          {(activeFilter === 'all' || activeFilter === 'UPCOMING') && (
            <button
              onClick={() => setShowModal(true)}
              className="mt-4 inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4" /> Đặt lịch hẹn ngay
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {filtered
            .sort((a, b) => {
              // UPCOMING first, then by date
              if (a.status === 'UPCOMING' && b.status !== 'UPCOMING') return -1;
              if (b.status === 'UPCOMING' && a.status !== 'UPCOMING') return 1;
              return new Date(a.availability?.start_time) - new Date(b.availability?.start_time);
            })
            .map(booking => (
              <BookingCard
                key={booking.id}
                booking={booking}
                onReviewSubmitted={handleReviewSubmitted}
              />
            ))}
        </div>
      )}

      {/* Booking Modal */}
      {showModal && (
        <BookingModal
          acceptedMentors={acceptedConnections}
          onClose={() => setShowModal(false)}
          onSuccess={handleBookingSuccess}
        />
      )}
    </div>
  );
}
