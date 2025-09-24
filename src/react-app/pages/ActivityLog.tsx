import { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import { UserActivity } from "../../shared/types";

interface ActivityLogProps {
  userId?: string; // Optional, if viewing own activity
}

export default function ActivityLog({ userId: propUserId }: ActivityLogProps) {
  const { user } = useAuth();
  const { username } = useParams<{ username: string }>();
  const targetUserId = propUserId || user?.id;

  const [activities, setActivities] = useState<UserActivity[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchActivities = async () => {
      if (!targetUserId) return;

      try {
        const response = await fetch(`/api/users/${targetUserId}/activities`);
        if (response.ok) {
          const data = await response.json();
          setActivities(data);
        } else {
          setError("Failed to fetch activities.");
        }
      } catch (err) {
        console.error("Error fetching activities:", err);
        setError("An unexpected error occurred.");
      } finally {
        setLoading(false);
      }
    };

    fetchActivities();
  }, [targetUserId]);

  const formatActivity = (activity: UserActivity) => {
    const date = new Date(activity.created_at).toLocaleString();
    switch (activity.activity_type) {
      case "post_created":
        return `You created a post. (${date})`;
      case "comment_made":
        return `You commented on a post. (${date})`;
      case "post_liked":
        return `You liked a post. (${date})`;
      case "post_unliked":
        return `You unliked a post. (${date})`;
      case "user_followed":
        return `You followed a user. (${date})`;
      case "user_unfollowed":
        return `You unfollowed a user. (${date})`;
      case "profile_viewed":
        return `You viewed a profile. (${date})`;
      default:
        return `Unknown activity: ${activity.activity_type}. (${date})`;
    }
  };

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto text-center py-12">
        <div className="bg-white/60 backdrop-blur-sm rounded-2xl p-8 animate-pulse">
          <h1 className="text-2xl font-bold text-gray-800 mb-4">Loading Activity Log...</h1>
          <div className="h-32 bg-gray-200 rounded"></div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-4xl mx-auto text-center py-12">
        <div className="bg-white/60 backdrop-blur-sm rounded-2xl p-8">
          <h1 className="text-2xl font-bold text-red-600 mb-4">Error</h1>
          <p className="text-gray-700">{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <h1 className="text-3xl font-bold text-gray-800 mb-6">Your Activity Log</h1>

      {activities.length === 0 ? (
        <div className="text-center py-12">
          <div className="bg-white/60 backdrop-blur-sm rounded-2xl p-8">
            <h2 className="text-xl font-semibold text-gray-700 mb-2">No recent activity.</h2>
            <p className="text-gray-500">Start interacting with the app to see your activity here!</p>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          {activities.map((activity) => (
            <div key={activity.id} className="bg-white/60 backdrop-blur-sm rounded-2xl p-4 border border-white/20 shadow-sm">
              <p className="text-gray-700 text-sm">{formatActivity(activity)}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
