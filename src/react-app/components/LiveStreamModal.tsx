import { useState } from "react";
import { X, Video, Mic, Play } from "lucide-react";

interface LiveStreamModalProps {
  onClose: () => void;
}

export default function LiveStreamModal({ onClose }: LiveStreamModalProps) {
  const [isLive, setIsLive] = useState(false);
  const [streamTitle, setStreamTitle] = useState("");
  const [scheduledTime, setScheduledTime] = useState("");
  const [isScheduling, setIsScheduling] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleStreamAction = async () => {
    setLoading(true);
    try {
      if (isScheduling) {
        // Schedule stream
        const response = await fetch("/api/live/schedule", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ title: streamTitle || "Untitled Scheduled Stream", scheduled_at: scheduledTime }),
        });
        if (response.ok) {
          onClose();
        } else {
          // Handle error
        }
      } else {
        // Go live
        const response = await fetch("/api/live/start", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ title: streamTitle || "Untitled Live Stream" }),
        });
        if (response.ok) {
          setIsLive(true);
        } else {
          // Handle error
        }
      }
    } catch (error) {
      console.error("Error with stream action:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleEndLive = async () => {
    setLoading(true);
    try {
      const response = await fetch("/api/live/end", {
        method: "POST",
      });
      if (response.ok) {
        setIsLive(false);
        setStreamTitle("");
        onClose();
      } else {
        // Handle error
      }
    } catch (error) {
      console.error("Error ending live stream:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white/90 backdrop-blur-lg rounded-2xl w-full max-w-2xl h-3/4 border border-white/20 shadow-2xl flex flex-col">
        <div className="flex items-center justify-between p-4 border-b border-white/20">
          <h2 className="text-lg font-semibold text-gray-800">{isLive ? "Live Stream" : "Go Live"}</h2>
          <button
            onClick={onClose}
            className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-full transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 flex items-center justify-center bg-gray-800 relative">
          {isLive ? (
            <div className="text-white text-center">
              <Video className="w-16 h-16 mx-auto mb-4 animate-pulse text-red-500" />
              <p className="text-xl font-bold">LIVE</p>
              <p className="text-lg">{streamTitle || "Untitled Stream"}</p>
              <p className="text-sm text-gray-400 mt-2">Simulating live stream...</p>
            </div>
          ) : (
            <div className="text-center text-gray-400">
              <Video className="w-16 h-16 mx-auto mb-4" />
              <p className="text-lg">{isScheduling ? "Schedule your stream" : "Ready to go live?"}</p>
            </div>
          )}
        </div>

        <div className="p-4 border-t border-white/20 flex flex-col gap-4">
          {!isLive && (
            <div className="flex items-center justify-center gap-4">
              <button
                onClick={() => setIsScheduling(false)}
                className={`px-4 py-2 rounded-xl font-medium ${
                  !isScheduling ? "bg-purple-600 text-white" : "bg-gray-200 text-gray-700"
                }`}
              >
                Go Live Now
              </button>
              <button
                onClick={() => setIsScheduling(true)}
                className={`px-4 py-2 rounded-xl font-medium ${
                  isScheduling ? "bg-purple-600 text-white" : "bg-gray-200 text-gray-700"
                }`}
              >
                Schedule Live Stream
              </button>
            </div>
          )}

          {!isLive ? (
            <div className="flex-1 flex items-center gap-2">
              <input
                type="text"
                value={streamTitle}
                onChange={(e) => setStreamTitle(e.target.value)}
                placeholder="Stream title (optional)"
                className="flex-1 bg-white/60 border border-white/30 rounded-xl px-4 py-2 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              />
              {isScheduling && (
                <input
                  type="datetime-local"
                  value={scheduledTime}
                  onChange={(e) => setScheduledTime(e.target.value)}
                  className="bg-white/60 border border-white/30 rounded-xl px-4 py-2 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                />
              )}
              <button
                onClick={handleStreamAction}
                disabled={loading || (isScheduling && !scheduledTime)}
                className="flex items-center gap-2 bg-red-500 text-white px-4 py-2 rounded-xl hover:bg-red-600 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Play className="w-5 h-5" /> {loading ? (isScheduling ? "Scheduling..." : "Starting...") : (isScheduling ? "Schedule" : "Go Live")}
              </button>
            </div>
          ) : (
            <button
              onClick={handleEndLive}
              disabled={loading}
              className="flex items-center gap-2 bg-gray-500 text-white px-4 py-2 rounded-xl hover:bg-gray-600 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <X className="w-5 h-5" /> {loading ? "Ending..." : "End Stream"}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
