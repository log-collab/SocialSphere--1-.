import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { useStories } from '../contexts/StoryContext';

interface StoryViewerProps {
  stories: any[];
  currentIndex: number;
  onClose: () => void;
  onNext: () => void;
  onPrev: () => void;
}

const StoryViewer: React.FC<StoryViewerProps> = ({ stories, currentIndex, onClose, onNext, onPrev }) => {
  const { viewStory } = useStories();
  const [currentStory, setCurrentStory] = useState(stories[currentIndex]);

  useEffect(() => {
    setCurrentStory(stories[currentIndex]);
    if (stories[currentIndex]) {
      viewStory(stories[currentIndex].id);
    }
  }, [currentIndex, stories, viewStory]);

  return (
    <div className="fixed inset-0 bg-black bg-opacity-90 flex items-center justify-center z-50">
      <button onClick={onClose} className="absolute top-4 right-4 text-white text-2xl"><X size={32} /></button>
      <div className="relative w-full max-w-md h-full max-h-[80vh] flex items-center justify-center">
        {currentStory.image_url && <img src={currentStory.image_url} alt="Story" className="max-w-full max-h-full object-contain" />}
        {currentStory.video_url && <video src={currentStory.video_url} controls autoPlay className="max-w-full max-h-full object-contain" />}
        {currentStory.content && <p className="text-white text-lg p-4">{currentStory.content}</p>}

        <button onClick={onPrev} className="absolute left-4 top-1/2 -translate-y-1/2 text-white text-4xl">&lt;</button>
        <button onClick={onNext} className="absolute right-4 top-1/2 -translate-y-1/2 text-white text-4xl">&gt;</button>
      </div>
    </div>
  );
};

export default StoryViewer;