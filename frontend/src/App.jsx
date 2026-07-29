import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Navbar from './components/Navbar';
import ToastNotification from './components/ToastNotification';
import ProtectedRoute from './components/ProtectedRoute';

// Pages
import LandingPage from './pages/LandingPage';
import AuthPage from './pages/AuthPage';
import MenteeDashboard from './pages/MenteeDashboard';
import MentorDashboard from './pages/MentorDashboard';
import AdminDashboardPage from './pages/AdminDashboardPage';
import MentorSearchPage from './pages/MentorSearchPage';
import MentorDetailPage from './pages/MentorDetailPage';
import ConnectionManagementPage from './pages/ConnectionManagementPage';
import MenteeProfile from './pages/MenteeProfile';
import MentorProfile from './pages/MentorProfile';
import MentorSchedulePage from './pages/MentorSchedulePage';
import MentorBookingsPage from './pages/MentorBookingsPage';
import MenteeBookingsPage from './pages/MenteeBookingsPage';
import ChatPage from './pages/ChatPage';
import NotFoundPage from './pages/NotFoundPage';

function HomeRedirectOrLanding() {
  const { user, token } = useAuth();

  if (!token || !user) {
    return <LandingPage />;
  }

  if (user.role === 'ADMIN') {
    return <AdminDashboardPage />;
  }

  if (user.role === 'MENTOR') {
    return <MentorDashboard />;
  }

  return <MenteeDashboard />;
}

function ProfilePageWrapper() {
  const { user } = useAuth();
  if (user?.role === 'MENTOR') return <MentorProfile />;
  return <MenteeProfile />;
}

function SchedulePageWrapper() {
  const { user } = useAuth();
  if (user?.role === 'MENTOR') return <MentorSchedulePage />;
  return <MenteeBookingsPage />;
}

function MainApp() {
  const { toast, setToast } = useAuth();

  return (
    <div className="min-h-screen bg-slate-50/70 text-slate-900 font-sans flex flex-col">
      <ToastNotification toast={toast} onClose={() => setToast(null)} />
      
      {/* Dynamic Header */}
      <Navbar />

      {/* Main Content Router */}
      <main className="flex-1">
        <Routes>
          {/* Public Home / Dashboard Switcher */}
          <Route path="/" element={<HomeRedirectOrLanding />} />

          {/* Authentication Routes */}
          <Route path="/auth/login" element={<AuthPage defaultTab="login" />} />
          <Route path="/auth/register" element={<AuthPage defaultTab="register" />} />

          {/* Mentors Search & Detail */}
          <Route
            path="/mentors"
            element={
              <ProtectedRoute allowedRoles={['MENTEE', 'ADMIN']}>
                <MentorSearchPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/mentors/:id"
            element={
              <ProtectedRoute allowedRoles={['MENTEE', 'MENTOR', 'ADMIN']}>
                <MentorDetailPage />
              </ProtectedRoute>
            }
          />

          {/* Connections */}
          <Route
            path="/connections"
            element={
              <ProtectedRoute allowedRoles={['MENTEE', 'MENTOR', 'ADMIN']}>
                <ConnectionManagementPage />
              </ProtectedRoute>
            }
          />

          {/* Schedule & Bookings */}
          <Route
            path="/schedule"
            element={
              <ProtectedRoute allowedRoles={['MENTEE', 'MENTOR']}>
                <SchedulePageWrapper />
              </ProtectedRoute>
            }
          />

          {/* Real-time Chat */}
          <Route
            path="/chat"
            element={
              <ProtectedRoute allowedRoles={['MENTEE', 'MENTOR']}>
                <ChatPage />
              </ProtectedRoute>
            }
          />

          {/* Profile */}
          <Route
            path="/profile"
            element={
              <ProtectedRoute allowedRoles={['MENTEE', 'MENTOR', 'ADMIN']}>
                <ProfilePageWrapper />
              </ProtectedRoute>
            }
          />

          {/* Admin Control Panel */}
          <Route
            path="/admin"
            element={
              <ProtectedRoute allowedRoles={['ADMIN']}>
                <AdminDashboardPage />
              </ProtectedRoute>
            }
          />

          {/* Fallback 404 Route */}
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </main>

      {/* Global Footer */}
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