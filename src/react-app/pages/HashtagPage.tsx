import { useState, useEffect } from "react";
import { useParams } from "react-router";
import { Hash } from "lucide-react";
import { PostWithUser, Hashtag } from "../../shared/types";
import PostCard from "../components/PostCard";

export default function HashtagPage() {
  const { hashtag } = useParams<{ hashtag: string }>();
  const [hashtagData, setHashtagData] = useState<Hashtag | null>(null);
  const [posts, setPosts] = useState<PostWithUser[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (hashtag) {
      fetchHashtagData();
    }
  }, [hashtag]);

  const fetchHashtagData = async () => {
    if (!hashtag) return;
    
    try {
      const response = await fetch(`/api/hashtags/${hashtag}`);
      if (response.ok) {
        const data = await response.json();
        setHashtagData(data.hashtag);
        setPosts(data.posts);
      }
    } catch (error) {
      console.error("Error fetching hashtag data:", error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-2xl mx-auto">
        <div className="bg-white/60 backdrop-blur-sm rounded-2xl p-8 animate-pulse mb-6">
          <div className="flex items-center gap-4 mb-4">
            <div className="w-16 h-16 bg-gray-200 rounded-full"></div>
            <div className="space-y-2">
              <div className="h-6 bg-gray-200 rounded w-32"></div>
              <div className="h-4 bg-gray-200 rounded w-24"></div>
            </div>
          </div>
        </div>
        
        <div className="space-y-6">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="bg-white/60 backdrop-blur-sm rounded-2xl p-6 animate-pulse">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 bg-gray-200 rounded-full"></div>
                <div className="space-y-1">
                  <div className="h-4 bg-gray-200 rounded w-24"></div>
                  <div className="h-3 bg-gray-200 rounded w-16"></div>
                </div>
              </div>
              <div className="space-y-2">
                <div className="h-4 bg-gray-200 rounded"></div>
                <div className="h-4 bg-gray-200 rounded w-3/4"></div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (!hashtagData) {
    return (
      <div className="max-w-2xl mx-auto text-center py-12">
        <div className="bg-white/60 backdrop-blur-sm rounded-2xl p-8">
          <Hash className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h1 className="text-2xl font-bold text-gray-800 mb-2">Hashtag not found</h1>
          <p className="text-gray-600">The hashtag #{hashtag} doesn't exist yet.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="bg-white/60 backdrop-blur-sm rounded-2xl p-8 border border-white/20 shadow-lg">
        <div className="flex items-center gap-6 mb-6">
          <div className="w-16 h-16 bg-gradient-to-r from-purple-600 to-blue-600 rounded-full flex items-center justify-center">
            <Hash className="w-8 h-8 text-white" />
          </div>
          
          <div>
            <h1 className="text-2xl font-bold text-gray-800 mb-1">
              #{hashtagData.name}
            </h1>
            <p className="text-gray-600">
              {hashtagData.posts_count} {hashtagData.posts_count === 1 ? 'post' : 'posts'}
            </p>
          </div>
        </div>
        
        <p className="text-gray-700 leading-relaxed">
          Discover posts tagged with #{hashtagData.name}. Join the conversation and share your thoughts!
        </p>
      </div>

      <div className="space-y-6">
        {posts.length === 0 ? (
          <div className="text-center py-12">
            <div className="bg-white/60 backdrop-blur-sm rounded-2xl p-8">
              <Hash className="w-12 h-12 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500 text-lg mb-2">No posts yet</p>
              <p className="text-gray-400">Be the first to post with #{hashtagData.name}!</p>
            </div>
          </div>
        ) : (
          posts.map((post) => (
            <PostCard key={post.id} post={post} onUpdate={fetchHashtagData} />
          ))
        )}
      </div>
    </div>
  );
}
