import { lazy, Suspense } from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import AppLayout from './components/layout/AppLayout';
import { PageLoader } from './components/common';

const Login = lazy(() => import('./pages/auth/Login'));
const Register = lazy(() => import('./pages/auth/Register'));
const ForgotPassword = lazy(() => import('./pages/auth/ForgotPassword'));
const ResetPassword = lazy(() => import('./pages/auth/ResetPassword'));
const Dashboard = lazy(() => import('./pages/Dashboard'));
const EventList = lazy(() => import('./pages/events/EventList'));
const EventDetails = lazy(() => import('./pages/events/EventDetails'));
const EventForm = lazy(() => import('./pages/events/EventForm'));
const ManageEvents = lazy(() => import('./pages/events/ManageEvents'));
const Attendees = lazy(() => import('./pages/events/Attendees'));
const MyRegistrations = lazy(() => import('./pages/MyRegistrations'));
const Notifications = lazy(() => import('./pages/Notifications'));
const Profile = lazy(() => import('./pages/Profile'));
const Announcements = lazy(() => import('./pages/admin/Announcements'));
const EmailLogs = lazy(() => import('./pages/admin/EmailLogs'));
const Users = lazy(() => import('./pages/admin/Users'));
const MasterData = lazy(() => import('./pages/admin/MasterData'));
const NotFound = lazy(() => import('./pages/NotFound'));

function RequireAuth({ roles, children }) {
  const { user, booting } = useAuth();
  const location = useLocation();
  if (booting) return <PageLoader />;
  if (!user) return <Navigate to="/login" replace state={{ from: location }} />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/dashboard" replace />;
  return children;
}

function GuestOnly({ children }) {
  const { user, booting } = useAuth();
  if (booting) return <PageLoader />;
  return user ? <Navigate to="/dashboard" replace /> : children;
}

const STAFF = ['admin', 'organizer'];

export default function App() {
  return (
    <Suspense fallback={<PageLoader />}>
      <Routes>
        <Route path="/login" element={<GuestOnly><Login /></GuestOnly>} />
        <Route path="/register" element={<GuestOnly><Register /></GuestOnly>} />
        <Route path="/forgot-password" element={<GuestOnly><ForgotPassword /></GuestOnly>} />
        <Route path="/reset-password" element={<ResetPassword />} />

        <Route element={<RequireAuth><AppLayout /></RequireAuth>}>
          <Route index element={<Navigate to="/dashboard" replace />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/events" element={<EventList />} />
          <Route path="/events/:id" element={<EventDetails />} />
          <Route path="/my-registrations" element={<RequireAuth roles={['student']}><MyRegistrations /></RequireAuth>} />
          <Route path="/notifications" element={<Notifications />} />
          <Route path="/profile" element={<Profile />} />

          <Route path="/manage/events" element={<RequireAuth roles={STAFF}><ManageEvents /></RequireAuth>} />
          <Route path="/manage/events/new" element={<RequireAuth roles={STAFF}><EventForm /></RequireAuth>} />
          <Route path="/manage/events/:id/edit" element={<RequireAuth roles={STAFF}><EventForm /></RequireAuth>} />
          <Route path="/manage/events/:id/attendees" element={<RequireAuth roles={STAFF}><Attendees /></RequireAuth>} />
          <Route path="/announcements" element={<RequireAuth roles={STAFF}><Announcements /></RequireAuth>} />

          <Route path="/admin/email-logs" element={<RequireAuth roles={['admin']}><EmailLogs /></RequireAuth>} />
          <Route path="/admin/users" element={<RequireAuth roles={['admin']}><Users /></RequireAuth>} />
          <Route path="/admin/master-data" element={<RequireAuth roles={['admin']}><MasterData /></RequireAuth>} />
        </Route>

        <Route path="*" element={<NotFound />} />
      </Routes>
    </Suspense>
  );
}
