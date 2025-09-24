import { useState, useEffect } from "react";
import { X, Eye, Heart, MessageCircle } from "lucide-react";

interface PostAnalyticsModalProps {
  postId: number;
  onClose: () => void;
}

export default function PostAnalyticsModal({ postId, onClose }: PostAnalyticsModalProps) {
  const [analytics, setAnalytics] = useState<{
    views: number;
    likes: number;
    comments: number;
  } | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        const response = await fetch(`/api/posts/${postId}/analytics`);
        if (response.ok) {
          const data = await response.json();
          setAnalytics(data);
        }
      } catch (error) {
        console.error("Error fetching post analytics:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchAnalytics();
  }, [postId]);

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white/90 backdrop-blur-lg rounded-2xl w-full max-w-md border border-white/20 shadow-2xl">
        <div className="flex items-center justify-between p-4 border-b border-white/20">
          <h2 className="text-lg font-semibold text-gray-800">Post Analytics</h2>
          <button
            onClick={onClose}
            className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-full transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6">
          {loading ? (
            <div className="space-y-4 animate-pulse">
              <div className="h-6 bg-gray-200 rounded w-3/4"></div>
              <div className="h-6 bg-gray-200 rounded w-1/2"></div>
              <div className="h-6 bg-gray-200 rounded w-2/3"></div>
            </div>
          ) : analytics ? (
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <Eye className="w-6 h-6 text-purple-600" />
                <span className="text-lg font-medium text-gray-800">{analytics.views} Views</span>
              </div>
              <div className="flex items-center gap-3">
                <Heart className="w-6 h-6 text-red-500" />
                <span className="text-lg font-medium text-gray-800">{analytics.likes} Likes</span>
              </div>
              <div className="flex items-center gap-3">
                <MessageCircle className="w-6 h-6 text-blue-500" />
                <span className="text-lg font-medium text-gray-800">{analytics.comments} Comments</span>
              </div>
            </div>
          ) : (
            <div className="text-center text-gray-500">No analytics available.</div>
          )}
        </div>
      </div>
    </div>
  );
}
