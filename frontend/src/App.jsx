import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';
import PortalLayout from './components/PortalLayout';
import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';
import ProfilePage from './pages/ProfilePage';
import SchedulePage from './pages/SchedulePage';
import ExamSchedulePage from './pages/ExamSchedulePage';
import GraduationStandardsPage from './pages/GraduationStandardsPage';
import SearchPage from './pages/SearchPage';
import AdminPage from './pages/AdminPage';
import { GradesPage, DRLPage, MOSPage, NotificationsPage } from './pages/StudentSubPages';
import './index.css';

// Route yêu cầu đăng nhập
function PrivateRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return (
    <div className="loading-center" style={{ minHeight: '100vh' }}>
      <div className="spinner spinner-lg"></div>
      <span style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>Đang kết nối hệ thống EduPortal...</span>
    </div>
  );
  return user ? children : <Navigate to="/login" replace />;
}

// Route chỉ Admin hoặc Staff
function AdminRoute({ children }) {
  const { user, loading, isStaff } = useAuth();
  if (loading) return (
    <div className="loading-center" style={{ minHeight: '100vh' }}>
      <div className="spinner spinner-lg"></div>
    </div>
  );
  if (!user) return <Navigate to="/login" replace />;
  if (!isStaff) return <Navigate to="/" replace />;
  return children;
}

function AppRoutes() {
  const { user, isStaff } = useAuth();
  const isAdminOrStaff = user?.role === 'Admin' || user?.role === 'Staff' || isStaff;

  return (
    <Routes>
      {/* 1. Login Page - tự động chuyển về đúng giao diện theo vai trò */}
      <Route
        path="/login"
        element={
          user ? (
            <Navigate to={isAdminOrStaff ? "/admin" : "/"} replace />
          ) : (
            <LoginPage />
          )
        }
      />

      {/* 2. Trang chủ hệ thống:
          - Nếu là Admin/Staff -> Vào thẳng Admin Console (/admin)
          - Nếu là Sinh viên -> Vào Cổng Sinh viên
      */}
      <Route
        path="/"
        element={
          <PrivateRoute>
            {isAdminOrStaff ? (
              <Navigate to="/admin" replace />
            ) : (
              <PortalLayout>
                <DashboardPage />
              </PortalLayout>
            )}
          </PrivateRoute>
        }
      />

      {/* Cổng xem trước giao diện sinh viên dành riêng cho Admin/Staff */}
      <Route
        path="/student-portal"
        element={
          <PrivateRoute>
            <PortalLayout>
              <DashboardPage />
            </PortalLayout>
          </PrivateRoute>
        }
      />

      {/* 3. Student Personal Profile */}
      <Route
        path="/profile"
        element={
          <PrivateRoute>
            <PortalLayout>
              <ProfilePage />
            </PortalLayout>
          </PrivateRoute>
        }
      />

      <Route
        path="/students/:id"
        element={
          <PrivateRoute>
            <PortalLayout>
              <ProfilePage />
            </PortalLayout>
          </PrivateRoute>
        }
      />

      {/* 4. Student Weekly Timetable */}
      <Route
        path="/schedule"
        element={
          <PrivateRoute>
            <PortalLayout>
              <SchedulePage />
            </PortalLayout>
          </PrivateRoute>
        }
      />

      {/* 5. Exam Schedule & Exam Sessions (NEW) */}
      <Route
        path="/exams"
        element={
          <PrivateRoute>
            <PortalLayout>
              <ExamSchedulePage />
            </PortalLayout>
          </PrivateRoute>
        }
      />

      {/* 6. Graduation Requirements & Exit Standards (NEW) */}
      <Route
        path="/graduation"
        element={
          <PrivateRoute>
            <PortalLayout>
              <GraduationStandardsPage />
            </PortalLayout>
          </PrivateRoute>
        }
      />

      {/* 7. Grades & Academic Results */}
      <Route
        path="/grades"
        element={
          <PrivateRoute>
            <PortalLayout>
              <GradesPage />
            </PortalLayout>
          </PrivateRoute>
        }
      />

      <Route
        path="/drl"
        element={
          <PrivateRoute>
            <PortalLayout>
              <DRLPage />
            </PortalLayout>
          </PrivateRoute>
        }
      />

      <Route
        path="/mos"
        element={
          <PrivateRoute>
            <PortalLayout>
              <MOSPage />
            </PortalLayout>
          </PrivateRoute>
        }
      />

      <Route
        path="/notifications"
        element={
          <PrivateRoute>
            <PortalLayout>
              <NotificationsPage />
            </PortalLayout>
          </PrivateRoute>
        }
      />

      {/* Public Search Page (Trang tra cứu ngoài - không có menu sinh viên) */}
      <Route path="/search" element={<SearchPage />} />

      {/* Admin Management System */}
      <Route
        path="/admin"
        element={
          <AdminRoute>
            <AdminPage />
          </AdminRoute>
        }
      />

      {/* Fallback */}
      <Route path="*" element={<Navigate to={isAdminOrStaff ? "/admin" : "/"} replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
        <Toaster
          position="top-right"
          toastOptions={{
            style: {
              background: '#ffffff',
              color: '#0f172a',
              border: '1px solid #e2e8f0',
              borderRadius: '10px',
              boxShadow: '0 8px 24px rgba(15, 23, 42, 0.08)',
              fontSize: '0.875rem',
              fontWeight: 500,
            },
            success: { iconTheme: { primary: '#005b96', secondary: '#fff' } },
            error:   { iconTheme: { primary: '#ef4444', secondary: '#fff' } },
          }}
        />
      </AuthProvider>
    </BrowserRouter>
  );
}
