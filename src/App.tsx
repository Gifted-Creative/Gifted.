import React, { useState, useEffect } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { NotificationProvider, useNotifications } from './context/NotificationContext';
import { Header } from './components/common/Header';
import { Sidebar } from './components/common/Sidebar';
import { RightSidebar } from './components/common/RightSidebar';
import { MobileNav } from './components/common/MobileNav';
import { NotificationToastContainer } from './components/common/NotificationToast';
import { LandingPage } from './components/auth/LandingPage';
import { AuthModal } from './components/auth/AuthModal';
import { OnboardingModal } from './components/auth/OnboardingModal';
import { Feed } from './components/feed/Feed';
import { ExploreView } from './components/explore/ExploreView';
import { CommunitiesView } from './components/communities/CommunitiesView';
import { DirectMessenger } from './components/chat/DirectMessenger';
import { NotificationsView } from './components/notifications/NotificationsView';
import { SavedPostsView } from './components/saved/SavedPostsView';
import { ProfileView } from './components/profile/ProfileView';
import { AdminDashboardView } from './components/admin/AdminDashboardView';
import { SettingsView } from './components/settings/SettingsView';
import { ReportModal } from './components/common/ReportModal';
import { PostComposer } from './components/feed/PostComposer';
import { User } from './types';
import { X } from 'lucide-react';

const MainAppContent: React.FC = () => {
  const { user, loading, showAuthModal, authModalMode, closeAuthModal, openAuthModal, isOnboarding, completeOnboarding } = useAuth();
  const { setOnNavigateTarget } = useNotifications();

  const [currentTab, setCurrentTab] = useState<string>('feed');
  const [tabMeta, setTabMeta] = useState<any>({});
  const [showLanding, setShowLanding] = useState<boolean>(false);

  // Floating Create Post modal
  const [showCreatePostModal, setShowCreatePostModal] = useState<boolean>(false);

  // Direct Message active target
  const [directMessageRecipient, setDirectMessageRecipient] = useState<User | null>(null);

  // Report modal state
  const [reportState, setReportState] = useState<{ isOpen: boolean; targetId: string; targetType: 'post' | 'comment' }>({
    isOpen: false,
    targetId: '',
    targetType: 'post',
  });

  // Wire deep linking navigation from notifications
  useEffect(() => {
    setOnNavigateTarget((type: string, id: string) => {
      if (type === 'message') {
        setCurrentTab('messages');
      } else if (type === 'post' || type === 'comment' || type === 'reaction') {
        setCurrentTab('feed');
      } else if (type === 'friend' || type === 'follow') {
        setCurrentTab('profile');
      }
    });
  }, [setOnNavigateTarget]);

  // Handle Tab Selection
  const handleSelectTab = (tab: string, meta?: any) => {
    setCurrentTab(tab);
    setTabMeta(meta || {});
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenDirectChat = (targetUser: User) => {
    setDirectMessageRecipient(targetUser);
    setCurrentTab('messages');
  };

  const handleViewProfile = (username: string) => {
    setCurrentTab('profile');
    setTabMeta({ username });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectHashtag = (tag: string) => {
    setCurrentTab('explore');
    setTabMeta({ query: tag });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenReport = (targetId: string, targetType: 'post' | 'comment') => {
    setReportState({
      isOpen: true,
      targetId,
      targetType,
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#070C18] flex items-center justify-center text-white">
        <div className="flex flex-col items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-blue-600 via-indigo-600 to-purple-600 flex items-center justify-center animate-pulse shadow-xl shadow-blue-500/20">
            <span className="text-xl font-black">G</span>
          </div>
          <span className="text-xs text-blue-400 font-semibold tracking-wider">LOADING GIFTED...</span>
        </div>
      </div>
    );
  }

  // If user is guest and wants landing page
  if (!user && showLanding) {
    return (
      <>
        <LandingPage
          onOpenAuth={(mode) => openAuthModal(mode)}
          onExploreGuest={() => setShowLanding(false)}
        />
        <AuthModal
          isOpen={showAuthModal}
          onClose={closeAuthModal}
          initialMode={authModalMode}
        />
      </>
    );
  }

  return (
    <div className="min-h-screen bg-[#070C18] text-slate-100 flex flex-col selection:bg-blue-600/40">
      {/* Toast Notification Container */}
      <NotificationToastContainer />

      {/* Top Header */}
      <Header
        currentTab={currentTab}
        onSelectTab={handleSelectTab}
        onOpenCreatePost={() => setShowCreatePostModal(true)}
      />

      {/* Main Content Layout Grid */}
      <div className="flex-1 max-w-7xl w-full mx-auto px-2 sm:px-4 lg:px-6 pt-4 flex justify-center gap-5">
        {/* Left Desktop Sidebar */}
        <Sidebar
          currentTab={currentTab}
          onSelectTab={handleSelectTab}
          onOpenCreatePost={() => setShowCreatePostModal(true)}
        />

        {/* Central View Area */}
        <main className="flex-1 max-w-3xl min-w-0">
          {currentTab === 'feed' && (
            <Feed
              onSelectHashtag={handleSelectHashtag}
              onViewProfile={handleViewProfile}
              onOpenDirectChat={handleOpenDirectChat}
              onOpenReport={handleOpenReport}
            />
          )}

          {currentTab === 'explore' && (
            <ExploreView
              initialQuery={tabMeta?.query || ''}
              onSelectHashtag={handleSelectHashtag}
              onViewProfile={handleViewProfile}
              onOpenDirectChat={handleOpenDirectChat}
            />
          )}

          {currentTab === 'communities' && (
            <CommunitiesView
              onSelectHashtag={handleSelectHashtag}
              onViewProfile={handleViewProfile}
              onOpenDirectChat={handleOpenDirectChat}
            />
          )}

          {currentTab === 'messages' && (
            <DirectMessenger
              initialRecipient={directMessageRecipient}
              onViewProfile={handleViewProfile}
              onCloseDirectChat={() => setDirectMessageRecipient(null)}
            />
          )}

          {currentTab === 'notifications' && (
            <NotificationsView
              onViewProfile={handleViewProfile}
              onNavigateTarget={(type, id) => {
                if (type === 'message') setCurrentTab('messages');
                else setCurrentTab('feed');
              }}
            />
          )}

          {currentTab === 'saved' && (
            <SavedPostsView
              onSelectHashtag={handleSelectHashtag}
              onViewProfile={handleViewProfile}
            />
          )}

          {currentTab === 'profile' && (
            <ProfileView
              username={tabMeta?.username}
              onSelectHashtag={handleSelectHashtag}
              onViewProfile={handleViewProfile}
              onOpenDirectChat={handleOpenDirectChat}
            />
          )}

          {currentTab === 'admin' && <AdminDashboardView />}

          {currentTab === 'settings' && <SettingsView />}
        </main>

        {/* Right Desktop Sidebar */}
        <RightSidebar
          onSelectHashtag={handleSelectHashtag}
          onOpenChatWithUser={handleOpenDirectChat}
          onViewProfile={handleViewProfile}
        />
      </div>

      {/* Mobile Bottom Navigation Bar */}
      <MobileNav
        currentTab={currentTab}
        onSelectTab={handleSelectTab}
        onOpenCreatePost={() => setShowCreatePostModal(true)}
      />

      {/* Auth Modal (Login / Sign Up / Forgot Password) */}
      <AuthModal
        isOpen={showAuthModal}
        onClose={closeAuthModal}
        initialMode={authModalMode}
      />

      {/* Onboarding Wizard (Post-registration) */}
      <OnboardingModal
        isOpen={isOnboarding}
        onFinish={completeOnboarding}
      />

      {/* Floating Create Post Modal */}
      {showCreatePostModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <div className="w-full max-w-lg bg-[#0F172A] border border-slate-700 rounded-2xl p-4 shadow-2xl relative">
            <div className="flex items-center justify-between mb-3 pb-2 border-b border-slate-800">
              <span className="text-xs font-bold text-white uppercase tracking-wider">Create New Post</span>
              <button
                onClick={() => setShowCreatePostModal(false)}
                className="text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <PostComposer
              onPostCreated={() => {
                setShowCreatePostModal(false);
                setCurrentTab('feed');
              }}
            />
          </div>
        </div>
      )}

      {/* Report Content Modal */}
      <ReportModal
        isOpen={reportState.isOpen}
        targetId={reportState.targetId}
        targetType={reportState.targetType}
        onClose={() => setReportState({ isOpen: false, targetId: '', targetType: 'post' })}
      />
    </div>
  );
};

export function App() {
  return (
    <AuthProvider>
      <NotificationProvider>
        <MainAppContent />
      </NotificationProvider>
    </AuthProvider>
  );
}

export default App;
