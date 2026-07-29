import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Compass, Home } from 'lucide-react';

export default function NotFoundPage() {
  const navigate = useNavigate();

  return (
    <div className="min-h-[70vh] flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl p-8 sm:p-12 border border-slate-200/80 shadow-xl max-w-md w-full text-center space-y-6">
        <div className="w-20 h-20 bg-indigo-50 text-indigo-600 rounded-3xl mx-auto flex items-center justify-center border border-indigo-100 shadow-inner">
          <Compass className="w-10 h-10 animate-spin-slow" />
        </div>
        <div className="space-y-2">
          <h1 className="text-4xl font-black text-slate-900">404</h1>
          <h2 className="text-lg font-bold text-slate-800">Trang không tồn tại</h2>
          <p className="text-xs text-slate-500 leading-relaxed">
            Đường dẫn bạn truy cập không tồn tại hoặc đã được di chuyển trên hệ thống Kết Nối Mentor.
          </p>
        </div>

        <button
          onClick={() => navigate('/')}
          className="w-full py-3.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-2xl shadow-md transition-all flex items-center justify-center gap-2 text-xs cursor-pointer"
        >
          <Home className="w-4 h-4" />
          Quay lại Trang Chủ
        </button>
      </div>
    </div>
  );
}
