import React, { useState } from 'react';
import { usePosts } from '../contexts/PostContext';
import Button from './reusables/Button';
import Card from './reusables/Card';

const CreatePost: React.FC = () => {
  const { createPost } = usePosts();
  const [content, setContent] = useState('');
  const [imageUrl, setImageUrl] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim()) return;
    createPost({ content, image_url: imageUrl });
    setContent('');
    setImageUrl('');
  };

  return (
    <Card>
      <form onSubmit={handleSubmit} className="space-y-4">
        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="What's on your mind?"
          className="w-full border border-gray-300 rounded-md p-2"
          rows={3}
        />
        <input
          type="text"
          value={imageUrl}
          onChange={(e) => setImageUrl(e.target.value)}
          placeholder="Image URL (optional)"
          className="w-full border border-gray-300 rounded-md p-2"
        />
        <Button type="submit">Post</Button>
      </form>
    </Card>
  );
};

export default CreatePost;