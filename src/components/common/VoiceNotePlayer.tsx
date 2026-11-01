import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Play, Pause, AlertCircle, RotateCcw, Loader2 } from 'lucide-react';

interface VoiceNotePlayerProps {
  audioUrl: string;
  duration?: number;
  isMe?: boolean;
}

export const VoiceNotePlayer: React.FC<VoiceNotePlayerProps> = ({
  audioUrl,
  duration = 0,
  isMe = false,
}) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [audioDuration, setAudioDuration] = useState(duration);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [resolvedAudioSrc, setResolvedAudioSrc] = useState<string>('');

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const activeBlobUrlRef = useRef<string | null>(null);
  const waveformRef = useRef<HTMLDivElement | null>(null);

  // Fetch audio securely if it's an authenticated API endpoint
  const loadAudioSource = useCallback(async () => {
    if (!audioUrl) {
      setErrorMessage('Audio recording unavailable');
      return;
    }

    setErrorMessage(null);

    // Clean up previous blob URL if any
    if (activeBlobUrlRef.current) {
      URL.revokeObjectURL(activeBlobUrlRef.current);
      activeBlobUrlRef.current = null;
    }

    // Direct data URI or blob URL
    if (audioUrl.startsWith('data:') || audioUrl.startsWith('blob:')) {
      setResolvedAudioSrc(audioUrl);
      return;
    }

    // Server-side private endpoint (/api/voice-notes/:id)
    if (audioUrl.startsWith('/api/voice-notes/')) {
      setIsLoading(true);
      try {
        const headers: Record<string, string> = {};
        const adminToken = localStorage.getItem('gec_admin_auth_token_v1');
        const studentToken = localStorage.getItem('gec_student_token_v1');
        const savedUserStr = localStorage.getItem('gec_current_student_user_v1');

        if (adminToken) {
          headers['Authorization'] = `Bearer ${adminToken}`;
          headers['x-admin-token'] = adminToken;
        } else if (studentToken) {
          headers['Authorization'] = `Bearer ${studentToken}`;
          headers['x-student-token'] = studentToken;
        }

        if (savedUserStr) {
          try {
            const userObj = JSON.parse(savedUserStr);
            if (userObj?.id) {
              headers['x-student-id'] = userObj.id;
            }
          } catch {}
        }

        const res = await fetch(audioUrl, {
          method: 'GET',
          headers,
        });

        if (res.status === 401) {
          setErrorMessage('Sign in required to play private audio');
          setIsLoading(false);
          return;
        }

        if (res.status === 403) {
          setErrorMessage('Private voice note: unauthorized');
          setIsLoading(false);
          return;
        }

        if (res.status === 404) {
          setErrorMessage('Audio recording not found on server');
          setIsLoading(false);
          return;
        }

        if (!res.ok) {
          setErrorMessage(`Failed to load audio (${res.status})`);
          setIsLoading(false);
          return;
        }

        const blob = await res.blob();
        if (blob.size === 0) {
          setErrorMessage('Audio recording is empty');
          setIsLoading(false);
          return;
        }

        const objectUrl = URL.createObjectURL(blob);
        activeBlobUrlRef.current = objectUrl;
        setResolvedAudioSrc(objectUrl);
      } catch (err: any) {
        console.warn('Failed to fetch audio stream:', err);
        setErrorMessage('Network error loading voice note');
      } finally {
        setIsLoading(false);
      }
      return;
    }

    // External URL fallback
    setResolvedAudioSrc(audioUrl);
  }, [audioUrl]);

  useEffect(() => {
    loadAudioSource();

    return () => {
      if (activeBlobUrlRef.current) {
        URL.revokeObjectURL(activeBlobUrlRef.current);
        activeBlobUrlRef.current = null;
      }
    };
  }, [loadAudioSource]);

  // Attach audio element listeners once source is resolved
  useEffect(() => {
    if (!resolvedAudioSrc) return;

    const audio = new Audio(resolvedAudioSrc);
    audioRef.current = audio;

    const handleLoadedMetadata = () => {
      if (audio.duration && !isNaN(audio.duration) && isFinite(audio.duration)) {
        setAudioDuration(Math.round(audio.duration));
      }
    };

    const handleTimeUpdate = () => {
      setCurrentTime(audio.currentTime);
    };

    const handleEnded = () => {
      setIsPlaying(false);
      setCurrentTime(0);
      try {
        audio.currentTime = 0;
      } catch {}
    };

    const handleError = () => {
      setIsPlaying(false);
      setErrorMessage('Audio format unsupported or corrupted');
    };

    audio.addEventListener('loadedmetadata', handleLoadedMetadata);
    audio.addEventListener('timeupdate', handleTimeUpdate);
    audio.addEventListener('ended', handleEnded);
    audio.addEventListener('error', handleError);

    return () => {
      try {
        audio.pause();
      } catch {}
      audio.removeEventListener('loadedmetadata', handleLoadedMetadata);
      audio.removeEventListener('timeupdate', handleTimeUpdate);
      audio.removeEventListener('ended', handleEnded);
      audio.removeEventListener('error', handleError);
      audioRef.current = null;
    };
  }, [resolvedAudioSrc]);

  const togglePlay = () => {
    if (!audioRef.current) return;

    if (isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
    } else {
      // If completed or at end, replay cleanly from beginning
      if (
        audioRef.current.ended ||
        (audioDuration > 0 && currentTime >= audioDuration - 0.2)
      ) {
        audioRef.current.currentTime = 0;
        setCurrentTime(0);
      }

      audioRef.current
        .play()
        .then(() => {
          setIsPlaying(true);
        })
        .catch((err) => {
          console.warn('Audio playback error:', err);
          setIsPlaying(false);
        });
    }
  };

  // Interactive scrubbing / waveform seeking
  const handleWaveformClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!audioRef.current || !waveformRef.current) return;
    const totalDuration = audioDuration || duration || 0;
    if (totalDuration <= 0) return;

    const rect = waveformRef.current.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const progress = Math.max(0, Math.min(1, clickX / rect.width));
    const targetTime = progress * totalDuration;

    try {
      audioRef.current.currentTime = targetTime;
      setCurrentTime(targetTime);
    } catch (err) {
      console.warn('Seek error:', err);
    }
  };

  const formatTime = (secs: number) => {
    const safeSecs = Math.max(0, Math.round(secs));
    const m = Math.floor(safeSecs / 60);
    const s = safeSecs % 60;
    return `${m}:${s.toString().padStart(2, '0')}`;
  };

  const totalSecs = audioDuration || duration || 0;
  const progressPercent = totalSecs > 0 ? (currentTime / totalSecs) * 100 : 0;

  // Waveform visualization bars
  const WAVE_BARS = [35, 65, 45, 90, 75, 100, 55, 85, 40, 70, 85, 50, 95, 65, 40, 80, 50, 70];

  if (errorMessage) {
    return (
      <div
        className={`flex items-center gap-2 p-2.5 rounded-2xl max-w-xs text-xs font-medium ${
          isMe
            ? 'bg-blue-800/80 text-blue-100 border border-blue-400/30'
            : 'bg-rose-50 text-rose-700 border border-rose-200'
        }`}
      >
        <AlertCircle className="w-4 h-4 shrink-0 text-amber-300" />
        <span className="truncate flex-1">{errorMessage}</span>
        <button
          type="button"
          onClick={loadAudioSource}
          className={`p-1 rounded-lg transition-colors cursor-pointer ${
            isMe ? 'hover:bg-blue-700 text-white' : 'hover:bg-rose-100 text-rose-800'
          }`}
          title="Retry loading audio"
        >
          <RotateCcw className="w-3.5 h-3.5" />
        </button>
      </div>
    );
  }

  return (
    <div
      className={`flex items-center gap-2.5 sm:gap-3 p-2.5 rounded-2xl w-full max-w-[270px] sm:max-w-[310px] select-none touch-manipulation transition-all ${
        isMe
          ? 'bg-blue-700/80 text-white shadow-xs'
          : 'bg-slate-100 text-slate-800 border border-slate-200/80 shadow-xs'
      }`}
    >
      {/* Play/Pause / Loading Button */}
      <button
        type="button"
        onClick={togglePlay}
        disabled={isLoading}
        className={`w-9 h-9 sm:w-10 sm:h-10 rounded-full flex items-center justify-center shrink-0 transition-transform active:scale-95 cursor-pointer disabled:opacity-60 ${
          isMe ? 'bg-white text-blue-600 shadow-sm' : 'bg-blue-600 text-white shadow-sm'
        }`}
        aria-label={isPlaying ? 'Pause voice note' : 'Play voice note'}
      >
        {isLoading ? (
          <Loader2 className="w-4 h-4 animate-spin" />
        ) : isPlaying ? (
          <Pause className="w-4 h-4 fill-current" />
        ) : (
          <Play className="w-4 h-4 fill-current ml-0.5" />
        )}
      </button>

      {/* Waveform / Interactive Seekbar */}
      <div className="flex-1 space-y-1 min-w-0">
        <div
          ref={waveformRef}
          onClick={handleWaveformClick}
          className="flex items-center gap-0.5 sm:gap-1 h-6 cursor-pointer group py-1"
          title="Click to seek"
          role="slider"
          aria-valuemin={0}
          aria-valuemax={totalSecs}
          aria-valuenow={currentTime}
        >
          {WAVE_BARS.map((height, idx) => {
            const barProgress = (idx / WAVE_BARS.length) * 100;
            const isPassed = progressPercent >= barProgress;
            return (
              <span
                key={idx}
                className={`flex-1 rounded-full transition-colors ${
                  isMe
                    ? isPassed
                      ? 'bg-white'
                      : 'bg-blue-300/60 group-hover:bg-blue-200/70'
                    : isPassed
                    ? 'bg-blue-600'
                    : 'bg-slate-300 group-hover:bg-slate-400/80'
                }`}
                style={{ height: `${height}%`, minHeight: '3px' }}
              />
            );
          })}
        </div>

        {/* Timestamp: Elapsed / Total Duration */}
        <div className="flex items-center justify-between text-[10px] sm:text-[11px] font-mono font-medium opacity-90">
          <span>{formatTime(currentTime)}</span>
          <span>{formatTime(totalSecs)}</span>
        </div>
      </div>
    </div>
  );
};
