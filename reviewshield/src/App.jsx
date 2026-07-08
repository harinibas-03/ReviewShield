import React, { useState } from 'react';
import Sidebar from './components/Sidebar';
import Navbar from './components/Navbar';
import LandingPage from './pages/LandingPage';
import AuthPages from './pages/AuthPages';
import ConsumerDashboard from './pages/ConsumerDashboard';
import BusinessDashboard from './pages/BusinessDashboard';
import GNNDashboard from './pages/GNNDashboard';
import NLPAnalysisPage from './pages/NLPAnalysisPage';
import AIReviewDetection from './pages/AIReviewDetection';
import ExplainableAIPage from './pages/ExplainableAIPage';
import AdminDashboard from './pages/AdminDashboard';
import { MockDataService } from './services/MockDataService';
import { Menu } from 'lucide-react';

export default function App() {
  const [currentPage, setCurrentPage] = useState('landing');
  const [user, setUser] = useState(null); // { name, email, role }
  const [activeRole, setActiveRole] = useState('consumer');
  
  // Mobile sidebar visibility
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Global review dataset state (pre-filled with mock reviews)
  const [reviews, setReviews] = useState(() => MockDataService.getReviewsList(30));

  // Handler to add manually evaluated review to scan history list
  const handleAddReview = (newReview) => {
    setReviews(prev => [newReview, ...prev]);
  };

  // Quick Demo Auto-login states
  const handleStartDemoConsumer = () => {
    const defaultUser = { name: "Rahul Sharma", email: "rahul@example.com", role: "consumer" };
    setUser(defaultUser);
    setActiveRole("consumer");
    setCurrentPage("dashboard");
  };

  const handleStartDemoBusiness = () => {
    const defaultUser = { name: "David Miller", email: "david@brandguard.com", role: "business-admin" };
    setUser(defaultUser);
    setActiveRole("business-admin");
    setCurrentPage("business-analytics");
  };

  const handleLogin = (loggedUser) => {
    setUser(loggedUser);
    setActiveRole(loggedUser.role);
    // Route to first landing page of respective role
    if (loggedUser.role === 'consumer') {
      setCurrentPage('dashboard');
    } else if (loggedUser.role === 'business-admin') {
      setCurrentPage('business-analytics');
    } else {
      setCurrentPage('admin-cloud');
    }
  };

  const handleLogout = () => {
    setUser(null);
    setCurrentPage('landing');
  };

  const handleRoleChange = (newRole) => {
    setActiveRole(newRole);
    if (user) {
      setUser(prev => ({ ...prev, role: newRole }));
    }
  };

  // Check if current page is full-screen marketing/auth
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
    if (currentPage === 'clusters') return 'clusters';
    if (currentPage === 'admin-users') return 'admin-users';
    if (currentPage === 'admin-datasets') return 'admin-datasets';
    if (currentPage === 'admin-cloud') return 'admin-cloud';
    return null;
  };

  return (
    <div className="bg-gray-950 text-gray-300 min-h-screen">
      {isFullScreenPage ? (
        // RENDER LANDING & LOGIN PAGES (FULL SCREEN)
        currentPage === 'landing' ? (
          <LandingPage 
            onStartDemo={handleStartDemoConsumer} 
            onStartBusiness={handleStartDemoBusiness} 
          />
        ) : (
          <AuthPages onLogin={handleLogin} />
        )
      ) : (
        // RENDER INNER PORTAL (SIDEBAR + TOPBAR + CONTENT CONTENT)
        <div className="flex min-h-screen relative">
          
          {/* Mobile Menu Toggle Button */}
          <button 
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="lg:hidden fixed bottom-6 right-6 z-50 p-3.5 bg-primary text-white rounded-full shadow-lg"
          >
            <Menu size={20} />
          </button>

          {/* Sidebar Navigation */}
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
              onNavigate={(page) => {
                setCurrentPage(page);
                setMobileMenuOpen(false); // Close sidebar on mobile select
              }} 
              user={user}
              onLogout={handleLogout}
            />
          </div>

          {/* Core Content Body */}
          <div className="flex-1 lg:pl-64 flex flex-col min-w-0">
            {/* Topbar Navbar */}
            <Navbar 
              currentPage={currentPage} 
              activeRole={activeRole} 
              onRoleChange={handleRoleChange}
              onNavigate={setCurrentPage}
            />

            {/* Dashboard Routing Screens */}
            <main className="p-6 flex-1 space-y-6">
              
              {/* Consumer dashboards */}
              {['dashboard', 'checker', 'analyzer', 'history'].includes(currentPage) && (
                <ConsumerDashboard 
                  activeSubTab={getSubTabContext()} 
                  reviews={reviews}
                  onAddReview={handleAddReview}
                  onNavigate={setCurrentPage}
                />
              )}

              {/* Business dashboards */}
              {['business-analytics', 'bulk-upload', 'reports'].includes(currentPage) && (
                <BusinessDashboard 
                  activeSubTab={getSubTabContext()} 
                />
              )}

              {/* GNN Dashboards */}
              {['gnn', 'clusters'].includes(currentPage) && (
                <GNNDashboard 
                  activeSubTab={getSubTabContext()} 
                />
              )}

              {/* AI & NLP dashboards */}
              {currentPage === 'nlp' && <NLPAnalysisPage />}
              {currentPage === 'ai-detect' && <AIReviewDetection />}
              {currentPage === 'explainable' && <ExplainableAIPage />}

              {/* Administrative dashboards */}
              {['admin-users', 'admin-datasets', 'admin-cloud'].includes(currentPage) && (
                <AdminDashboard 
                  activeSubTab={getSubTabContext()} 
                />
              )}
            </main>
          </div>
        </div>
      )}
    </div>
  );
}
