import { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import { UserProfile, PostWithUser, StoryWithUser } from "../../shared/types";
import PostCard from "../components/PostCard";
import EditProfileModal from "../components/EditProfileModal";
import FollowButton from "../components/FollowButton";
import StoryViewer from "../components/StoryViewer";
import { Settings, CheckCircle, BarChart2, List } from "lucide-react";

export default function Profile() {
  const { username } = useParams<{ username: string }>();
  const { } = useAuth();
  const [profileData, setProfileData] = useState<{
    profile: UserProfile;
    posts: PostWithUser[];
    is_following: boolean;
    is_own_profile: boolean;
  } | null>(null);
  const [loading, setLoading] = useState(true);
  const [showEditModal, setShowEditModal] = useState(false);
  const [following, setFollowing] = useState(false);
  const [blocked, setBlocked] = useState(false);
  const [storyHighlights, setStoryHighlights] = useState<StoryWithUser[]>([]);
  const [showStoryViewer, setShowStoryViewer] = useState(false);
  const [currentStoryIndex, setCurrentStoryIndex] = useState(0);

  const fetchProfile = async () => {
    if (!username) return;
    
    try {
      const response = await fetch(`/api/users/${username}`);
      if (response.ok) {
        const data = await response.json();
        setProfileData(data);
        setFollowing(data.is_following);
        setBlocked(data.is_blocked);

        const highlightsResponse = await fetch(`/api/users/${data.profile.user_id}/story-highlights`);
        if (highlightsResponse.ok) {
          const highlightsData = await highlightsResponse.json();
          setStoryHighlights(highlightsData);
        }
      }
    } catch (error) {
      console.error("Error fetching profile:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleBlock = async () => {
    if (!profileData) return;

    try {
      const response = await fetch(`/api/users/${profileData.profile.user_id}/block`, {
        method: "POST",
      });
      if (response.ok) {
        const data = await response.json();
        setBlocked(data.blocked);
      }
    } catch (error) {
      console.error("Error blocking user:", error);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, [username]);

  

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto">
        <div className="bg-white/60 backdrop-blur-sm rounded-2xl p-8 animate-pulse">
          <div className="flex items-center gap-6 mb-6">
            <div className="w-24 h-24 bg-gray-200 rounded-full"></div>
            <div className="space-y-2">
              <div className="h-6 bg-gray-200 rounded w-40"></div>
              <div className="h-4 bg-gray-200 rounded w-32"></div>
              <div className="h-4 bg-gray-200 rounded w-48"></div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!profileData) {
    return (
      <div className="max-w-4xl mx-auto text-center py-12">
        <div className="bg-white/60 backdrop-blur-sm rounded-2xl p-8">
          <h1 className="text-2xl font-bold text-gray-800 mb-2">User not found</h1>
          <p className="text-gray-600">The profile you're looking for doesn't exist.</p>
        </div>
      </div>
    );
  }

  const { profile, posts, is_own_profile } = profileData;

  const pinnedPosts = posts.filter(post => post.is_pinned);
  const regularPosts = posts.filter(post => !post.is_pinned);

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div className="bg-white/60 backdrop-blur-sm rounded-2xl p-8 border border-white/20 shadow-lg">
        <div className="flex items-start gap-6 mb-6">
          <img
            src={profile.avatar_url || `https://ui-avatars.com/api/?name=${profile.username}&background=random`}
            alt={profile.username}
            className="w-24 h-24 rounded-full object-cover border-4 border-white shadow-lg"
          />
          
          <div className="flex-1">
            <div className="flex items-center gap-4 mb-2">
              <h1 className="text-2xl font-bold text-gray-800">
                {profile.display_name || profile.username}
              </h1>
              {profile.is_verified && (
                <CheckCircle className="w-5 h-5 text-blue-500 fill-blue-500" title="Verified Account" />
              )}
              
              {is_own_profile ? (
                <>
                  <>
                  <button
                    onClick={() => setShowEditModal(true)}
                    className="flex items-center gap-2 px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded-xl transition-colors"
                  >
                    <Settings className="w-4 h-4" />
                    Edit Profile
                  </button>
                  <Link
                    to="/analytics"
                    className="flex items-center gap-2 px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded-xl transition-colors"
                  >
                    <BarChart2 className="w-4 h-4" />
                    View Analytics
                  </Link>
                  <Link
                    to="/activity"
                    className="flex items-center gap-2 px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded-xl transition-colors"
                  >
                    <List className="w-4 h-4" />
                    View Activity Log
                  </Link>
                </>
                </>
              ) : (
                <FollowButton
                  userId={profile.user_id}
                  initialFollowing={following}
                  onFollowChange={(isFollowing) => {
                    setFollowing(isFollowing);
                    setProfileData(prev => prev ? {
                      ...prev,
                      profile: {
                        ...prev.profile,
                        followers_count: isFollowing 
                          ? prev.profile.followers_count + 1 
                          : prev.profile.followers_count - 1
                      }
                    } : null);
                  }}
                  size="md"
                  variant="primary"
                />
              )}
              {!is_own_profile && (
                <button
                  onClick={handleBlock}
                  className="px-4 py-2 bg-red-100 text-red-600 hover:bg-red-200 rounded-xl transition-colors"
                >
                  Block
                </button>
              )}
            </div>
            
            <p className="text-gray-600 mb-1">@{profile.username}</p>
            
            {profile.bio && (
              <p className="text-gray-700 mb-4 leading-relaxed">{profile.bio}</p>
            )}
            
            <div className="flex items-center gap-6 text-sm">
              <span className="text-gray-600">
                <span className="font-semibold text-gray-800">{profile.posts_count}</span> posts
              </span>
              <span className="text-gray-600">
                <span className="font-semibold text-gray-800">{profile.followers_count}</span> followers
              </span>
              <span className="text-gray-600">
                <span className="font-semibold text-gray-800">{profile.following_count}</span> following
              </span>
            </div>
          </div>
        </div>
      </div>

      {storyHighlights.length > 0 && (
        <div className="bg-white/60 backdrop-blur-sm rounded-2xl p-8 border border-white/20 shadow-lg">
          <h2 className="text-xl font-semibold text-gray-800 mb-4">Highlights</h2>
          <div className="flex gap-4 overflow-x-auto pb-2">
            {storyHighlights.map((story, index) => (
              <button
                key={story.id}
                onClick={() => {
                  setCurrentStoryIndex(index);
                  setShowStoryViewer(true);
                }}
                className="flex-shrink-0 w-24 h-24 rounded-full overflow-hidden border-2 border-purple-500 shadow-md hover:scale-105 transition-transform"
              >
                <img
                  src={story.image_url || story.video_url || `https://ui-avatars.com/api/?name=${story.user_profile.username}&background=random`}
                  alt="Story Highlight"
                  className="w-full h-full object-cover"
                />
              </button>
            ))}
          </div>
        </div>
      )}

      {pinnedPosts.length > 0 && (
        <div className="space-y-6">
          <h2 className="text-xl font-semibold text-gray-800">Pinned Posts</h2>
          <div className="space-y-6">
            {pinnedPosts.map((post) => (
              <PostCard key={post.id} post={post} onUpdate={fetchProfile} />
            ))}
          </div>
        </div>
      )}

      <div className="space-y-6">
        <h2 className="text-xl font-semibold text-gray-800">All Posts</h2>
        
        {regularPosts.length === 0 ? (
          <div className="text-center py-12">
            <div className="bg-white/60 backdrop-blur-sm rounded-2xl p-8">
              <p className="text-gray-500 text-lg">
                {is_own_profile ? "You haven't posted anything yet" : "No posts yet"}
              </p>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            {regularPosts.map((post) => (
              <PostCard key={post.id} post={post} onUpdate={fetchProfile} />
            ))}
          </div>
        )}
      </div>

      {showEditModal && (
        <EditProfileModal
          profile={profile}
          onClose={() => setShowEditModal(false)}
          onUpdate={(updatedProfile) => {
            setProfileData(prev => prev ? { ...prev, profile: updatedProfile } : null);
            setShowEditModal(false);
          }}
        />
      )}

      {showStoryViewer && storyHighlights.length > 0 && (
        <StoryViewer
          stories={storyHighlights}
          currentIndex={currentStoryIndex}
          onNext={() => setCurrentStoryIndex(prev => (prev + 1) % storyHighlights.length)}
          onPrev={() => setCurrentStoryIndex(prev => (prev - 1 + storyHighlights.length) % storyHighlights.length)}
          onClose={() => setShowStoryViewer(false)}
          onStoryUpdate={fetchProfile}
        />
      )}
    </div>
  );
}
