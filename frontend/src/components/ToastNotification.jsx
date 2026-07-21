import React from 'react';
import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';

export default function ToastNotification({ toast, onClose }) {
  if (!toast) return null;

  const isError = toast.type === 'error';
  const isSuccess = toast.type === 'success';

  return (
    <div className="fixed top-5 right-5 z-50 max-w-md w-full animate-bounce-short transition-all duration-300">
      <div
        className={`flex items-start gap-3 p-4 rounded-2xl shadow-xl border backdrop-blur-md ${
          isError
            ? 'bg-rose-50/95 border-rose-200 text-rose-900 shadow-rose-100'
            : isSuccess
            ? 'bg-emerald-50/95 border-emerald-200 text-emerald-900 shadow-emerald-100'
            : 'bg-blue-50/95 border-blue-200 text-blue-900 shadow-blue-100'
        }`}
      >
        <div className="shrink-0 mt-0.5">
          {isError && <AlertCircle className="w-5 h-5 text-rose-600" />}
          {isSuccess && <CheckCircle2 className="w-5 h-5 text-emerald-600" />}
          {!isError && !isSuccess && <Info className="w-5 h-5 text-blue-600" />}
        </div>
        <div className="flex-1 text-sm font-medium leading-relaxed">
          <p className="font-semibold text-base mb-0.5">
            {isError ? 'Thông báo lỗi' : isSuccess ? 'Thao tác thành công' : 'Thông báo'}
          </p>
          <p className="opacity-90">{toast.message}</p>
        </div>
        <button
          onClick={onClose}
          className="shrink-0 text-slate-400 hover:text-slate-600 transition-colors p-1 rounded-lg hover:bg-slate-200/50"
          aria-label="Đóng"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
