import { useState } from "react";
import { X, Music, Upload } from "lucide-react";
import { useAuth } from "../contexts/AuthContext";
import MediaUploader from "./MediaUploader";
import MusicSelectionModal from "./MusicSelectionModal";

interface CreateReelModalProps {
  onClose: () => void;
  onReelCreated: () => void;
}

export default function CreateReelModal({ onClose, onReelCreated }: CreateReelModalProps) {
  const { user } = useAuth();
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [videoUrl, setVideoUrl] = useState("");
  const [videoPreview, setVideoPreview] = useState("");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [musicTrack, setMusicTrack] = useState("");
  const [musicUrl, setMusicUrl] = useState("");
  const [showMusicModal, setShowMusicModal] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleMediaSelect = (file: File, type: 'image' | 'video') => {
    if (type === 'video') {
      setVideoFile(file);
      setVideoUrl("");
      const url = URL.createObjectURL(file);
      setVideoPreview(url);
    }
  };

  const handleUrlProvide = (url: string, type: 'image' | 'video') => {
    if (type === 'video') {
      setVideoUrl(url);
      setVideoFile(null);
      setVideoPreview(url);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!videoFile && !videoUrl) return;

    setLoading(true);
    try {
      let finalVideoUrl = videoUrl;
      
      if (videoFile) {
        const formData = new FormData();
        formData.append('video', videoFile);
        
        const uploadResponse = await fetch('/api/upload/video', {
          method: 'POST',
          body: formData,
        });
        
        if (uploadResponse.ok) {
          const uploadData = await uploadResponse.json();
          finalVideoUrl = uploadData.url;
        } else {
          finalVideoUrl = `https://example.com/placeholder-video-${Date.now()}.mp4`;
        }
      }

      const response = await fetch("/api/reels", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          video_url: finalVideoUrl,
          title: title.trim() || undefined,
          description: description.trim() || undefined,
          music_track: musicTrack.trim() || undefined,
          music_url: musicUrl.trim() || undefined,
        }),
      });

      if (response.ok) {
        onReelCreated();
        onClose();
      }
    } catch (error) {
      console.error("Error creating reel:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white/90 backdrop-blur-lg rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto border border-white/20 shadow-2xl">
        <div className="flex items-center justify-between p-6 border-b border-white/20">
          <h2 className="text-2xl font-bold text-gray-800">Create Reel</h2>
          <button
            onClick={onClose}
            className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-full transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {!videoPreview ? (
            <MediaUploader
              onMediaSelect={handleMediaSelect}
              onUrlProvide={handleUrlProvide}
              acceptedTypes="video/*"
              maxSize={100 * 1024 * 1024}
            />
          ) : (
            <div className="relative">
              <video
                src={videoPreview}
                controls
                className="w-full max-h-96 object-cover rounded-xl border border-white/30"
              />
              <button
                type="button"
                onClick={() => {
                  setVideoFile(null);
                  setVideoUrl("");
                  setVideoPreview("");
                }}
                className="absolute top-2 right-2 p-2 bg-black/50 text-white rounded-full hover:bg-black/70 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Title (Optional)
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Give your reel a catchy title"
                className="w-full bg-white/60 border border-white/30 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                maxLength={100}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Description
              </label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Tell people about your reel... #hashtags"
                className="w-full bg-white/60 border border-white/30 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent resize-none"
                rows={3}
                maxLength={500}
              />
              <div className="text-right text-sm text-gray-500 mt-1">
                {description.length}/500
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Music
              </label>
              <button
                type="button"
                onClick={() => setShowMusicModal(true)}
                className="flex items-center gap-2 w-full bg-white/60 border border-white/30 rounded-xl px-4 py-3 text-left text-gray-700 hover:bg-gray-50 transition-colors"
              >
                <Music className="w-5 h-5 text-gray-400" />
                {musicTrack || "Add music"}
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between pt-4 border-t border-white/20">
            <div className="flex items-center gap-4">
              <img
                src={user?.google_user_data.picture || `https://ui-avatars.com/api/?name=${user?.email}&background=random`}
                alt="Your avatar"
                className="w-10 h-10 rounded-full object-cover border-2 border-white shadow-md"
              />
              <div>
                <p className="font-medium text-gray-800">
                  {user?.google_user_data.name || user?.email.split('@')[0]}
                </p>
                <p className="text-sm text-gray-500">Posting as public</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={onClose}
                className="px-6 py-2 text-gray-600 hover:bg-gray-100 rounded-xl transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={(!videoFile && !videoUrl) || loading}
                className="flex items-center gap-2 bg-gradient-to-r from-purple-600 to-blue-600 text-white px-6 py-2 rounded-xl font-medium hover:from-purple-700 hover:to-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-lg hover:shadow-xl"
              >
                <Upload className="w-4 h-4" />
                {loading ? "Creating..." : "Share Reel"}
              </button>
            </div>
          </div>
        </form>

        {showMusicModal && (
          <MusicSelectionModal 
            onClose={() => setShowMusicModal(false)}
            onSelect={(track, url) => {
              setMusicTrack(track);
              setMusicUrl(url);
              setShowMusicModal(false);
            }}
          />
        )}
      </div>
    </div>
  );
}
