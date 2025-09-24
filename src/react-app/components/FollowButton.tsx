import { useState } from "react";
import { UserPlus, UserMinus, Check } from "lucide-react";

interface FollowButtonProps {
  userId: string;
  initialFollowing: boolean;
  onFollowChange?: (following: boolean) => void;
  size?: 'sm' | 'md' | 'lg';
  variant?: 'primary' | 'secondary';
  className?: string;
}

export default function FollowButton({ 
  userId, 
  initialFollowing, 
  onFollowChange,
  size = 'md',
  variant = 'primary',
  className = ""
}: FollowButtonProps) {
  const [following, setFollowing] = useState(initialFollowing);
  const [loading, setLoading] = useState(false);
  const [hovered, setHovered] = useState(false);

  const handleFollow = async () => {
    if (loading) return;
    
    setLoading(true);
    try {
      const response = await fetch(`/api/users/${userId}/follow`, {
        method: "POST",
      });

      if (response.ok) {
        const data = await response.json();
        setFollowing(data.following);
        onFollowChange?.(data.following);
      }
    } catch (error) {
      console.error("Error toggling follow:", error);
    } finally {
      setLoading(false);
    }
  };

  const getSizeClasses = () => {
    switch (size) {
      case 'sm':
        return 'px-3 py-1 text-sm';
      case 'lg':
        return 'px-6 py-3 text-base';
      default:
        return 'px-4 py-2 text-sm';
    }
  };

  const getVariantClasses = () => {
    if (following) {
      if (hovered) {
        return 'bg-red-500 hover:bg-red-600 text-white border-red-500';
      }
      return 'bg-gray-100 hover:bg-red-50 text-gray-700 border-gray-300 hover:border-red-300 hover:text-red-600';
    }
    
    if (variant === 'secondary') {
      return 'bg-white text-purple-600 border-purple-600 hover:bg-purple-50';
    }
    
    return 'bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white border-transparent shadow-lg hover:shadow-xl';
  };

  const getButtonText = () => {
    if (loading) return 'Loading...';
    
    if (following) {
      return hovered ? 'Unfollow' : 'Following';
    }
    
    return 'Follow';
  };

  const getIcon = () => {
    if (loading) return null;
    
    if (following) {
      return hovered ? <UserMinus className="w-4 h-4" /> : <Check className="w-4 h-4" />;
    }
    
    return <UserPlus className="w-4 h-4" />;
  };

  return (
    <button
      onClick={handleFollow}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      disabled={loading}
      className={`
        flex items-center gap-2 border rounded-xl font-medium transition-all duration-200
        ${getSizeClasses()}
        ${getVariantClasses()}
        disabled:opacity-50 disabled:cursor-not-allowed
        ${className}
      `}
    >
      {getIcon()}
      <span>{getButtonText()}</span>
    </button>
  );
}
