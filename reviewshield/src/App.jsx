import React, { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import Navbar from './components/Navbar';
import RoleGuard from './components/RoleGuard';
import LandingPage from './pages/LandingPage';
import AuthPages from './pages/AuthPages';
import ConsumerDashboard from './pages/ConsumerDashboard';
import BusinessDashboard from './pages/BusinessDashboard';
import GNNDashboard from './pages/GNNDashboard';
import NLPAnalysisPage from './pages/NLPAnalysisPage';
import AIReviewDetection from './pages/AIReviewDetection';
import ExplainableAIPage from './pages/ExplainableAIPage';
import AdminDashboard from './pages/AdminDashboard';
import { ApiService } from './services/api';
import { getDefaultPage } from './rbac';
import { Menu } from 'lucide-react';

export default function App() {
  // Login page is the FIRST default screen per requirement
  const [currentPage, setCurrentPage] = useState('login');
  const [user, setUser] = useState(() => ApiService.getStoredUser());
  const [latestAnalysisResult, setLatestAnalysisResult] = useState(null);

  // Mobile sidebar visibility
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Global review dataset state fetched from MySQL backend
  const [reviews, setReviews] = useState([]);
  const [loadingReviews, setLoadingReviews] = useState(false);

  // Load reviews from MySQL API
  const fetchReviews = async () => {
    setLoadingReviews(true);
    try {
      const data = await ApiService.getReviews();
      setReviews(data);
    } catch (err) {
      console.error('Failed to load reviews from MySQL:', err);
    } finally {
      setLoadingReviews(false);
    }
  };

  useEffect(() => {
    if (user) {
      fetchReviews();
    }
  }, [user]);

  // Handler to add new review to DB and update state
  const handleAddReview = (newReview) => {
    setReviews(prev => [newReview, ...prev]);
    fetchReviews(); // refresh list from DB
  };

  const handleLogin = (loggedUser) => {
    const formattedUser = {
      id: loggedUser.UserID || loggedUser.id,
      name: loggedUser.FullName || loggedUser.name,
      email: loggedUser.Email || loggedUser.email,
      role: loggedUser.Role || loggedUser.role,
      status: loggedUser.Status || 'Active'
    };
    setUser(formattedUser);
    // Redirect to the role's default landing page (driven by rbac.js)
    setCurrentPage(getDefaultPage(formattedUser.role));
  };

  const handleLogout = () => {
    ApiService.logout();
    setUser(null);
    setCurrentPage('login'); // Return to login screen
  };

  // Navigate wrapper: page state is the single source of truth for routing
  const navigateTo = (page) => {
    setCurrentPage(page);
    setMobileMenuOpen(false);
  };

  // Check if current page is full-screen auth / marketing
  const isFullScreenPage = ['landing', 'login'].includes(currentPage);

  // Helper to determine active subtab indices on dashboard structures
  const getSubTabContext = () => {
    if (currentPage === 'dashboard') return 'overview';
    if (currentPage === 'checker') return 'checker';
    if (currentPage === 'analyzer') return 'analyzer';
    if (currentPage === 'history') return 'history';
    if (currentPage === 'business-analytics') return 'business-analytics';
    if (currentPage === 'bulk-upload') return 'bulk-upload';
    if (currentPage === 'reports') return 'reports';
    if (currentPage === 'gnn') return 'gnn';
    if (currentPage === 'admin-users') return 'admin-users';
    if (currentPage === 'admin-datasets') return 'admin-datasets';
    if (currentPage === 'admin-cloud') return 'admin-cloud';
    return null;
  };

  const userRole = user?.role || '';

  return (
    <div className="bg-gray-950 text-gray-300 min-h-screen">
      {isFullScreenPage ? (
        // RENDER LANDING & LOGIN PAGES (FULL SCREEN)
        currentPage === 'landing' ? (
          <LandingPage
            onStartDemo={() => setCurrentPage('login')}
            onStartBusiness={() => setCurrentPage('login')}
          />
        ) : (
          <AuthPages onLogin={handleLogin} />
        )
      ) : (
        // RENDER INNER PORTAL (SIDEBAR + TOPBAR + CONTENT BODY)
        <div className="flex min-h-screen relative">

          {/* Mobile Menu Toggle Button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="lg:hidden fixed bottom-6 right-6 z-50 p-3.5 bg-primary text-white rounded-full shadow-lg"
          >
            <Menu size={20} />
          </button>

          {/* Sidebar Navigation — filtered to role-permitted items only */}
          <div className={`${mobileMenuOpen ? "block" : "hidden"} lg:block`}>
            {/* Backdrop for mobile */}
            {mobileMenuOpen && (
              <div
                className="fixed inset-0 bg-black/60 z-30 lg:hidden"
                onClick={() => setMobileMenuOpen(false)}
              ></div>
            )}
            <Sidebar
              currentPage={currentPage}
              onNavigate={navigateTo}
              user={user}
              onLogout={handleLogout}
            />
          </div>

          {/* Core Content Body */}
          <div className="flex-1 lg:pl-64 flex flex-col min-w-0">
            {/* Topbar Navbar */}
            <Navbar
              currentPage={currentPage}
              activeRole={userRole}
              onNavigate={navigateTo}
            />

            {/* Dashboard Routing Screens — each wrapped in RoleGuard */}
            <main className="p-6 flex-1 space-y-6">

              {/* Consumer dashboards */}
              {['dashboard', 'checker', 'analyzer', 'history'].includes(currentPage) && (
                <RoleGuard pageId={currentPage} userRole={userRole} onNavigate={navigateTo}>
                  <ConsumerDashboard
                    activeSubTab={getSubTabContext()}
                    reviews={reviews}
                    loadingReviews={loadingReviews}
                    onAddReview={handleAddReview}
                    onRefreshReviews={fetchReviews}
                    onNavigate={navigateTo}
                    user={user}
                    setLatestAnalysisResult={setLatestAnalysisResult}
                  />
                </RoleGuard>
              )}

              {/* Business dashboards */}
              {['business-analytics', 'bulk-upload', 'reports'].includes(currentPage) && (
                <RoleGuard pageId={currentPage} userRole={userRole} onNavigate={navigateTo}>
                  <BusinessDashboard
                    activeSubTab={getSubTabContext()}
                    user={user}
                    onRefresh={fetchReviews}
                  />
                </RoleGuard>
              )}

              {/* GNN Dashboard */}
              {currentPage === 'gnn' && (
                <RoleGuard pageId="gnn" userRole={userRole} onNavigate={navigateTo}>
                  <GNNDashboard activeSubTab="gnn" />
                </RoleGuard>
              )}

              {/* AI & NLP dashboards */}
              {currentPage === 'nlp' && (
                <RoleGuard pageId="nlp" userRole={userRole} onNavigate={navigateTo}>
                  <NLPAnalysisPage />
                </RoleGuard>
              )}
              {currentPage === 'ai-detect' && (
                <RoleGuard pageId="ai-detect" userRole={userRole} onNavigate={navigateTo}>
                  <AIReviewDetection 
                    latestAnalysisResult={latestAnalysisResult}
                    setLatestAnalysisResult={setLatestAnalysisResult}
                  />
                </RoleGuard>
              )}
              {currentPage === 'explainable' && (
                <RoleGuard pageId="explainable" userRole={userRole} onNavigate={navigateTo}>
                  <ExplainableAIPage 
                    latestAnalysisResult={latestAnalysisResult}
                    onNavigate={navigateTo}
                    setLatestAnalysisResult={setLatestAnalysisResult}
                  />
                </RoleGuard>
              )}

              {/* Administrative dashboards */}
              {['admin-users', 'admin-datasets', 'admin-cloud'].includes(currentPage) && (
                <RoleGuard pageId={currentPage} userRole={userRole} onNavigate={navigateTo}>
                  <AdminDashboard
                    activeSubTab={getSubTabContext()}
                    user={user}
                  />
                </RoleGuard>
              )}
            </main>
          </div>
        </div>
      )}
    </div>
  );
}
