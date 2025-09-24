import { useState, useEffect, useRef } from "react";
import { useAuth } from "../contexts/AuthContext";
import { Plus } from "lucide-react";
import ReelCard from "../components/ReelCard";
import CreateReelModal from "../components/CreateReelModal";

interface ReelData {
  id: number;
  user_id: string;
  video_url: string;
  thumbnail_url?: string;
  title?: string;
  description?: string;
  music_track?: string;
  likes_count: number;
  comments_count: number;
  shares_count: number;
  views_count: number;
  created_at: string;
  user_profile: {
    id: number;
    user_id: string;
    username: string;
    display_name?: string;
    avatar_url?: string;
    followers_count: number;
    following_count: number;
    posts_count: number;
  };
  is_liked?: boolean;
  is_following?: boolean;
}

export default function Reels() {
  const { } = useAuth();
  const [reels, setReels] = useState<ReelData[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const fetchReels = async () => {
    try {
      const response = await fetch("/api/reels");
      if (response.ok) {
        const data = await response.json();
        setReels(data);
      }
    } catch (error) {
      console.error("Error fetching reels:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReels();
  }, []);

  useEffect(() => {
    const handleScroll = () => {
      if (!containerRef.current) return;
      
      const container = containerRef.current;
      const scrollTop = container.scrollTop;
      const reelHeight = container.clientHeight;
      const newIndex = Math.round(scrollTop / reelHeight);
      
      if (newIndex !== currentIndex && newIndex >= 0 && newIndex < reels.length) {
        setCurrentIndex(newIndex);
      }
    };

    const container = containerRef.current;
    if (container) {
      container.addEventListener('scroll', handleScroll);
      return () => container.removeEventListener('scroll', handleScroll);
    }
  }, [currentIndex, reels.length]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowUp' && currentIndex > 0) {
        e.preventDefault();
        scrollToReel(currentIndex - 1);
      } else if (e.key === 'ArrowDown' && currentIndex < reels.length - 1) {
        e.preventDefault();
        scrollToReel(currentIndex + 1);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [currentIndex, reels.length]);

  const scrollToReel = (index: number) => {
    if (!containerRef.current) return;
    
    const container = containerRef.current;
    const reelHeight = container.clientHeight;
    container.scrollTo({
      top: index * reelHeight,
      behavior: 'smooth'
    });
    setCurrentIndex(index);
  };

  if (loading) {
    return (
      <div className="h-screen bg-black flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white"></div>
      </div>
    );
  }

  return (
    <div className="relative h-screen bg-black overflow-hidden">
      <div
        ref={containerRef}
        className="h-full overflow-y-scroll snap-y snap-mandatory"
        style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
      >
        <style>{`::-webkit-scrollbar { display: none; }`}</style>
        
        {reels.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-white">
            <div className="text-center mb-8">
              <h2 className="text-2xl font-bold mb-4">No Reels Yet</h2>
              <p className="text-gray-300 mb-6">Be the first to create amazing short videos!</p>
              <button
                onClick={() => setShowCreateModal(true)}
                className="bg-gradient-to-r from-purple-600 to-blue-600 text-white px-8 py-3 rounded-full font-medium hover:from-purple-700 hover:to-blue-700 transition-all shadow-lg"
              >
                Create Your First Reel
              </button>
            </div>
          </div>
        ) : (
          reels.map((reel, index) => (
            <div key={reel.id} className="h-full snap-start">
              <ReelCard
                reel={reel}
                isActive={index === currentIndex}
                onUpdate={fetchReels}
              />
            </div>
          ))
        )}
      </div>

      <button
        onClick={() => setShowCreateModal(true)}
        className="fixed bottom-6 right-6 w-14 h-14 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-full flex items-center justify-center shadow-lg hover:shadow-xl hover:scale-105 transition-all z-10"
      >
        <Plus className="w-6 h-6" />
      </button>

      {reels.length > 1 && (
        <div className="fixed right-4 top-1/2 -translate-y-1/2 flex flex-col gap-1 z-10">
          {reels.map((_, index) => (
            <button
              key={index}
              onClick={() => scrollToReel(index)}
              className={`w-1 h-8 rounded-full transition-all ${
                index === currentIndex ? 'bg-white' : 'bg-white/40'
              }`}
            />
          ))}
        </div>
      )}

      {showCreateModal && (
        <CreateReelModal
          onClose={() => setShowCreateModal(false)}
          onReelCreated={() => {
            fetchReels();
            setShowCreateModal(false);
          }}
        />
      )}
    </div>
  );
}
