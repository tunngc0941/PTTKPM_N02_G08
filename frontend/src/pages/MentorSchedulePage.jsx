import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import { availabilityAPI } from '../services/api';
import {
  Calendar,
  Clock,
  Plus,
  Trash2,
  CheckCircle2,
  XCircle,
  Loader2,
  CalendarPlus,
  Info,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';

// ── Helpers ───────────────────────────────────────────────────────────────────
const DAY_LABELS = ['Thứ 2', 'Thứ 3', 'Thứ 4', 'Thứ 5', 'Thứ 6', 'Thứ 7', 'CN'];
const DAY_LABELS_SHORT = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'];
const HOURS = Array.from({ length: 16 }, (_, i) => i + 7); // 7h → 22h

function getMondayOfWeek(date) {
  const d = new Date(date);
  const day = d.getDay(); // 0=Sun
  const diff = day === 0 ? -6 : 1 - day;
  d.setDate(d.getDate() + diff);
  d.setHours(0, 0, 0, 0);
  return d;
}

function addDays(date, n) {
  const d = new Date(date);
  d.setDate(d.getDate() + n);
  return d;
}

function formatDate(date) {
  return date.toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit' });
}

function formatDateTime(iso) {
  if (!iso) return '';
  const d = new Date(iso);
  return d.toLocaleString('vi-VN', {
    weekday: 'short', day: '2-digit', month: '2-digit',
    hour: '2-digit', minute: '2-digit'
  });
}

function getStatusBadge(slot) {
  if (slot.is_booked) {
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 text-xs font-semibold rounded-full bg-amber-50 text-amber-700 border border-amber-200">
        <CheckCircle2 className="w-3 h-3" /> Đã đặt
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 px-2 py-0.5 text-xs font-semibold rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
      <CheckCircle2 className="w-3 h-3" /> Còn trống
    </span>
  );
}

// ── Add Slot Modal ─────────────────────────────────────────────────────────────
function AddSlotModal({ onClose, onSuccess, weekDates }) {
  const [selectedDay, setSelectedDay] = useState(0);
  const [selectedHour, setSelectedHour] = useState(9);
  const [duration, setDuration] = useState(60);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const base = new Date(weekDates[selectedDay]);
      const start = new Date(base);
      start.setHours(selectedHour, 0, 0, 0);
      const end = new Date(start.getTime() + duration * 60 * 1000);

      if (start <= new Date()) {
        setError('Khung giờ phải ở tương lai.');
        setLoading(false);
        return;
      }

      await availabilityAPI.createSlot({
        start_time: start.toISOString(),
        end_time: end.toISOString()
      });
      onSuccess();
    } catch (err) {
      setError(err.message || 'Tạo khung giờ thất bại.');
    } finally {
      setLoading(false);
    }
  }

  const previewDate = weekDates[selectedDay];
  const previewStart = previewDate ? (() => {
    const d = new Date(previewDate);
    d.setHours(selectedHour, 0, 0, 0);
    return d;
  })() : null;
  const previewEnd = previewStart ? new Date(previewStart.getTime() + duration * 60 * 1000) : null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-2xl border border-slate-100 overflow-hidden">
        {/* Header */}
        <div className="px-6 py-5 border-b border-slate-100 bg-gradient-to-r from-indigo-50 to-blue-50">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-600 flex items-center justify-center text-white shadow-md shadow-indigo-200">
              <CalendarPlus className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-800">Thêm Khung Giờ Rảnh</h3>
              <p className="text-xs text-slate-500">Chọn ngày, giờ và thời lượng buổi học</p>
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="px-6 py-5 space-y-5">
          {/* Day Picker */}
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2">Ngày trong tuần</label>
            <div className="grid grid-cols-7 gap-1">
              {DAY_LABELS_SHORT.map((label, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setSelectedDay(idx)}
                  className={`flex flex-col items-center py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                    selectedDay === idx
                      ? 'bg-indigo-600 text-white shadow-md shadow-indigo-200'
                      : 'bg-slate-50 text-slate-600 hover:bg-indigo-50 hover:text-indigo-700'
                  }`}
                >
                  <span>{label}</span>
                  {weekDates[idx] && (
                    <span className={`text-[10px] mt-0.5 ${selectedDay === idx ? 'text-indigo-100' : 'text-slate-400'}`}>
                      {formatDate(weekDates[idx])}
                    </span>
                  )}
                </button>
              ))}
            </div>
          </div>

          {/* Hour Picker */}
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2">Giờ bắt đầu</label>
            <div className="grid grid-cols-8 gap-1 max-h-32 overflow-y-auto pr-1">
              {HOURS.map(h => (
                <button
                  key={h}
                  type="button"
                  onClick={() => setSelectedHour(h)}
                  className={`py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                    selectedHour === h
                      ? 'bg-indigo-600 text-white shadow-sm'
                      : 'bg-slate-50 text-slate-600 hover:bg-indigo-50 hover:text-indigo-700'
                  }`}
                >
                  {h}h
                </button>
              ))}
            </div>
          </div>

          {/* Duration */}
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2">Thời lượng</label>
            <div className="flex gap-2">
              {[30, 60, 90, 120].map(d => (
                <button
                  key={d}
                  type="button"
                  onClick={() => setDuration(d)}
                  className={`flex-1 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                    duration === d
                      ? 'bg-indigo-600 text-white shadow-md shadow-indigo-200'
                      : 'bg-slate-50 text-slate-600 hover:bg-indigo-50 hover:text-indigo-700'
                  }`}
                >
                  {d < 60 ? `${d} phút` : `${d / 60}h`}
                </button>
              ))}
            </div>
          </div>

          {/* Preview */}
          {previewStart && (
            <div className="flex items-center gap-2 px-4 py-3 rounded-xl bg-indigo-50 border border-indigo-100">
              <Info className="w-4 h-4 text-indigo-500 shrink-0" />
              <p className="text-xs text-indigo-700 font-medium">
                {previewStart.toLocaleString('vi-VN', { weekday: 'long', day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })}
                {' → '}
                {previewEnd.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })}
              </p>
            </div>
          )}

          {error && (
            <div className="flex items-center gap-2 px-4 py-3 rounded-xl bg-rose-50 border border-rose-200">
              <XCircle className="w-4 h-4 text-rose-500 shrink-0" />
              <p className="text-xs text-rose-700">{error}</p>
            </div>
          )}

          <div className="flex gap-3 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2.5 rounded-xl text-sm font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 transition-colors cursor-pointer"
            >
              Hủy
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 py-2.5 rounded-xl text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 transition-colors flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
              Lưu khung giờ
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ── Main Page ──────────────────────────────────────────────────────────────────
export default function MentorSchedulePage() {
  const { showToast } = useAuth();
  const [slots, setSlots] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [weekOffset, setWeekOffset] = useState(0);

  // Current week's Monday
  const weekStart = getMondayOfWeek(addDays(new Date(), weekOffset * 7));
  const weekDates = DAY_LABELS.map((_, i) => addDays(weekStart, i));

  const fetchSlots = useCallback(async () => {
    setLoading(true);
    try {
      const res = await availabilityAPI.getMyAvailabilities();
      setSlots(res.data || []);
    } catch {
      // slots stays empty
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchSlots(); }, [fetchSlots]);

  function handleSuccess() {
    setShowModal(false);
    showToast('Đã thêm khung giờ rảnh thành công!', 'success');
    fetchSlots();
  }

  // Build a map: dateStr → slots[]
  const slotsByDate = {};
  slots.forEach(slot => {
    const key = new Date(slot.start_time).toDateString();
    if (!slotsByDate[key]) slotsByDate[key] = [];
    slotsByDate[key].push(slot);
  });

  // Count stats
  const totalSlots = slots.length;
  const bookedSlots = slots.filter(s => s.is_booked).length;
  const freeSlots = totalSlots - bookedSlots;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 flex items-center gap-2">
            <Calendar className="w-7 h-7 text-indigo-600" />
            Quản lý Thời gian biểu
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Thiết lập các khung giờ rảnh để Mentee đặt lịch hẹn
          </p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold transition-all shadow-md shadow-indigo-200 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          Thêm khung giờ
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: 'Tổng khung giờ', value: totalSlots, color: 'indigo', icon: Clock },
          { label: 'Còn trống', value: freeSlots, color: 'emerald', icon: CheckCircle2 },
          { label: 'Đã đặt', value: bookedSlots, color: 'amber', icon: Calendar }
        ].map(({ label, value, color, icon: Icon }) => (
          <div key={label} className={`bg-white rounded-2xl border border-slate-200 p-5 shadow-sm`}>
            <div className="flex items-center gap-3">
              <div className={`w-10 h-10 rounded-xl bg-${color}-50 flex items-center justify-center`}>
                <Icon className={`w-5 h-5 text-${color}-600`} />
              </div>
              <div>
                <p className="text-2xl font-extrabold text-slate-900">{value}</p>
                <p className="text-xs text-slate-500 font-medium">{label}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Weekly View */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        {/* Week navigation */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-slate-50/60">
          <button
            onClick={() => setWeekOffset(w => w - 1)}
            className="p-2 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer text-slate-500"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <div className="text-center">
            <p className="text-sm font-bold text-slate-800">
              {weekOffset === 0 ? 'Tuần này' : weekOffset < 0 ? `${Math.abs(weekOffset)} tuần trước` : `${weekOffset} tuần tới`}
            </p>
            <p className="text-xs text-slate-400">
              {formatDate(weekStart)} — {formatDate(addDays(weekStart, 6))}
            </p>
          </div>
          <button
            onClick={() => setWeekOffset(w => w + 1)}
            className="p-2 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer text-slate-500"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>

        {/* Day columns */}
        <div className="grid grid-cols-7 divide-x divide-slate-100">
          {weekDates.map((date, dayIdx) => {
            const key = date.toDateString();
            const daySlots = slotsByDate[key] || [];
            const isToday = date.toDateString() === new Date().toDateString();

            return (
              <div key={dayIdx} className="min-h-[160px]">
                {/* Day header */}
                <div className={`px-2 py-3 text-center border-b border-slate-100 ${isToday ? 'bg-indigo-50' : ''}`}>
                  <p className={`text-xs font-bold uppercase tracking-wide ${isToday ? 'text-indigo-700' : 'text-slate-500'}`}>
                    {DAY_LABELS_SHORT[dayIdx]}
                  </p>
                  <p className={`text-sm font-extrabold mt-0.5 ${isToday ? 'text-indigo-600' : 'text-slate-800'}`}>
                    {date.getDate()}
                  </p>
                  {isToday && <div className="w-1 h-1 rounded-full bg-indigo-500 mx-auto mt-1" />}
                </div>

                {/* Slots */}
                <div className="p-1.5 space-y-1">
                  {loading ? (
                    <div className="flex justify-center py-4">
                      <Loader2 className="w-4 h-4 animate-spin text-slate-300" />
                    </div>
                  ) : daySlots.length === 0 ? (
                    <p className="text-center text-[10px] text-slate-300 py-4">—</p>
                  ) : (
                    daySlots.map(slot => {
                      const startH = new Date(slot.start_time).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });
                      const endH = new Date(slot.end_time).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });
                      return (
                        <div
                          key={slot.id}
                          className={`rounded-lg px-1.5 py-1 text-[10px] font-semibold border ${
                            slot.is_booked
                              ? 'bg-amber-50 border-amber-200 text-amber-700'
                              : 'bg-indigo-50 border-indigo-200 text-indigo-700'
                          }`}
                        >
                          <Clock className="w-2.5 h-2.5 inline mr-0.5" />
                          {startH}–{endH}
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Full Slot List */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
          <h2 className="text-base font-bold text-slate-800 flex items-center gap-2">
            <Clock className="w-5 h-5 text-indigo-500" />
            Danh sách tất cả khung giờ
          </h2>
          <span className="text-xs text-slate-400 font-medium">{totalSlots} khung giờ</span>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-16">
            <Loader2 className="w-6 h-6 animate-spin text-indigo-400" />
          </div>
        ) : slots.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-slate-400">
            <Calendar className="w-12 h-12 mb-3 text-slate-200" />
            <p className="font-semibold text-slate-500">Chưa có khung giờ nào</p>
            <p className="text-xs mt-1">Bấm "Thêm khung giờ" để bắt đầu</p>
          </div>
        ) : (
          <div className="divide-y divide-slate-50">
            {[...slots]
              .sort((a, b) => new Date(a.start_time) - new Date(b.start_time))
              .map(slot => (
                <div key={slot.id} className="flex items-center justify-between px-6 py-4 hover:bg-slate-50/80 transition-colors">
                  <div className="flex items-center gap-4">
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                      slot.is_booked ? 'bg-amber-50' : 'bg-indigo-50'
                    }`}>
                      <Calendar className={`w-5 h-5 ${slot.is_booked ? 'text-amber-600' : 'text-indigo-600'}`} />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-slate-800">
                        {new Date(slot.start_time).toLocaleDateString('vi-VN', {
                          weekday: 'long', day: '2-digit', month: '2-digit', year: 'numeric'
                        })}
                      </p>
                      <p className="text-xs text-slate-500 flex items-center gap-1 mt-0.5">
                        <Clock className="w-3 h-3" />
                        {new Date(slot.start_time).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })}
                        {' — '}
                        {new Date(slot.end_time).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })}
                      </p>
                    </div>
                  </div>
                  {getStatusBadge(slot)}
                </div>
              ))}
          </div>
        )}
      </div>

      {showModal && (
        <AddSlotModal
          onClose={() => setShowModal(false)}
          onSuccess={handleSuccess}
          weekDates={weekDates}
        />
      )}
    </div>
  );
}
