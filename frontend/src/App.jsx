import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { NotificationProvider } from './context/NotificationContext';

// Common Components
import Navbar from './components/common/Navbar';
import Footer from './components/common/Footer';
import ProtectedRoute from './components/common/ProtectedRoute';

// Public Pages
import HomePage from './pages/HomePage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import DiscoverFreelancersPage from './pages/DiscoverFreelancersPage';
import DiscoverClientsPage from './pages/DiscoverClientsPage';
import FreelancerDetailPage from './pages/FreelancerDetailPage';
import ProjectsShowcasePage from './pages/ProjectsShowcasePage';
import BrowseJobsPage from './pages/BrowseJobsPage';
import JobDetailPage from './pages/JobDetailPage';
import NotFoundPage from './pages/NotFoundPage';

// Protected Pages
import FreelancerDashboard from './pages/dashboards/FreelancerDashboard';
import ClientDashboard from './pages/dashboards/ClientDashboard';
import AdminDashboard from './pages/dashboards/AdminDashboard';
import PostJobPage from './pages/PostJobPage';
import ActiveProjectDetailPage from './pages/ActiveProjectDetailPage';
import MessagesPage from './pages/MessagesPage';
import ProfileEditPage from './pages/ProfileEditPage';

// Dynamic Dashboard Router based on Role
const DashboardRouter = () => {
  const { user } = useAuth();
  if (user?.role === 'admin') return <AdminDashboard />;
  if (user?.role === 'client') return <ClientDashboard />;
  return <FreelancerDashboard />;
};

function App() {
  return (
    <Router>
      <AuthProvider>
        <NotificationProvider>
          <div className="flex flex-col min-h-screen bg-slate-50 text-slate-800">
            <Navbar />
            <main className="flex-1">
              <Routes>
                {/* Public Routes */}
                <Route path="/" element={<HomePage />} />
                <Route path="/freelancers" element={<DiscoverFreelancersPage />} />
                <Route path="/clients" element={<DiscoverClientsPage />} />
                <Route path="/freelancers/:id" element={<FreelancerDetailPage />} />
                <Route path="/projects" element={<ProjectsShowcasePage />} />
                <Route path="/jobs" element={<BrowseJobsPage />} />
                <Route path="/jobs/:id" element={<JobDetailPage />} />
                <Route path="/login" element={<LoginPage />} />
                <Route path="/register" element={<RegisterPage />} />

                {/* Protected Routes */}
                <Route
                  path="/dashboard"
                  element={
                    <ProtectedRoute>
                      <DashboardRouter />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/post-job"
                  element={
                    <ProtectedRoute allowedRoles={['client', 'admin']}>
                      <PostJobPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/projects/contract/:id"
                  element={
                    <ProtectedRoute>
                      <ActiveProjectDetailPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/messages"
                  element={
                    <ProtectedRoute>
                      <MessagesPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/profile"
                  element={
                    <ProtectedRoute>
                      <ProfileEditPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/my-showcase/new"
                  element={
                    <ProtectedRoute allowedRoles={['freelancer', 'admin']}>
                      <ProjectsShowcasePage />
                    </ProtectedRoute>
                  }
                />

                {/* Fallback 404 */}
                <Route path="*" element={<NotFoundPage />} />
              </Routes>
            </main>
            <Footer />
          </div>
        </NotificationProvider>
      </AuthProvider>
    </Router>
  );
}

export default App;
