import React, { useState, useEffect } from 'react';
import { AdminProvider, useAdmin } from './context/AdminContext';
import { ToastProvider } from './context/ToastContext';
import { PageRoute } from './types';

// Layout & Common Components
import { AppSidebar } from './components/layout/AppSidebar';
import { AppTopHeader } from './components/layout/AppTopHeader';
import { MobileBottomNav } from './components/layout/MobileBottomNav';
import { MobileMenuDrawer } from './components/layout/MobileMenuDrawer';
import { Footer } from './components/layout/Footer';
import { AnnouncementBanner } from './components/common/AnnouncementBanner';
import { OwnerQuickAccessBar } from './components/common/OwnerQuickAccessBar';
import { FloatingWhatsApp } from './components/common/FloatingWhatsApp';
import { GlobalSearchModal } from './components/common/GlobalSearchModal';
import { BrowserPushManager } from './components/notifications/BrowserPushManager';
import { IncomingMessageNotification } from './components/notifications/IncomingMessageNotification';
import { SEOHead } from './components/common/SEOHead';

// Pages
import { AuthPage } from './pages/AuthPage';
import { HomePage } from './pages/HomePage';
import { BlogListingPage } from './pages/BlogListingPage';
import { ArticleDetailPage } from './pages/ArticleDetailPage';
import { AdmissionPage } from './pages/AdmissionPage';
import { ScholarshipsPage } from './pages/ScholarshipsPage';
import { ServicesPage } from './pages/ServicesPage';
import { AskGiftedPage } from './pages/AskGiftedPage';
import { CategoriesPage } from './pages/CategoriesPage';
import { AboutPage } from './pages/AboutPage';
import { ContactPage } from './pages/ContactPage';
import { LegalPages } from './pages/LegalPages';
import { AdminDashboardPage } from './pages/AdminDashboardPage';
import { CommunityPage } from './pages/CommunityPage';
import { MessagesPage } from './pages/MessagesPage';
import { OrdersPage } from './pages/OrdersPage';
import { CbtPage } from './pages/CbtPage';

const AppContent: React.FC = () => {
  const { hasUserSignedUp, isAdminLoggedIn } = useAdmin();
  const [currentPage, setCurrentPage] = useState<PageRoute>('home');
  const [routeParams, setRouteParams] = useState<Record<string, string>>({});
  const [searchModalOpen, setSearchModalOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Authentication condition: User must either be a registered student OR authenticated admin
  const isAuthenticated = hasUserSignedUp || isAdminLoggedIn;

  const handleNavigate = (page: PageRoute, params: Record<string, string> = {}) => {
    setCurrentPage(page);
    setRouteParams(params);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  };

  // Keyboard shortcut listener for global search
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setSearchModalOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // MANDATORY AUTHENTICATION GATE:
  // If the user has not signed up as a student and is not logged in as admin,
  // render the AuthPage immediately. ZERO preview, ZERO dashboard, ZERO flash!
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-slate-950 font-sans text-slate-100">
        <SEOHead />
        <AuthPage
          onSuccess={(role) => {
            if (role === 'admin') {
              setCurrentPage('admin');
            } else {
              setCurrentPage('home');
            }
          }}
        />
      </div>
    );
  }

  // Once authenticated (Student or Admin), render the full application smoothly
  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 selection:bg-blue-600 selection:text-white font-sans">
      <SEOHead />

      {/* Admin Quick Action Utility Bar (Completely removed/hidden for students) */}
      {isAdminLoggedIn && (
        <OwnerQuickAccessBar currentPage={currentPage} onNavigate={handleNavigate} />
      )}

      {/* Live Breaking News Ticker */}
      <AnnouncementBanner onNavigate={handleNavigate} />

      {/* Master Application Shell */}
      <div className="flex-1 flex min-h-0 w-full relative">
        {/* Desktop Left Sidebar (>= 1024px lg) */}
        <AppSidebar
          currentPage={currentPage}
          onNavigate={handleNavigate}
          onOpenSearch={() => setSearchModalOpen(true)}
          onOpenSignup={() => handleNavigate('connect')}
        />

        {/* Independent Main Content Container */}
        <div className="flex-1 flex flex-col min-w-0 bg-slate-50">
          {/* Lightweight Utility Top Header */}
          <AppTopHeader
            currentPage={currentPage}
            onNavigate={handleNavigate}
            onOpenSearch={() => setSearchModalOpen(true)}
            onOpenSignup={() => handleNavigate('connect')}
            onToggleMobileMenu={() => setMobileMenuOpen(true)}
          />

          {/* Dynamic Page Views with clearance for mobile bottom nav */}
          <main className="flex-1 pb-20 md:pb-0">
            {currentPage === 'home' && (
              <HomePage
                onNavigate={handleNavigate}
                onOpenSearch={() => setSearchModalOpen(true)}
              />
            )}

            {currentPage === 'blog' && (
              <BlogListingPage
                initialCategory={routeParams.category}
                initialSearchQuery={routeParams.search}
                onNavigate={handleNavigate}
              />
            )}

            {currentPage === 'article' && (
              <ArticleDetailPage
                slug={routeParams.slug || ''}
                onNavigate={handleNavigate}
              />
            )}

            {currentPage === 'admissions' && (
              <AdmissionPage onNavigate={handleNavigate} />
            )}

            {currentPage === 'scholarships' && (
              <ScholarshipsPage onNavigate={handleNavigate} />
            )}

            {currentPage === 'services' && (
              <ServicesPage onNavigate={handleNavigate} />
            )}

            {currentPage === 'ask-gifted' && (
              <AskGiftedPage onNavigate={handleNavigate} />
            )}

            {currentPage === 'categories' && (
              <CategoriesPage onNavigate={handleNavigate} />
            )}

            {currentPage === 'about' && (
              <AboutPage onNavigate={handleNavigate} />
            )}

            {currentPage === 'contact' && (
              <ContactPage onNavigate={handleNavigate} />
            )}

            {currentPage === 'privacy' && (
              <LegalPages type="privacy" onNavigate={handleNavigate} />
            )}

            {currentPage === 'terms' && (
              <LegalPages type="terms" onNavigate={handleNavigate} />
            )}

            {currentPage === 'disclaimer' && (
              <LegalPages type="disclaimer" onNavigate={handleNavigate} />
            )}

            {currentPage === 'admin' && (
              <AdminDashboardPage onNavigate={handleNavigate} />
            )}

            {(currentPage === 'community' || currentPage === 'connect') && (
              <CommunityPage 
                initialTab={(routeParams.tab as any) || (currentPage === 'connect' ? 'discover' : undefined)}
                initialStudentId={routeParams.studentId}
                initialRequestId={routeParams.requestId}
                onNavigate={handleNavigate} 
              />
            )}

            {currentPage === 'messages' && (
              <MessagesPage 
                initialRecipientId={routeParams.recipientId || routeParams.senderId || routeParams.peerId || routeParams.conversationId} 
                onNavigate={handleNavigate} 
              />
            )}

            {currentPage === 'orders' && (
              <OrdersPage 
                initialReference={routeParams.reference || routeParams.ref} 
                onNavigate={handleNavigate} 
              />
            )}

            {currentPage === 'cbt' && (
              <CbtPage 
                initialSubjectId={routeParams.subjectId || routeParams.subject}
                initialMode={routeParams.mode}
                onNavigate={handleNavigate} 
              />
            )}
          </main>

          {/* Footer (Inside Independent Main Content Container) */}
          <Footer onNavigate={handleNavigate} />
        </div>
      </div>

      {/* Mobile Fixed Bottom Navigation Bar (< 768px md) */}
      <MobileBottomNav
        currentPage={currentPage}
        onNavigate={handleNavigate}
        onOpenMenu={() => setMobileMenuOpen(true)}
      />

      {/* Slide-over Portal Menu Drawer for Mobile & Tablet */}
      <MobileMenuDrawer
        isOpen={mobileMenuOpen}
        onClose={() => setMobileMenuOpen(false)}
        currentPage={currentPage}
        onNavigate={handleNavigate}
        onOpenSignup={() => handleNavigate('connect')}
      />

      {/* Global Floating Elements & Modals */}
      <FloatingWhatsApp />
      <BrowserPushManager />
      <IncomingMessageNotification onNavigate={handleNavigate} />
      <GlobalSearchModal
        isOpen={searchModalOpen}
        onClose={() => setSearchModalOpen(false)}
        onNavigate={handleNavigate}
      />
    </div>
  );
};

export default function App() {
  return (
    <ToastProvider>
      <AdminProvider>
        <AppContent />
      </AdminProvider>
    </ToastProvider>
  );
}
