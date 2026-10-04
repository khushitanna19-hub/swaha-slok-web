import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { MuiProviders } from './theme';
import { AuthProvider, useAuth } from './auth/auth-context';
import { RequireAuth } from './auth/require-auth';
import { Shell } from './components/Shell';
import { LoginPage } from './pages/LoginPage';
import { DashboardHome } from './pages/DashboardHome';
import { UsersView } from './pages/UsersView';
import { UserDetailView } from './pages/UserDetailView';
import { KundliView } from './pages/KundliView';
import { KundliDetailView } from './pages/KundliDetailView';
import { ShloksView } from './pages/ShloksView';
import { MediaView } from './pages/MediaView';
import { PaymentsView } from './pages/PaymentsView';
import { ReviewsView } from './pages/ReviewsView';
import { MessagesView } from './pages/MessagesView';
import { AnalyticsView } from './pages/AnalyticsView';

function AppRoutes() {
  const { isAuthed } = useAuth();
  return (
    <Routes>
      <Route
        path="/login"
        element={isAuthed ? <Navigate to="/dashboard" replace /> : <LoginPage />}
      />
      <Route
        path="/"
        element={
          <RequireAuth>
            <Shell />
          </RequireAuth>
        }
      >
        <Route index element={<Navigate to="/dashboard" replace />} />
        <Route path="dashboard" element={<DashboardHome />} />
        <Route path="users" element={<UsersView />} />
        <Route path="users/:id" element={<UserDetailView />} />
        <Route path="kundlis" element={<KundliView />} />
        <Route path="kundlis/:id" element={<KundliDetailView />} />
        <Route path="shloks" element={<ShloksView />} />
        <Route path="media" element={<MediaView />} />
        <Route path="payments" element={<PaymentsView />} />
        <Route path="reviews" element={<ReviewsView />} />
        <Route path="messages" element={<MessagesView />} />
        <Route path="analytics" element={<AnalyticsView />} />
      </Route>
    </Routes>
  );
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <MuiProviders>
      <BrowserRouter>
        <AuthProvider>
          <AppRoutes />
        </AuthProvider>
      </BrowserRouter>
    </MuiProviders>
  </StrictMode>,
);
