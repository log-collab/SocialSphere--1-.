import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Hash } from "lucide-react";

export default function TrendingHashtags() {
  const [hashtags, setHashtags] = useState<{ name: string; tag_count: number }[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchTrendingHashtags();
  }, []);

  const fetchTrendingHashtags = async () => {
    try {
      const response = await fetch("/api/trending-hashtags");
      if (response.ok) {
        const data = await response.json();
        setHashtags(data);
      }
    } catch (error) {
      console.error("Error fetching trending hashtags:", error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="bg-white/60 backdrop-blur-sm rounded-2xl p-6 animate-pulse">
        <div className="h-6 bg-gray-200 rounded w-3/4 mb-4"></div>
        <div className="space-y-2">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="h-4 bg-gray-200 rounded"></div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white/60 backdrop-blur-sm rounded-2xl p-6">
      <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
        <Hash className="w-5 h-5 mr-2 text-purple-600" />
        Trending Hashtags
      </h3>
      <div className="space-y-2">
        {hashtags.map((hashtag) => (
          <Link
            key={hashtag.name}
            to={`/hashtag/${hashtag.name}`}
            className="block text-gray-700 hover:text-purple-600 transition-colors"
          >
            #{hashtag.name}
            <span className="text-sm text-gray-500 ml-2">{hashtag.tag_count} posts</span>
          </Link>
        ))}
      </div>
    </div>
  );
}
