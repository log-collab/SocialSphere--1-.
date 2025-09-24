import React, { useState, useEffect } from 'react';
import { useStories } from '../contexts/StoryContext';
import StoryViewer from './StoryViewer';
import CreateStoryModal from './CreateStoryModal';
import { Plus } from 'lucide-react';

const StoriesContainer: React.FC = () => {
  const { stories, loading, fetchStories } = useStories();
  const [showViewer, setShowViewer] = useState(false);
  const [currentStoryIndex, setCurrentStoryIndex] = useState(0);
  const [showCreateModal, setShowCreateModal] = useState(false);

  useEffect(() => {
    fetchStories();
  }, [fetchStories]);

  const handleStoryClick = (index: number) => {
    setCurrentStoryIndex(index);
    setShowViewer(true);
  };

  const handleViewerClose = () => {
    setShowViewer(false);
    setCurrentStoryIndex(0);
  };

  const handleNextStory = () => {
    setCurrentStoryIndex(prev => (prev + 1) % stories.length);
  };

  const handlePrevStory = () => {
    setCurrentStoryIndex(prev => (prev - 1 + stories.length) % stories.length);
  };

  return (
    <div className="flex items-center space-x-4 overflow-x-auto p-4 bg-white rounded-lg shadow-md">
      <button
        onClick={() => setShowCreateModal(true)}
        className="flex-shrink-0 w-16 h-16 rounded-full bg-blue-500 text-white flex items-center justify-center text-2xl"
      >
        <Plus />
      </button>
      {loading ? (
        <div>Loading stories...</div>
      ) : (
        stories.map((story: any, index: number) => (
          <div key={story.id} className="flex-shrink-0">
            <img
              src={story.image_url || story.video_url || `https://ui-avatars.com/api/?name=${story.username}&background=random`}
              alt={story.username}
              className="w-16 h-16 rounded-full object-cover border-2 border-blue-400 cursor-pointer"
              onClick={() => handleStoryClick(index)}
            />
            <p className="text-center text-sm mt-1">{story.username}</p>
          </div>
        ))
      )}

      {showViewer && stories.length > 0 && (
        <StoryViewer
          stories={stories}
          currentIndex={currentStoryIndex}
          onClose={handleViewerClose}
          onNext={handleNextStory}
          onPrev={handlePrevStory}
        />
      )}

      {showCreateModal && (
        <CreateStoryModal
          onClose={() => setShowCreateModal(false)}
          onStoryCreated={fetchStories}
        />
      )}
    </div>
  );
};

export default StoriesContainer;