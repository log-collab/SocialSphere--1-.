import React from 'react';
import { usePosts } from '../../contexts/PostContext';
import Post from './Post';
import Spinner from '../reusables/Spinner';
import CreatePost from '../CreatePost';

const Feed: React.FC = () => {
  const { posts, loading } = usePosts();

  if (loading) {
    return <div className="flex justify-center mt-8"><Spinner /></div>;
  }

  return (
    <div className="max-w-2xl mx-auto">
        <CreatePost />
      {posts.map((post: any) => (
        <Post key={post.id} post={post} />
      ))}
    </div>
  );
};

export default Feed;