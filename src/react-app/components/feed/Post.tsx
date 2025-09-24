import React from 'react';
import { Heart } from 'lucide-react';
import { usePosts } from '../../contexts/PostContext';
import Avatar from '../reusables/Avatar';
import Card from '../reusables/Card';

const Post: React.FC<{ post: any }> = ({ post }) => {
  const { likePost } = usePosts();

  return (
    <Card>
      <div className="flex items-center mb-4">
        <Avatar src={post.avatar_url || `https://ui-avatars.com/api/?name=${post.username}&background=random`} alt={post.username} />
        <div className="ml-4">
          <p className="font-semibold">{post.username}</p>
          <p className="text-sm text-gray-500">{new Date(post.created_at).toLocaleString()}</p>
        </div>
      </div>
      <p className="mb-4">{post.content}</p>
      {post.image_url && <img src={post.image_url} alt="Post content" className="rounded-lg mb-4" />} 
      <div className="flex items-center">
        <button onClick={() => likePost(post.id)} className={`flex items-center gap-2 ${post.liked ? 'text-red-500' : 'text-gray-500'}`}>
          <Heart fill={post.liked ? 'currentColor' : 'none'} size={20} />
          <span>{post.likes_count}</span>
        </button>
      </div>
    </Card>
  );
};

export default Post;