import { X } from "lucide-react";

interface MusicSelectionModalProps {
  onClose: () => void;
  onSelect: (track: string, url: string) => void;
}

const musicTracks = [
  { title: "Upbeat Pop", url: "https://example.com/music/upbeat-pop.mp3" },
  { title: "Chill Lo-fi", url: "https://example.com/music/chill-lofi.mp3" },
  { title: "Energetic Rock", url: "https://example.com/music/energetic-rock.mp3" },
  { title: "Acoustic Folk", url: "https://example.com/music/acoustic-folk.mp3" },
  { title: "Cinematic Epic", url: "https://example.com/music/cinematic-epic.mp3" },
];

export default function MusicSelectionModal({ onClose, onSelect }: MusicSelectionModalProps) {
  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white/90 backdrop-blur-lg rounded-2xl w-full max-w-md border border-white/20 shadow-2xl">
        <div className="flex items-center justify-between p-4 border-b border-white/20">
          <h2 className="text-lg font-semibold text-gray-800">Select Music</h2>
          <button
            onClick={onClose}
            className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-full transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6">
          <div className="space-y-2">
            {musicTracks.map((track) => (
              <button
                key={track.title}
                onClick={() => onSelect(track.title, track.url)}
                className="w-full text-left px-4 py-3 bg-white/60 hover:bg-white/80 rounded-lg transition-colors"
              >
                {track.title}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
