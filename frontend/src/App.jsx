import React, { useState } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import Navbar from './components/Navbar';
import ToastNotification from './components/ToastNotification';
import AuthPage from './pages/AuthPage';
import MenteeProfile from './pages/MenteeProfile';
import MentorProfile from './pages/MentorProfile';
import MenteeDashboard from './pages/MenteeDashboard';
import MentorDashboard from './pages/MentorDashboard';

function MainApp() {
  const { user, toast, setToast } = useAuth();
  const [activeTab, setActiveTab] = useState('dashboard'); // 'dashboard' | 'profile'

  if (!user) {
    return (
      <>
        <ToastNotification toast={toast} onClose={() => setToast(null)} />
        <AuthPage />
      </>
    );
  }

  const isMentor = user.role === 'MENTOR';

  return (
    <div className="min-h-screen bg-slate-50/70 text-slate-900 font-sans flex flex-col">
      <ToastNotification toast={toast} onClose={() => setToast(null)} />
      
      {/* Navigation Header */}
      <Navbar activeTab={activeTab} setActiveTab={setActiveTab} />

      {/* Main Content Area */}
      <main className="flex-1">
        {activeTab === 'dashboard' && (
          isMentor ? (
            <MentorDashboard onNavigate={(tab) => setActiveTab(tab)} />
          ) : (
            <MenteeDashboard onNavigate={(tab) => setActiveTab(tab)} />
          )
        )}

        {activeTab === 'profile' && (
          isMentor ? (
            <MentorProfile />
          ) : (
            <MenteeProfile />
          )
        )}
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-slate-200 py-6 mt-12 text-center text-xs text-slate-500">
        <p className="font-semibold text-slate-700">
          Phần mềm Kết Nối Mentor - Trường Công nghệ Thông tin Phenikaa
        </p>
        <p className="mt-1 opacity-75">
          © 2026 Nhóm 8 - Đồ án Phân Tích Và Thiết Kế Phần Mềm.
        </p>
      </footer>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <MainApp />
    </AuthProvider>
  );
}