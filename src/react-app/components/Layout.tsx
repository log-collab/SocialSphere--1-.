import { ReactNode, useState, useEffect } from "react";
import { useAuth } from "../contexts/AuthContext";
import { Link, useLocation } from "react-router-dom";
import { useTranslation } from "../contexts/LanguageContext";
import { Home, Search, User, LogOut, MessageCircle, Bell, Film, FileText, Users, Video, Shield, Briefcase, Handshake, ShoppingCart, Calendar, Gamepad2, Settings } from "lucide-react";
import SearchModal from "./SearchModal";
import MessagesModal from "./MessagesModal";
import NotificationsModal from "./NotificationsModal";

interface LayoutProps {
  children: ReactNode;
}

export default function Layout({ children }: LayoutProps) {
  const { user, logout } = useAuth();
  const location = useLocation();
  const { t, setLanguage } = useTranslation();
  const [showSearch, setShowSearch] = useState(false);
  const [showMessages, setShowMessages] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [unreadNotifications, setUnreadNotifications] = useState(0);
  const [notifications, setNotifications] = useState<any[]>([]);
  const [showLiveModal, setShowLiveModal] = useState(false);
  const [activeLiveStreams, setActiveLiveStreams] = useState<any[]>([]);
  const [scheduledLiveStreams, setScheduledLiveStreams] = useState<any[]>([]);

  const isActive = (path: string) => location.pathname === path;

  useEffect(() => {
    if (user) {
      const ws = new WebSocket(`ws://${window.location.host}/api/ws`);

      ws.onopen = () => {
        console.log("WebSocket connected");
      };

      ws.onmessage = (event) => {
        const message = JSON.parse(event.data);
        if (message.type === 'new_notification') {
          setNotifications((prev) => [message.data, ...prev]);
          setUnreadNotifications((prev) => prev + 1);
        } else if (message.type === 'live_start') {
          setActiveLiveStreams(prev => [...prev, message.data]);
        } else if (message.type === 'live_end') {
          setActiveLiveStreams(prev => prev.filter(stream => stream.user_id !== message.user_id));
        } else if (message.type === 'scheduled_live_stream') {
          setScheduledLiveStreams(prev => [...prev, message.data]);
        }
      };

      ws.onclose = () => {
        console.log("WebSocket disconnected");
      };

      return () => {
        ws.close();
      };
    }
  }, [user]);

  useEffect(() => {
    const fetchActiveStreams = async () => {
      try {
        const response = await fetch("/api/live/active");
        if (response.ok) {
          const data = await response.json();
          setActiveLiveStreams(data);
        }
      } catch (error) {
        console.error("Error fetching active streams:", error);
      }
    };

    const fetchScheduledStreams = async () => {
      try {
        const response = await fetch("/api/live/scheduled");
        if (response.ok) {
          const data = await response.json();
          setScheduledLiveStreams(data);
        }
      } catch (error) {
        console.error("Error fetching scheduled streams:", error);
      }
    };

    if (user) {
      fetchActiveStreams();
      fetchScheduledStreams();
    }
  }, [user]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-blue-50 to-indigo-50">
      <nav className="bg-white/80 backdrop-blur-lg border-b border-white/20 sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-4">
          <div className="flex items-center justify-between h-16">
            <Link to="/" className="text-2xl font-bold bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent">
              {t("app_name")}
            </Link>
            
            <div className="flex items-center gap-6">
              <div className="relative">
                <select
                  onChange={(e) => setLanguage(e.target.value)}
                  className="bg-white/80 backdrop-blur-lg rounded-xl px-3 py-2 text-gray-600 focus:outline-none focus:ring-2 focus:ring-purple-500"
                >
                  <option value="en">English</option>
                  {/* Add more languages here */}
                </select>
              </div>
              {scheduledLiveStreams.length > 0 && (
                <div className="text-sm text-gray-600">
                  {t("upcoming_live")} {scheduledLiveStreams[0].title} {t("at")} {new Date(scheduledLiveStreams[0].scheduled_at).toLocaleTimeString()}
                </div>
              )}
              <Link 
                to="/" 
                className={`p-2 rounded-xl transition-all ${isActive('/') ? 'bg-purple-100 text-purple-600' : 'text-gray-600 hover:bg-gray-100'}`}
              >
                <Home className="w-5 h-5" />
                {t("home")}
              </Link>
              
              <Link 
                to="/reels" 
                className={`p-2 rounded-xl transition-all ${isActive('/reels') ? 'bg-purple-100 text-purple-600' : 'text-gray-600 hover:bg-gray-100'}`}
              >
                <Film className="w-5 h-5" />
                {t("reels")}
              </Link>

              <Link 
                to="/drafts" 
                className={`p-2 rounded-xl transition-all ${isActive('/drafts') ? 'bg-purple-100 text-purple-600' : 'text-gray-600 hover:bg-gray-100'}`}
              >
                <FileText className="w-5 h-5" />
                {t("drafts")}
              </Link>

              <Link 
                to="/groups" 
                className={`p-2 rounded-xl transition-all ${isActive('/groups') ? 'bg-purple-100 text-purple-600' : 'text-gray-600 hover:bg-gray-100'}`}
              >
                <Users className="w-5 h-5" />
                {t("groups")}
              </Link>

              <Link 
                to="/jobs" 
                className={`p-2 rounded-xl transition-all ${isActive('/jobs') ? 'bg-purple-100 text-purple-600' : 'text-gray-600 hover:bg-gray-100'}`}
              >
                <Briefcase className="w-5 h-5" />
                {t("jobs")}
              </Link>

              <Link 
                to="/networking" 
                className={`p-2 rounded-xl transition-all ${isActive('/networking') ? 'bg-purple-100 text-purple-600' : 'text-gray-600 hover:bg-gray-100'}`}
              >
                <Handshake className="w-5 h-5" />
                {t("networking")}
              </Link>

              <Link 
                to="/marketplace" 
                className={`p-2 rounded-xl transition-all ${isActive('/marketplace') ? 'bg-purple-100 text-purple-600' : 'text-gray-600 hover:bg-gray-100'}`}
              >
                <ShoppingCart className="w-5 h-5" />
                {t("marketplace")}
              </Link>

              <Link 
                to="/events" 
                className={`p-2 rounded-xl transition-all ${isActive('/events') ? 'bg-purple-100 text-purple-600' : 'text-gray-600 hover:bg-gray-100'}`}
              >
                <Calendar className="w-5 h-5" />
                {t("events")}
              </Link>

              <Link 
                to="/games" 
                className={`p-2 rounded-xl transition-all ${isActive('/games') ? 'bg-purple-100 text-purple-600' : 'text-gray-600 hover:bg-gray-100'}`}
              >
                <Gamepad2 className="w-5 h-5" />
                {t("games")}
              </Link>

              <button
                onClick={() => setShowLiveModal(true)}
                className="p-2 rounded-xl text-gray-600 hover:bg-gray-100 transition-all"
              >
                <Video className="w-5 h-5" />
                {t("go_live")}
              </button>
              
              <button
                onClick={() => setShowSearch(true)}
                className="p-2 rounded-xl text-gray-600 hover:bg-gray-100 transition-all"
              >
                <Search className="w-5 h-5" />
                {t("search")}
              </button>

              <button
                onClick={() => setShowMessages(true)}
                className="p-2 rounded-xl text-gray-600 hover:bg-gray-100 transition-all"
              >
                <MessageCircle className="w-5 h-5" />
                {t("messages_title")}
              </button>

              <button
                onClick={() => {
                  setShowNotifications(true);
                  setUnreadNotifications(0);
                }}
                className="p-2 rounded-xl text-gray-600 hover:bg-gray-100 transition-all relative"
              >
                <Bell className="w-5 h-5" />
                {t("notifications")}
                {unreadNotifications > 0 && (
                  <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                    {unreadNotifications > 9 ? '9+' : unreadNotifications}
                  </span>
                )}
              </button>
              
              <Link 
                to="/discover" 
                className={`p-2 rounded-xl transition-all ${isActive('/discover') ? 'bg-purple-100 text-purple-600' : 'text-gray-600 hover:bg-gray-100'}`}
              >
                <User className="w-5 h-5" />
                {t("discover")}
              </Link>

              <Link 
                to="/settings" 
                className={`p-2 rounded-xl transition-all ${isActive('/settings') ? 'bg-purple-100 text-purple-600' : 'text-gray-600 hover:bg-gray-100'}`}
              >
                <Settings className="w-5 h-5" />
                {t("settings")}
              </Link>

              {(user?.profile?.role === 'admin' || user?.profile?.role === 'moderator') && (
                <Link 
                  to="/admin" 
                  className={`p-2 rounded-xl transition-all ${isActive('/admin') ? 'bg-purple-100 text-purple-600' : 'text-gray-600 hover:bg-gray-100'}`}
                >
                  <Shield className="w-5 h-5" />
                  {t("admin_panel")}
                </Link>
              )}
              
              <Link 
                to={`/profile/${user.sub}`} 
                className={`p-2 rounded-xl transition-all ${location.pathname.includes('/profile/') ? 'bg-purple-100 text-purple-600' : 'text-gray-600 hover:bg-gray-100'}`}
              >
                <div className="relative">
                  <img
                    src={user.avatar_url || `https://ui-avatars.com/api/?name=${user.sub}&background=random`}
                    alt={t("profile")}
                    className="w-5 h-5 rounded-full object-cover"
                  />
                  {activeLiveStreams.some(stream => stream.user_id === user.id) && (
                    <span className="absolute -bottom-1 -right-1 block h-3 w-3 rounded-full ring-2 ring-white bg-red-500 animate-pulse"></span>
                  )}
                </div>
              </Link>
              
              <button 
                onClick={logout}
                className="p-2 rounded-xl text-gray-600 hover:bg-gray-100 transition-all"
              >
                <LogOut className="w-5 h-5" />
                {t("logout")}
              </button>
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-6xl mx-auto px-4 py-8">
        {children}
      </main>

      {showSearch && <SearchModal onClose={() => setShowSearch(false)} />}
      {showMessages && <MessagesModal onClose={() => setShowMessages(false)} />}
      {showNotifications && <NotificationsModal notifications={notifications} onClose={() => setShowNotifications(false)} />}
      {showLiveModal && <LiveStreamModal onClose={() => setShowLiveModal(false)} />}
    </div>
  );
}