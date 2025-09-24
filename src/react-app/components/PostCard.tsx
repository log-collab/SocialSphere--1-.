import { useState } from "react";
import { Link } from "react-router-dom";
import { Heart, MessageCircle, MoreHorizontal, Bookmark, Share2, Flag, BarChart2, Pin } from "lucide-react";
import { useAuth } from "../contexts/AuthContext";
import { PostWithUser } from "../../shared/types";
import CommentsSection from "./CommentsSection";
import ReportModal from "./ReportModal";

interface PostCardProps {
  post: PostWithUser;
  onUpdate: () => void;
}

export default function PostCard({ post, onUpdate }: PostCardProps) {
  const { user } = useAuth();
  const [showComments, setShowComments] = useState(false);
  const [showReportModal, setShowReportModal] = useState(false);
  const [showAnalyticsModal, setShowAnalyticsModal] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [liked, setLiked] = useState(post.is_liked || false);
  const [saved, setSaved] = useState(post.is_saved || false);
  const [likesCount, setLikesCount] = useState(post.likes_count);
  const [loading, setLoading] = useState(false);

  const handlePin = async () => {
    try {
      const response = await fetch(`/api/posts/${post.id}/pin`, {
        method: "POST",
      });
      if (response.ok) {
        onUpdate(); // Refresh posts to reflect pin status change
      }
    } catch (error) {
      console.error("Error pinning post:", error);
    }
  };

  const handleLike = async () => {
    if (loading) return;
    
    setLoading(true);
    try {
      const response = await fetch(`/api/posts/${post.id}/like`, {
        method: "POST",
      });

      if (response.ok) {
        const data = await response.json();
        setLiked(data.liked);
        setLikesCount(prev => data.liked ? prev + 1 : prev - 1);
      }
    } catch (error) {
      console.error("Error liking post:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    if (loading) return;
    
    setLoading(true);
    try {
      const response = await fetch(`/api/posts/${post.id}/save`, {
        method: "POST",
      });

      if (response.ok) {
        const data = await response.json();
        setSaved(data.saved);
      }
    } catch (error) {
      console.error("Error saving post:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: `Post by ${post.user_profile.display_name || post.user_profile.username}`,
          text: post.content,
          url: window.location.href,
        });
      } catch (error) {
        console.log("Error sharing:", error);
      }
    } else {
      navigator.clipboard.writeText(window.location.href);
    }
  };

  const renderContentWithMentions = (text: string) => {
    const parts = [];
    let lastIndex = 0;

    // Regex to find both hashtags and mentions
    const combinedRegex = /(#\w+)|(@\w+)/g;
    let match;

    while ((match = combinedRegex.exec(text)) !== null) {
      if (match.index > lastIndex) {
        parts.push(text.slice(lastIndex, match.index));
      }

      if (match[1]) { // It's a hashtag
        parts.push(
          <Link
            key={match.index}
            to={`/hashtag/${match[1].substring(1)}`}
            className="text-purple-600 hover:text-purple-700 font-medium transition-colors"
          >
            {match[1]}
          </Link>
        );
      } else if (match[2]) { // It's a mention
        parts.push(
          <Link
            key={match.index}
            to={`/profile/${match[2].substring(1)}`}
            className="text-blue-600 hover:text-blue-700 font-medium transition-colors"
          >
            {match[2]}
          </Link>
        );
      }
      lastIndex = combinedRegex.lastIndex;
    }

    if (lastIndex < text.length) {
      parts.push(text.slice(lastIndex));
    }

    return parts;
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);

    if (diffInSeconds < 60) return "just now";
    if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)}m`;
    if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)}h`;
    if (diffInSeconds < 604800) return `${Math.floor(diffInSeconds / 86400)}d`;
    
    return date.toLocaleDateString();
  };

  return (
    <div className="bg-white/60 backdrop-blur-sm rounded-2xl border border-white/20 shadow-lg hover:shadow-xl transition-all duration-200">
      <div className="p-6">
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center gap-3">
            <Link to={`/profile/${post.user_profile.username}`}>
              <img
                src={post.user_profile.avatar_url || `https://ui-avatars.com/api/?name=${post.user_profile.username}&background=random`}
                alt={post.user_profile.username}
                className="w-12 h-12 rounded-full object-cover border-2 border-white shadow-md hover:scale-105 transition-transform"
              />
            </Link>
            <div>
              <Link 
                to={`/profile/${post.user_profile.username}`}
                className="font-semibold text-gray-800 hover:text-purple-600 transition-colors"
              >
                {post.user_profile.display_name || post.user_profile.username}
              </Link>
              {post.user_profile.is_verified && 
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4 text-blue-500" title="Verified Account">
                  <path fillRule="evenodd" d="M8.22 1.754a.75.75 0 0 1 1.5 0l.857 2.313a.75.75 0 0 0 .534.384l2.495.25a.75.75 0 0 1 .416 1.272l-1.87 1.53a.75.75 0 0 0-.217.67l.534 2.495a.75.75 0 0 1-1.137.82l-2.125-1.285a.75.75 0 0 0-.702 0L6.3 14.81a.75.75 0 0 1-1.137-.82l.534-2.495a.75.75 0 0 0-.217-.67L3.25 5.973a.75.75 0 0 1 .416-1.272l2.495-.25a.75.75 0 0 0 .534-.384L8.22 1.754Z" clipRule="evenodd" />
                </svg>}
              <div className="flex items-center gap-2 text-sm text-gray-500">
                <span>@{post.user_profile.username}</span>
                <span>•</span>
                <span>{formatDate(post.created_at)}</span>
              </div>
            </div>
          </div>
          
          <div className="relative">
            <button 
              onClick={() => setMenuOpen(!menuOpen)}
              className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-full transition-colors"
            >
              <MoreHorizontal className="w-4 h-4" />
            </button>
            {menuOpen && (
              <div className="absolute right-0 mt-2 w-48 bg-white rounded-md shadow-lg z-10">
                <button 
                  onClick={() => {setShowReportModal(true); setMenuOpen(false);}}
                  className="flex items-center w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                >
                  <Flag className="w-4 h-4 mr-2" />
                  Report Post
                </button>
                <button 
                  onClick={() => {setShowAnalyticsModal(true); setMenuOpen(false);}}
                  className="flex items-center w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                >
                  <BarChart2 className="w-4 h-4 mr-2" />
                  View Analytics
                </button>
                {post.user_profile.user_id === user?.id && (
                  <button 
                    onClick={() => {handlePin(); setMenuOpen(false);}}
                    className="flex items-center w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                  >
                    <Pin className="w-4 h-4 mr-2" />
                    {post.is_pinned ? "Unpin Post" : "Pin Post"}
                  </button>
                )}
              </div>
            )}
          </div>
        </div>

        <div className="mb-4">
          <div className="text-gray-800 whitespace-pre-wrap leading-relaxed">
            {renderContentWithMentions(post.content)}
          </div>
          {post.image_url && (
            <div className="mt-4">
              <img
                src={post.image_url}
                alt="Post image"
                className="w-full max-h-96 object-cover rounded-xl border border-white/30 shadow-md"
              />
            </div>
          )}
          {post.video_url && (
            <div className="mt-4">
              <video
                src={post.video_url}
                controls
                className="w-full max-h-96 object-cover rounded-xl border border-white/30 shadow-md"
              />
            </div>
          )}

          {post.link_preview_url && (
            <a href={post.link_preview_url} target="_blank" rel="noopener noreferrer" className="mt-4 block border border-gray-200 rounded-lg overflow-hidden hover:shadow-md transition-shadow">
              <div className="flex">
                {post.link_preview_image && (
                  <img src={post.link_preview_image} alt="Link preview" className="w-24 h-24 object-cover flex-shrink-0" />
                )}
                <div className="p-3 flex-1">
                  <h4 className="font-semibold text-gray-800 text-sm mb-1">{post.link_preview_title || post.link_preview_url}</h4>
                  {post.link_preview_description && <p className="text-gray-600 text-xs line-clamp-2">{post.link_preview_description}</p>}
                  <p className="text-blue-500 text-xs mt-1">{post.link_preview_url}</p>
                </div>
              </div>
            </a>
          )}
        </div>

        <div className="flex items-center gap-6 pt-3 border-t border-white/30">
          <button
            onClick={handleLike}
            disabled={loading}
            className={`flex items-center gap-2 px-3 py-2 rounded-xl transition-all ${
              liked
                ? "text-red-500 bg-red-50 hover:bg-red-100"
                : "text-gray-600 hover:text-red-500 hover:bg-red-50"
            }`}
          >
            <Heart className={`w-5 h-5 ${liked ? "fill-current" : ""}`} />
            <span className="font-medium">{likesCount}</span>
          </button>

          <button
            onClick={() => setShowComments(!showComments)}
            className="flex items-center gap-2 px-3 py-2 rounded-xl text-gray-600 hover:text-blue-500 hover:bg-blue-50 transition-all"
          >
            <MessageCircle className="w-5 h-5" />
            <span className="font-medium">{post.comments_count}</span>
          </button>

          <button
            onClick={handleSave}
            disabled={loading}
            className={`flex items-center gap-2 px-3 py-2 rounded-xl transition-all ${
              saved
                ? "text-yellow-500 bg-yellow-50 hover:bg-yellow-100"
                : "text-gray-600 hover:text-yellow-500 hover:bg-yellow-50"
            }`}
          >
            <Bookmark className={`w-5 h-5 ${saved ? "fill-current" : ""}`} />
          </button>

          <button
            onClick={handleShare}
            className="flex items-center gap-2 px-3 py-2 rounded-xl text-gray-600 hover:text-green-500 hover:bg-green-50 transition-all"
          >
            <Share2 className="w-5 h-5" />
          </button>
        </div>
      </div>

      {showComments && (
        <CommentsSection postId={post.id} onCommentAdded={onUpdate} />
      )}

      {showReportModal && (
        <ReportModal 
          postId={post.id} 
          onClose={() => setShowReportModal(false)} 
        />
      )}

      {showAnalyticsModal && (
        <PostAnalyticsModal
          postId={post.id}
          onClose={() => setShowAnalyticsModal(false)}
        />
      )}
    </div>
  );
}
