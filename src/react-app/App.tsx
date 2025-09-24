import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { AuthProvider, useAuth } from "./contexts/AuthContext";
import { SocketProvider } from "./contexts/SocketContext";
import { PostProvider } from "./contexts/PostContext";
import { GroupProvider } from "./contexts/GroupContext";
import { PageProvider } from "./contexts/PageContext";
import { MessageProvider } from "./contexts/MessageContext";
import { LiveStreamProvider } from "./contexts/LiveStreamContext";
import { AudioRoomProvider } from "./contexts/AudioRoomContext";
import { EventProvider } from "./contexts/EventContext";
import { MarketplaceProvider } from "./contexts/MarketplaceContext";
import { JobProvider } from "./contexts/JobContext";
import { MonetizationProvider } from "./contexts/MonetizationContext";
import { GamificationProvider } from "./contexts/GamificationContext";
import { AIProvider } from "./contexts/AIContext";
import { ModerationProvider } from "./contexts/ModerationContext";

import HomePage from "@/react-app/pages/Home";
import AuthCallbackPage from "@/react-app/pages/AuthCallback";
import ProfilePage from "@/react-app/pages/Profile";
import DiscoverPage from "@/react-app/pages/Discover";
import HashtagPage from "@/react-app/pages/HashtagPage";
import SavedPosts from "@/react-app/pages/SavedPosts";
import ReelsPage from "@/react-app/pages/Reels";
import DraftsPage from "@/react-app/pages/Drafts";
import GroupPage from "@/react-app/pages/GroupPage";
import GroupsPage from "@/react-app/pages/GroupsPage";
import AdminPage from "@/react-app/pages/AdminPage";
import AnalyticsDashboard from "@/react-app/pages/AnalyticsDashboard";
import ActivityLog from "@/react-app/pages/ActivityLog";
import Layout from "@/react-app/components/Layout";
import LoginModal from "./components/LoginModal";

import JobBoard from "./pages/professional/JobBoard";
import Networking from "./pages/professional/Networking";
import Marketplace from "./pages/marketplace/Marketplace";
import Events from "./pages/events/Events";
import Games from "./pages/games/Games";
import Settings from "./pages/settings/Settings";
import Privacy from "./pages/settings/Privacy";
import Notifications from "./pages/settings/Notifications";
import Account from "./pages/settings/Account";

const AppContent = () => {
  const { user, loading } = useAuth();

  if (loading) {
    return <div>Loading...</div>;
  }

  if (!user) {
    return <LoginModal />;
  }

  return (
    <Router>
      <Routes>
        <Route path="/" element={<Layout><HomePage /></Layout>} />
        <Route path="/auth/callback" element={<AuthCallbackPage />} />
        <Route path="/profile/:username" element={<Layout><ProfilePage /></Layout>} />
        <Route path="/discover" element={<Layout><DiscoverPage /></Layout>} />
        <Route path="/hashtag/:hashtag" element={<Layout><HashtagPage /></Layout>} />
        <Route path="/saved" element={<Layout><SavedPosts /></Layout>} />
        <Route path="/reels" element={<ReelsPage />} />
        <Route path="/drafts" element={<Layout><DraftsPage /></Layout>} />
        <Route path="/groups/:id" element={<Layout><GroupPage /></Layout>} />
        <Route path="/groups" element={<Layout><GroupsPage /></Layout>} />
        <Route path="/admin" element={<Layout><AdminPage /></Layout>} />
        <Route path="/analytics" element={<Layout><AnalyticsDashboard /></Layout>} />
        <Route path="/activity" element={<Layout><ActivityLog /></Layout>} />
        <Route path="/jobs" element={<Layout><JobBoard /></Layout>} />
        <Route path="/networking" element={<Layout><Networking /></Layout>} />
        <Route path="/marketplace" element={<Layout><Marketplace /></Layout>} />
        <Route path="/events" element={<Layout><Events /></Layout>} />
        <Route path="/games" element={<Layout><Games /></Layout>} />
        <Route path="/settings" element={<Layout><Settings /></Layout>} />
        <Route path="/settings/privacy" element={<Layout><Privacy /></Layout>} />
        <Route path="/settings/notifications" element={<Layout><Notifications /></Layout>} />
        <Route path="/settings/account" element={<Layout><Account /></Layout>} />
      </Routes>
    </Router>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <SocketProvider>
        <PostProvider>
          <GroupProvider>
            <PageProvider>
              <MessageProvider>
                <LiveStreamProvider>
                  <AudioRoomProvider>
                    <EventProvider>
                      <MarketplaceProvider>
                        <JobProvider>
                          <MonetizationProvider>
                            <GamificationProvider>
                              <AIProvider>
                                <ModerationProvider>
                                  <AppContent />
                                </ModerationProvider>
                              </AIProvider>
                            </GamificationProvider>
                          </MonetizationProvider>
                        </JobProvider>
                      </MarketplaceProvider>
                    </EventProvider>
                  </AudioRoomProvider>
                </LiveStreamProvider>
              </MessageProvider>
            </PageProvider>
          </GroupProvider>
        </PostProvider>
      </SocketProvider>
    </AuthProvider>
  );
}