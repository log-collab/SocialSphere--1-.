import { useState, useEffect, useRef } from "react";
import { Mic, MicOff, Video, VideoOff, Phone, PhoneOff, Camera } from "lucide-react";

interface VideoCallModalProps {
  onClose: () => void;
  recipient: {
    id: string;
    username: string;
    display_name?: string;
    avatar_url?: string;
  };
  isIncoming?: boolean;
  callType: 'video' | 'audio';
}

export default function VideoCallModal({ onClose, recipient, isIncoming = false, callType }: VideoCallModalProps) {
  const [isConnected, setIsConnected] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [isVideoEnabled, setIsVideoEnabled] = useState(callType === 'video');
  const [callDuration, setCallDuration] = useState(0);
  const [callStatus, setCallStatus] = useState(isIncoming ? 'incoming' : 'calling');
  const localVideoRef = useRef<HTMLVideoElement>(null);
  const remoteVideoRef = useRef<HTMLVideoElement>(null);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (isConnected) {
      intervalRef.current = setInterval(() => {
        setCallDuration(prev => prev + 1);
      }, 1000);
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [isConnected]);

  useEffect(() => {
    const initMedia = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: callType === 'video',
          audio: true
        });

        if (localVideoRef.current) {
          localVideoRef.current.srcObject = stream;
        }

        const fakeRemoteStream = new MediaStream();
        if (remoteVideoRef.current) {
          remoteVideoRef.current.srcObject = fakeRemoteStream;
        }
      } catch (error) {
        console.error("Error accessing media devices:", error);
      }
    };

    const stopMedia = () => {
      if (localVideoRef.current?.srcObject) {
        const stream = localVideoRef.current.srcObject as MediaStream;
        stream.getTracks().forEach(track => track.stop());
      }
    };

    initMedia();
    
    if (!isIncoming) {
      const timer = setTimeout(() => {
        setCallStatus('connected');
        setIsConnected(true);
      }, 3000);
      
      return () => {
        clearTimeout(timer);
        stopMedia();
      };
    }

    return () => {
      stopMedia();
    };
  }, [isIncoming, callType]);

  

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const handleAnswer = () => {
    setCallStatus('connected');
    setIsConnected(true);
  };

  const handleDecline = () => {
    onClose();
  };

  const handleEndCall = async () => {
    try {
      await fetch('/api/calls/end', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          recipient_id: recipient.id,
          duration: callDuration,
          call_type: callType
        })
      });
    } catch (error) {
      console.error("Error ending call:", error);
    }
    onClose();
  };

  const toggleMute = () => {
    setIsMuted(!isMuted);
    if (localVideoRef.current?.srcObject) {
      const stream = localVideoRef.current.srcObject as MediaStream;
      const audioTrack = stream.getAudioTracks()[0];
      if (audioTrack) {
        audioTrack.enabled = isMuted;
      }
    }
  };

  const toggleVideo = () => {
    setIsVideoEnabled(!isVideoEnabled);
    if (localVideoRef.current?.srcObject) {
      const stream = localVideoRef.current.srcObject as MediaStream;
      const videoTrack = stream.getVideoTracks()[0];
      if (videoTrack) {
        videoTrack.enabled = isVideoEnabled;
      }
    }
  };

  const switchCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' },
        audio: true
      });

      if (localVideoRef.current) {
        localVideoRef.current.srcObject = stream;
      }
    } catch (error) {
      console.error("Error switching camera:", error);
    }
  };

  return (
    <div className="fixed inset-0 bg-black z-50 flex flex-col">
      {callType === 'video' && isVideoEnabled ? (
        <div className="flex-1 relative">
          <video
            ref={remoteVideoRef}
            autoPlay
            playsInline
            className="w-full h-full object-cover"
          />
          
          <video
            ref={localVideoRef}
            autoPlay
            playsInline
            muted
            className="absolute top-4 right-4 w-32 h-24 object-cover rounded-lg border-2 border-white shadow-lg"
          />

          <div className="absolute top-4 left-4 bg-black/50 backdrop-blur-sm rounded-lg px-4 py-2">
            <div className="flex items-center gap-3">
              <img
                src={recipient.avatar_url || `https://ui-avatars.com/api/?name=${recipient.username}&background=random`}
                alt={recipient.username}
                className="w-8 h-8 rounded-full object-cover"
              />
              <div className="text-white">
                <p className="font-medium">{recipient.display_name || recipient.username}</p>
                <p className="text-sm text-white/80">
                  {callStatus === 'calling' && 'Calling...'}
                  {callStatus === 'incoming' && 'Incoming call'}
                  {callStatus === 'connected' && formatDuration(callDuration)}
                </p>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="flex-1 bg-gradient-to-br from-purple-900 to-blue-900 flex flex-col items-center justify-center">
          <div className="text-center mb-8">
            <img
              src={recipient.avatar_url || `https://ui-avatars.com/api/?name=${recipient.username}&background=random`}
              alt={recipient.username}
              className="w-32 h-32 rounded-full object-cover mx-auto mb-4 border-4 border-white/20 shadow-2xl"
            />
            <h2 className="text-2xl font-bold text-white mb-2">
              {recipient.display_name || recipient.username}
            </h2>
            <p className="text-white/80 text-lg">
              {callStatus === 'calling' && 'Calling...'}
              {callStatus === 'incoming' && 'Incoming call'}
              {callStatus === 'connected' && formatDuration(callDuration)}
            </p>
          </div>

          {callType === 'video' && (
            <video
              ref={localVideoRef}
              autoPlay
              playsInline
              muted
              className="w-48 h-36 object-cover rounded-lg border-2 border-white/20 shadow-lg"
            />
          )}
        </div>
      )}

      <div className="bg-black/80 backdrop-blur-sm p-6">
        <div className="flex items-center justify-center gap-6">
          {callStatus === 'incoming' ? (
            <>
              <button
                onClick={handleDecline}
                className="w-16 h-16 bg-red-500 hover:bg-red-600 rounded-full flex items-center justify-center text-white transition-colors shadow-lg"
              >
                <PhoneOff className="w-6 h-6" />
              </button>
              <button
                onClick={handleAnswer}
                className="w-16 h-16 bg-green-500 hover:bg-green-600 rounded-full flex items-center justify-center text-white transition-colors shadow-lg"
              >
                <Phone className="w-6 h-6" />
              </button>
            </>
          ) : (
            <>
              <button
                onClick={toggleMute}
                className={`w-12 h-12 rounded-full flex items-center justify-center text-white transition-colors shadow-lg ${
                  isMuted ? 'bg-red-500 hover:bg-red-600' : 'bg-gray-600 hover:bg-gray-700'
                }`}
              >
                {isMuted ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
              </button>

              {callType === 'video' && (
                <>
                  <button
                    onClick={toggleVideo}
                    className={`w-12 h-12 rounded-full flex items-center justify-center text-white transition-colors shadow-lg ${
                      !isVideoEnabled ? 'bg-red-500 hover:bg-red-600' : 'bg-gray-600 hover:bg-gray-700'
                    }`}
                  >
                    {isVideoEnabled ? <Video className="w-5 h-5" /> : <VideoOff className="w-5 h-5" />}
                  </button>

                  <button
                    onClick={switchCamera}
                    className="w-12 h-12 bg-gray-600 hover:bg-gray-700 rounded-full flex items-center justify-center text-white transition-colors shadow-lg"
                  >
                    <Camera className="w-5 h-5" />
                  </button>
                </>
              )}

              <button
                onClick={handleEndCall}
                className="w-16 h-16 bg-red-500 hover:bg-red-600 rounded-full flex items-center justify-center text-white transition-colors shadow-lg"
              >
                <PhoneOff className="w-6 h-6" />
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
