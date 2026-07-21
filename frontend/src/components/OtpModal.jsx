import React, { useState, useEffect } from 'react';
import { KeyRound, X, CheckCircle } from 'lucide-react';
import { authAPI } from '../services/api';

export default function OtpModal({ isOpen, onClose, email, onSuccess, showToast }) {
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [timer, setTimer] = useState(60);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let interval = null;
    if (isOpen && timer > 0) {
      interval = setInterval(() => {
        setTimer(prev => prev - 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isOpen, timer]);

  if (!isOpen) return null;

  const handleChange = (index, value) => {
    if (!/^\d*$/.test(value)) return;
    const newOtp = [...otp];
    newOtp[index] = value.slice(-1);
    setOtp(newOtp);

    // Auto-focus next input
    if (value && index < 5) {
      const nextInput = document.getElementById(`otp-input-${index + 1}`);
      if (nextInput) nextInput.focus();
    }
  };

  const handleKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      const prevInput = document.getElementById(`otp-input-${index - 1}`);
      if (prevInput) prevInput.focus();
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const fullOtp = otp.join('');
    if (fullOtp.length !== 6) {
      showToast('Vui lòng nhập đầy đủ mã OTP 6 chữ số.', 'error');
      return;
    }

    setSubmitting(true);
    try {
      await authAPI.verifyOtp({ email, otp: fullOtp });
      showToast('Xác thực OTP thành công!', 'success');
      onSuccess(fullOtp);
      onClose();
    } catch (err) {
      showToast(err.message || 'Mã OTP không chính xác hoặc đã hết hạn.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleResend = async () => {
    setTimer(60);
    try {
      await authAPI.forgotPassword({ email });
      showToast('Mã OTP mới đã được gửi lại vào email của bạn.', 'success');
    } catch (err) {
      showToast('Không thể gửi lại mã OTP. Thử lại sau.', 'error');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in">
      <div className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-8 shadow-2xl border border-slate-100 relative">
        <button
          onClick={onClose}
          className="absolute top-5 right-5 text-slate-400 hover:text-slate-600 transition-colors p-1.5 rounded-full hover:bg-slate-100"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex flex-col items-center text-center mb-6">
          <div className="w-14 h-14 bg-indigo-50 rounded-2xl flex items-center justify-center text-indigo-600 mb-4 border border-indigo-100 shadow-inner">
            <KeyRound className="w-7 h-7" />
          </div>
          <h3 className="text-2xl font-bold text-slate-900">Xác thực mã OTP</h3>
          <p className="text-slate-500 text-sm mt-1">
            Mã OTP 6 số đã được gửi đến email: <br />
            <span className="font-semibold text-slate-700">{email || 'sv21010001@st.phenikaa-uni.edu.vn'}</span>
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="flex justify-between items-center gap-2">
            {otp.map((digit, index) => (
              <input
                key={index}
                id={`otp-input-${index}`}
                type="text"
                maxLength={1}
                value={digit}
                onChange={(e) => handleChange(index, e.target.value)}
                onKeyDown={(e) => handleKeyDown(index, e)}
                className="w-12 h-14 text-center text-xl font-bold text-slate-900 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-indigo-600 focus:ring-4 focus:ring-indigo-100 transition-all outline-none"
              />
            ))}
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3.5 px-4 bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 text-white font-semibold rounded-2xl shadow-lg shadow-indigo-200 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
          >
            {submitting ? (
              <span className="inline-block animate-spin w-5 h-5 border-2 border-white border-t-transparent rounded-full"></span>
            ) : (
              <>
                <CheckCircle className="w-5 h-5" />
                Xác nhận OTP
              </>
            )}
          </button>
        </form>

        <div className="mt-6 text-center text-sm text-slate-500">
          {timer > 0 ? (
            <p>
              Gửi lại mã sau: <span className="font-bold text-indigo-600">{timer}s</span>
            </p>
          ) : (
            <button
              onClick={handleResend}
              className="text-indigo-600 hover:text-indigo-700 font-semibold underline underline-offset-2"
            >
              Nhấp vào đây để gửi lại mã OTP
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
