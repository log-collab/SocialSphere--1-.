import { useState, useRef } from "react";
import { Upload, X, Image, Video, Camera } from "lucide-react";

interface MediaUploaderProps {
  onMediaSelect: (file: File, type: 'image' | 'video') => void;
  onUrlProvide: (url: string, type: 'image' | 'video') => void;
  acceptedTypes?: string;
  maxSize?: number;
  className?: string;
}

export default function MediaUploader({ 
  onMediaSelect, 
  onUrlProvide, 
  acceptedTypes = "image/*,video/*",
  maxSize = 50 * 1024 * 1024,
  className = ""
}: MediaUploaderProps) {
  const [dragActive, setDragActive] = useState(false);
  const [showUrlInput, setShowUrlInput] = useState(false);
  const [urlInput, setUrlInput] = useState("");
  const [urlType, setUrlType] = useState<'image' | 'video'>('image');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    const files = Array.from(e.dataTransfer.files);
    if (files.length > 0) {
      handleFileSelect(files[0]);
    }
  };

  const handleFileSelect = (file: File) => {
    if (file.size > maxSize) {
      alert(`File size must be less than ${maxSize / (1024 * 1024)}MB`);
      return;
    }

    const type = file.type.startsWith('video/') ? 'video' : 'image';
    onMediaSelect(file, type);
  };

  const handleUrlSubmit = () => {
    if (urlInput.trim()) {
      onUrlProvide(urlInput.trim(), urlType);
      setUrlInput("");
      setShowUrlInput(false);
    }
  };

  const simulateGalleryPicker = () => {
    if (fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  return (
    <div className={`space-y-4 ${className}`}>
      <div
        className={`relative border-2 border-dashed rounded-2xl p-8 text-center transition-all ${
          dragActive 
            ? "border-purple-500 bg-purple-50" 
            : "border-gray-300 hover:border-purple-400 hover:bg-purple-50/50"
        }`}
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept={acceptedTypes}
          onChange={(e) => e.target.files?.[0] && handleFileSelect(e.target.files[0])}
          className="hidden"
        />
        
        <div className="space-y-4">
          <div className="flex justify-center">
            <Upload className="w-12 h-12 text-gray-400" />
          </div>
          
          <div>
            <p className="text-lg font-medium text-gray-700 mb-2">
              Upload your media
            </p>
            <p className="text-sm text-gray-500 mb-4">
              Drag and drop or click to select files
            </p>
          </div>

          <div className="flex flex-wrap justify-center gap-3">
            <button
              onClick={simulateGalleryPicker}
              className="flex items-center gap-2 px-4 py-2 bg-purple-100 text-purple-700 rounded-xl hover:bg-purple-200 transition-colors"
            >
              <Image className="w-4 h-4" />
              Gallery
            </button>
            
            <button
              onClick={() => {
                fileInputRef.current?.setAttribute('capture', 'environment');
                simulateGalleryPicker();
              }}
              className="flex items-center gap-2 px-4 py-2 bg-blue-100 text-blue-700 rounded-xl hover:bg-blue-200 transition-colors"
            >
              <Camera className="w-4 h-4" />
              Camera
            </button>
            
            <button
              onClick={() => {
                fileInputRef.current?.setAttribute('accept', 'video/*');
                simulateGalleryPicker();
              }}
              className="flex items-center gap-2 px-4 py-2 bg-green-100 text-green-700 rounded-xl hover:bg-green-200 transition-colors"
            >
              <Video className="w-4 h-4" />
              Video
            </button>
            
            <button
              onClick={() => setShowUrlInput(true)}
              className="flex items-center gap-2 px-4 py-2 bg-orange-100 text-orange-700 rounded-xl hover:bg-orange-200 transition-colors"
            >
              <Upload className="w-4 h-4" />
              URL
            </button>
          </div>
        </div>
      </div>

      {showUrlInput && (
        <div className="bg-white/60 backdrop-blur-sm rounded-xl p-4 border border-white/20">
          <div className="flex items-center gap-2 mb-3">
            <select
              value={urlType}
              onChange={(e) => setUrlType(e.target.value as 'image' | 'video')}
              className="px-3 py-2 bg-white/70 border border-white/30 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
            >
              <option value="image">Image URL</option>
              <option value="video">Video URL</option>
            </select>
            <button
              onClick={() => setShowUrlInput(false)}
              className="p-2 text-gray-500 hover:text-gray-700 rounded-full hover:bg-gray-100 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="flex gap-2">
            <input
              type="url"
              value={urlInput}
              onChange={(e) => setUrlInput(e.target.value)}
              placeholder={`Enter ${urlType} URL`}
              className="flex-1 px-4 py-2 bg-white/70 border border-white/30 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
            />
            <button
              onClick={handleUrlSubmit}
              disabled={!urlInput.trim()}
              className="px-4 py-2 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-lg hover:from-purple-700 hover:to-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
            >
              Add
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
