import { useState, useRef, useEffect } from "react";
import { Heart, MessageCircle, Share2, Music, Play, Volume2, VolumeX, MoreVertical } from "lucide-react";
import { Link } from "react-router-dom";
import FollowButton from "./FollowButton";

interface ReelData {
  id: number;
  user_id: string;
  video_url: string;
  thumbnail_url?: string;
  title?: string;
  description?: string;
  music_track?: string;
  music_url?: string;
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

interface ReelCardProps {
  reel: ReelData;
  isActive: boolean;
  onUpdate?: () => void;
}

export default function ReelCard({ reel, isActive }: ReelCardProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const audioRef = useRef<HTMLAudioElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [liked, setLiked] = useState(reel.is_liked || false);
  const [likesCount, setLikesCount] = useState(reel.likes_count);
  const [following, setFollowing] = useState(reel.is_following || false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const video = videoRef.current;
    const audio = audioRef.current;
    if (!video) return;

    if (isActive) {
      video.currentTime = 0;
      video.play().then(() => setIsPlaying(true)).catch(() => setIsPlaying(false));
      if (audio) {
        audio.currentTime = 0;
        audio.play();
      }
      markAsViewed();
    } else {
      video.pause();
      if (audio) {
        audio.pause();
      }
      setIsPlaying(false);
    }
  }, [isActive]);

  const markAsViewed = async () => {
    try {
      await fetch(`/api/reels/${reel.id}/view`, { method: "POST" });
    } catch (error) {
      console.error("Error marking reel as viewed:", error);
    }
  };

  const togglePlay = () => {
    const video = videoRef.current;
    const audio = audioRef.current;
    if (!video) return;

    if (video.paused) {
      video.play().then(() => setIsPlaying(true));
      if (audio) audio.play();
    } else {
      video.pause();
      if (audio) audio.pause();
      setIsPlaying(false);
    }
  };

  const toggleMute = () => {
    const video = videoRef.current;
    const audio = audioRef.current;
    if (!video) return;

    video.muted = !video.muted;
    if (audio) audio.muted = !audio.muted;
    setIsMuted(video.muted);
  };

  const handleLike = async () => {
    if (loading) return;
    
    setLoading(true);
    try {
      const response = await fetch(`/api/reels/${reel.id}/like`, {
        method: "POST",
      });

      if (response.ok) {
        const data = await response.json();
        setLiked(data.liked);
        setLikesCount(prev => data.liked ? prev + 1 : prev - 1);
      }
    } catch (error) {
      console.error("Error liking reel:", error);
    } finally {
      setLoading(false);
    }
  };

  

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: reel.title || `Reel by ${reel.user_profile.display_name || reel.user_profile.username}`,
          text: reel.description || "Check out this reel!",
          url: window.location.href,
        });
      } catch (error) {
        console.log("Error sharing:", error);
      }
    } else {
      navigator.clipboard.writeText(window.location.href);
    }
  };

  const extractHashtags = (text: string) => {
    if (!text) return [text];
    
    const hashtagRegex = /#(\w+)/g;
    const parts = [];
    let lastIndex = 0;
    let match;

    while ((match = hashtagRegex.exec(text)) !== null) {
      if (match.index > lastIndex) {
        parts.push(text.slice(lastIndex, match.index));
      }
      parts.push(
        <Link
          key={match.index}
          to={`/hashtag/${match[1]}`}
          className="text-white font-bold hover:text-purple-300 transition-colors"
        >
          #{match[1]}
        </Link>
      );
      lastIndex = hashtagRegex.lastIndex;
    }

    if (lastIndex < text.length) {
      parts.push(text.slice(lastIndex));
    }

    return parts.length > 0 ? parts : [text];
  };

  return (
    <div className="relative w-full h-screen bg-black overflow-hidden">
      <video
        ref={videoRef}
        src={reel.video_url}
        className="absolute inset-0 w-full h-full object-cover"
        loop
        playsInline
        onClick={togglePlay}
        onEnded={() => setIsPlaying(false)}
      />

      {reel.music_url && (
        <audio ref={audioRef} src={reel.music_url} loop />
      )}

      <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/20" />

      {!isPlaying && (
        <button
          onClick={togglePlay}
          className="absolute inset-0 flex items-center justify-center bg-black/20 transition-opacity"
        >
          <Play className="w-16 h-16 text-white fill-white opacity-80" />
        </button>
      )}

      <div className="absolute top-4 left-4 right-4 flex items-start justify-between">
        <div className="flex items-center gap-3">
          <Link to={`/profile/${reel.user_profile.username}`}>
            <img
              src={reel.user_profile.avatar_url || `https://ui-avatars.com/api/?name=${reel.user_profile.username}&background=random`}
              alt={reel.user_profile.username}
              className="w-12 h-12 rounded-full object-cover border-2 border-white shadow-lg"
            />
          </Link>
          <div>
            <Link 
              to={`/profile/${reel.user_profile.username}`}
              className="font-semibold text-white hover:text-purple-300 transition-colors"
            >
              {reel.user_profile.display_name || reel.user_profile.username}
            </Link>
            <p className="text-white/80 text-sm">@{reel.user_profile.username}</p>
          </div>
          {!following && (
            <FollowButton
              userId={reel.user_id}
              initialFollowing={following}
              onFollowChange={(isFollowing) => setFollowing(isFollowing)}
              size="sm"
              variant="primary"
              className="text-sm font-medium rounded-full"
            />
          )}
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={toggleMute}
            className="p-2 bg-black/30 text-white rounded-full hover:bg-black/50 transition-colors"
          >
            {isMuted ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
          </button>
          <button className="p-2 bg-black/30 text-white rounded-full hover:bg-black/50 transition-colors">
            <MoreVertical className="w-5 h-5" />
          </button>
        </div>
      </div>

      <div className="absolute bottom-20 left-4 right-20">
        {reel.title && (
          <h3 className="text-white font-bold text-lg mb-2">{reel.title}</h3>
        )}
        {reel.description && (
          <p className="text-white mb-3 leading-relaxed">
            {extractHashtags(reel.description)}
          </p>
        )}
        {reel.music_track && (
          <div className="flex items-center gap-2 text-white/80">
            <Music className="w-4 h-4" />
            <span className="text-sm">{reel.music_track}</span>
          </div>
        )}
      </div>

      <div className="absolute bottom-20 right-4 flex flex-col items-center gap-6">
        <button
          onClick={handleLike}
          disabled={loading}
          className={`flex flex-col items-center gap-1 p-2 transition-colors ${
            liked ? "text-red-500" : "text-white hover:text-red-400"
          }`}
        >
          <Heart className={`w-8 h-8 ${liked ? "fill-current" : ""}`} />
          <span className="text-sm font-medium">{likesCount}</span>
        </button>

        <button className="flex flex-col items-center gap-1 p-2 text-white hover:text-blue-400 transition-colors">
          <MessageCircle className="w-8 h-8" />
          <span className="text-sm font-medium">{reel.comments_count}</span>
        </button>

        <button
          onClick={handleShare}
          className="flex flex-col items-center gap-1 p-2 text-white hover:text-green-400 transition-colors"
        >
          <Share2 className="w-8 h-8" />
          <span className="text-sm font-medium">{reel.shares_count}</span>
        </button>

        <div className="flex flex-col items-center gap-1 text-white/60">
          <div className="w-8 h-8 flex items-center justify-center">
            <span className="text-xs">👁️</span>
          </div>
          <span className="text-sm font-medium">{reel.views_count}</span>
        </div>
      </div>
    </div>
  );
}
