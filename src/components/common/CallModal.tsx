import React, { useState, useEffect, useRef } from 'react';
import { 
  Phone, 
  PhoneOff, 
  Video, 
  VideoOff, 
  Mic, 
  MicOff, 
  Volume2, 
  ShieldCheck, 
  Maximize2, 
  Minimize2,
  Sparkles
} from 'lucide-react';

interface CallModalProps {
  isOpen: boolean;
  onClose: () => void;
  callType: 'voice' | 'video';
  partnerName: string;
  partnerAvatar?: string;
  partnerRole?: string;
  isInitiator?: boolean;
}

export const CallModal: React.FC<CallModalProps> = ({
  isOpen,
  onClose,
  callType,
  partnerName,
  partnerAvatar,
  partnerRole = 'Educational Consultant',
  isInitiator = true
}) => {
  const [callStatus, setCallStatus] = useState<'connecting' | 'ringing' | 'connected' | 'ended'>('connecting');
  const [duration, setDuration] = useState(0);
  const [isMuted, setIsMuted] = useState(false);
  const [isVideoEnabled, setIsVideoEnabled] = useState(callType === 'video');
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [mediaStream, setMediaStream] = useState<MediaStream | null>(null);
  const [hasPermissionError, setHasPermissionError] = useState(false);

  const localVideoRef = useRef<HTMLVideoElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // Initialize media streams
  useEffect(() => {
    if (!isOpen) return;

    setCallStatus('connecting');
    setDuration(0);
    setHasPermissionError(false);

    let stream: MediaStream | null = null;

    const startMedia = async () => {
      try {
        if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
          const constraints: MediaStreamConstraints = {
            audio: true,
            video: callType === 'video' ? { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 480 } } : false
          };
          stream = await navigator.mediaDevices.getUserMedia(constraints);
          setMediaStream(stream);
          if (localVideoRef.current && callType === 'video') {
            localVideoRef.current.srcObject = stream;
          }
        }
      } catch (err) {
        console.warn('Camera/mic access unavailable, using simulated encrypted line:', err);
        setHasPermissionError(true);
      }

      // Simulate ringing and then connecting
      const ringTimer = setTimeout(() => {
        setCallStatus('ringing');
      }, 900);

      const connectTimer = setTimeout(() => {
        setCallStatus('connected');
      }, 2200);

      return () => {
        clearTimeout(ringTimer);
        clearTimeout(connectTimer);
      };
    };

    startMedia();

    return () => {
      if (stream) {
        stream.getTracks().forEach((track) => track.stop());
      }
    };
  }, [isOpen, callType]);

  // Duration timer when connected
  useEffect(() => {
    if (callStatus === 'connected') {
      timerRef.current = setInterval(() => {
        setDuration((prev) => prev + 1);
      }, 1000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [callStatus]);

  const toggleMute = () => {
    if (mediaStream) {
      mediaStream.getAudioTracks().forEach((track) => {
        track.enabled = isMuted;
      });
    }
    setIsMuted(!isMuted);
  };

  const toggleVideo = () => {
    if (mediaStream) {
      mediaStream.getVideoTracks().forEach((track) => {
        track.enabled = !isVideoEnabled;
      });
    }
    setIsVideoEnabled(!isVideoEnabled);
  };

  const handleEndCall = () => {
    setCallStatus('ended');
    if (mediaStream) {
      mediaStream.getTracks().forEach((track) => track.stop());
    }
    setTimeout(() => {
      onClose();
    }, 600);
  };

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-4">
      <div 
        ref={containerRef}
        className={`bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden shadow-2xl flex flex-col transition-all duration-300 ${
          isFullscreen 
            ? 'fixed inset-0 rounded-none z-50' 
            : 'w-full max-w-xl h-[560px]'
        }`}
      >
        {/* Call Header */}
        <div className="p-4 bg-slate-900/80 border-b border-slate-800 flex items-center justify-between z-10">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
            <div className="flex items-center gap-1.5 text-xs text-slate-300 font-semibold">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
              <span>Gifted Encrypted {callType === 'video' ? 'Video' : 'Voice'} Line</span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs font-mono font-bold text-slate-200 bg-slate-800/80 px-2.5 py-1 rounded-full">
              {callStatus === 'connected' ? formatDuration(duration) : callStatus.toUpperCase()}
            </span>
            <button
              onClick={() => setIsFullscreen(!isFullscreen)}
              className="p-1.5 text-slate-400 hover:text-white rounded-lg transition-colors"
              aria-label="Toggle Fullscreen"
            >
              {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Video / Call Center Area */}
        <div className="flex-1 relative bg-slate-950 flex flex-col items-center justify-center p-6 overflow-hidden">
          {callType === 'video' ? (
            <div className="relative w-full h-full rounded-2xl overflow-hidden bg-slate-900 flex items-center justify-center">
              {/* Main Remote Feed (Simulated Consultant Feed) */}
              <div className="w-full h-full flex flex-col items-center justify-center text-center p-4 relative">
                {partnerAvatar ? (
                  <img 
                    src={partnerAvatar} 
                    alt={partnerName} 
                    className="w-28 h-28 sm:w-32 sm:h-32 rounded-full object-cover border-4 border-blue-500/40 shadow-xl mb-4"
                  />
                ) : (
                  <div className="w-28 h-28 sm:w-32 sm:h-32 rounded-full bg-gradient-to-tr from-blue-700 to-indigo-600 text-white font-black text-3xl flex items-center justify-center shadow-xl mb-4">
                    {partnerName.charAt(0)}
                  </div>
                )}
                
                <h3 className="text-lg font-bold text-white font-heading">{partnerName}</h3>
                <p className="text-xs text-blue-300 mt-0.5">{partnerRole}</p>

                {callStatus === 'connected' && (
                  <div className="mt-3 flex items-center gap-1.5 bg-emerald-950/80 border border-emerald-700/50 text-emerald-300 px-3 py-1 rounded-full text-xs font-semibold">
                    <Volume2 className="w-3.5 h-3.5 animate-pulse" />
                    <span>Audio &amp; Video Connected</span>
                  </div>
                )}
              </div>

              {/* Picture-in-Picture Local Camera Stream */}
              {isVideoEnabled && (
                <div className="absolute bottom-4 right-4 w-32 h-44 sm:w-36 sm:h-48 rounded-2xl overflow-hidden border-2 border-slate-700 bg-slate-800 shadow-2xl z-20">
                  <video 
                    ref={localVideoRef} 
                    autoPlay 
                    playsInline 
                    muted 
                    className="w-full h-full object-cover mirror"
                  />
                  <span className="absolute bottom-1.5 left-2 text-[10px] font-bold text-white bg-black/60 px-1.5 py-0.5 rounded">
                    You
                  </span>
                </div>
              )}
            </div>
          ) : (
            /* Voice Call Screen */
            <div className="flex flex-col items-center justify-center text-center space-y-5">
              <div className="relative">
                {partnerAvatar ? (
                  <img 
                    src={partnerAvatar} 
                    alt={partnerName} 
                    className="w-28 h-28 sm:w-32 sm:h-32 rounded-full object-cover border-4 border-blue-500/50 shadow-2xl"
                  />
                ) : (
                  <div className="w-28 h-28 sm:w-32 sm:h-32 rounded-full bg-gradient-to-tr from-blue-700 to-indigo-600 text-white font-black text-3xl flex items-center justify-center shadow-2xl">
                    {partnerName.charAt(0)}
                  </div>
                )}

                {/* Animated Pulsing Sound Rings */}
                {callStatus === 'connected' && (
                  <div className="absolute -inset-3 rounded-full border-2 border-blue-500/40 animate-ping pointer-events-none" />
                )}
              </div>

              <div className="space-y-1">
                <h3 className="text-xl font-bold text-white font-heading">{partnerName}</h3>
                <p className="text-xs text-blue-300">{partnerRole}</p>
                <p className="text-xs text-slate-400">
                  {callStatus === 'connecting' && 'Connecting to direct consultation line...'}
                  {callStatus === 'ringing' && 'Ringing...'}
                  {callStatus === 'connected' && 'Call in progress • High Definition Voice'}
                  {callStatus === 'ended' && 'Call Ended'}
                </p>
              </div>

              {/* Audio Waveform Animation */}
              {callStatus === 'connected' && (
                <div className="flex items-center gap-1.5 h-8">
                  {[40, 75, 50, 90, 60, 100, 70, 45, 80, 55, 95, 65].map((h, i) => (
                    <span 
                      key={i} 
                      className="w-1 bg-emerald-400 rounded-full transition-all duration-150 animate-pulse"
                      style={{ 
                        height: `${h}%`,
                        animationDelay: `${i * 90}ms`
                      }}
                    />
                  ))}
                </div>
              )}
            </div>
          )}

          {hasPermissionError && (
            <div className="absolute top-4 left-4 right-4 bg-amber-950/80 border border-amber-800 text-amber-200 text-xs p-2.5 rounded-xl text-center">
              Microphone/Camera permission prompt skipped. Using simulated direct consultation link.
            </div>
          )}
        </div>

        {/* Call Controls Bar */}
        <div className="p-4 sm:p-5 bg-slate-900 border-t border-slate-800 flex items-center justify-center gap-4 sm:gap-6 z-10">
          {/* Mute Button */}
          <button
            onClick={toggleMute}
            className={`p-3.5 sm:p-4 rounded-full transition-all flex items-center justify-center ${
              isMuted 
                ? 'bg-rose-600 text-white' 
                : 'bg-slate-800 text-slate-200 hover:bg-slate-700'
            }`}
            title={isMuted ? 'Unmute' : 'Mute'}
          >
            {isMuted ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
          </button>

          {/* Toggle Video (if video call) */}
          {callType === 'video' && (
            <button
              onClick={toggleVideo}
              className={`p-3.5 sm:p-4 rounded-full transition-all flex items-center justify-center ${
                !isVideoEnabled 
                  ? 'bg-rose-600 text-white' 
                  : 'bg-slate-800 text-slate-200 hover:bg-slate-700'
              }`}
              title={isVideoEnabled ? 'Turn Off Camera' : 'Turn On Camera'}
            >
              {isVideoEnabled ? <Video className="w-5 h-5" /> : <VideoOff className="w-5 h-5" />}
            </button>
          )}

          {/* End Call Button */}
          <button
            onClick={handleEndCall}
            className="p-3.5 sm:p-4 bg-rose-600 hover:bg-rose-700 text-white rounded-full shadow-lg transition-all flex items-center justify-center scale-105 active:scale-95"
            title="End Call"
          >
            <PhoneOff className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
};
