import React, { useState } from 'react';
import Modal from './reusables/Modal';
import Button from './reusables/Button';
import Input from './reusables/Input';
import { useStories } from '../contexts/StoryContext';

interface CreateStoryModalProps {
  onClose: () => void;
  onStoryCreated: () => void;
}

const CreateStoryModal: React.FC<CreateStoryModalProps> = ({ onClose, onStoryCreated }) => {
  const { createStory } = useStories();
  const [content, setContent] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [videoUrl, setVideoUrl] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim() && !imageUrl.trim() && !videoUrl.trim()) return;

    await createStory({ content, image_url: imageUrl, video_url: videoUrl });
    onStoryCreated();
    onClose();
  };

  return (
    <Modal isOpen={true} onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <h2 className="text-2xl font-bold">Create New Story</h2>
        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="What's happening? (Optional)"
          className="w-full border border-gray-300 rounded-md p-2"
          rows={3}
        />
        <Input
          type="text"
          value={imageUrl}
          onChange={(e) => setImageUrl(e.target.value)}
          placeholder="Image URL (Optional)"
        />
        <Input
          type="text"
          value={videoUrl}
          onChange={(e) => setVideoUrl(e.target.value)}
          placeholder="Video URL (Optional)"
        />
        <Button type="submit">Create Story</Button>
      </form>
    </Modal>
  );
};

export default CreateStoryModal;