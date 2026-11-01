import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Mic, Square, Trash2, Send, AlertCircle, Play, Pause, Loader2, RotateCcw } from 'lucide-react';

interface VoiceRecorderProps {
  onSendVoiceNote: (audioUrl: string, duration: number) => void;
  onCancel: () => void;
  senderId?: string;
  receiverId?: string;
}

export const MAX_RECORDING_SECONDS = 600; // 10 minutes maximum

function getSupportedMimeType(): string {
  if (typeof window === 'undefined' || typeof MediaRecorder === 'undefined') {
    return 'audio/webm';
  }
  const candidateMimes = [
    'audio/webm;codecs=opus',
    'audio/webm',
    'audio/mp4;codecs=mp4a.40.2',
    'audio/mp4',
    'audio/aac',
    'audio/ogg;codecs=opus',
    'audio/ogg',
    'audio/wav',
  ];
  for (const mime of candidateMimes) {
    if (MediaRecorder.isTypeSupported(mime)) {
      return mime;
    }
  }
  return '';
}

export const VoiceRecorder: React.FC<VoiceRecorderProps> = ({
  onSendVoiceNote,
  onCancel,
  senderId = '',
  receiverId = '',
}) => {
  const [recordingState, setRecordingState] = useState<'recording' | 'stopped' | 'uploading'>('recording');
  const [recordingSeconds, setRecordingSeconds] = useState(0);
  const [isLimitReached, setIsLimitReached] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Preview state (when recording is stopped)
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [previewIsPlaying, setPreviewIsPlaying] = useState(false);
  const [previewCurrentTime, setPreviewCurrentTime] = useState(0);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const streamRef = useRef<MediaStream | null>(null);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const previewAudioRef = useRef<HTMLAudioElement | null>(null);
  const recordedMimeTypeRef = useRef<string>('audio/webm');
  const isDiscardedRef = useRef<boolean>(false);

  // Clean up all resources
  const stopAndCleanup = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      try {
        mediaRecorderRef.current.stop();
      } catch {}
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => {
        try {
          track.stop();
        } catch {}
      });
      streamRef.current = null;
    }
    if (previewAudioRef.current) {
      try {
        previewAudioRef.current.pause();
      } catch {}
      previewAudioRef.current = null;
    }
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
      setPreviewUrl(null);
    }
  }, [previewUrl]);

  // Start / restart microphone recording
  const startRecording = useCallback(async () => {
    setErrorMessage(null);
    setIsLimitReached(false);
    audioChunksRef.current = [];
    setRecordingSeconds(0);
    isDiscardedRef.current = false;

    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
      setPreviewUrl(null);
    }

    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        throw new Error('Microphone recording is not supported in this browser.');
      }

      if (typeof MediaRecorder === 'undefined') {
        throw new Error('MediaRecorder API is not supported in this browser.');
      }

      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        },
      });
      streamRef.current = stream;

      const chosenMime = getSupportedMimeType();
      recordedMimeTypeRef.current = chosenMime || 'audio/webm';

      const options = chosenMime ? { mimeType: chosenMime } : undefined;
      const mediaRecorder = new MediaRecorder(stream, options);
      mediaRecorderRef.current = mediaRecorder;

      mediaRecorder.ondataavailable = (event) => {
        if (event.data && event.data.size > 0 && !isDiscardedRef.current) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.start(200);
      setRecordingState('recording');

      // 10-Minute Maximum Timer (600 seconds)
      timerRef.current = setInterval(() => {
        setRecordingSeconds((prev) => {
          const next = prev + 1;
          if (next >= MAX_RECORDING_SECONDS) {
            // Strictly enforce 10-minute maximum limit: automatically stop recording
            if (timerRef.current) clearInterval(timerRef.current);
            setIsLimitReached(true);
            handleStopRecording(true);
            return MAX_RECORDING_SECONDS;
          }
          return next;
        });
      }, 1000);
    } catch (err: any) {
      console.warn('Microphone recording error:', err);
      let userFriendlyMsg = 'Microphone permission was denied or microphone is unavailable.';
      if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
        userFriendlyMsg = 'Microphone access denied. Please allow microphone permissions in your browser settings to record voice notes.';
      } else if (err.name === 'NotFoundError' || err.name === 'DevicesNotFoundError') {
        userFriendlyMsg = 'No microphone device was detected on your system.';
      } else if (err.message) {
        userFriendlyMsg = err.message;
      }
      setErrorMessage(userFriendlyMsg);
    }
  }, [previewUrl]);

  useEffect(() => {
    startRecording();

    return () => {
      stopAndCleanup();
    };
  }, []);

  // Stop recording and transition to review/preview state
  const handleStopRecording = (reachedLimit = false) => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }

    if (reachedLimit) {
      setIsLimitReached(true);
    }

    const mr = mediaRecorderRef.current;
    if (mr && mr.state !== 'inactive') {
      mr.onstop = () => {
        if (isDiscardedRef.current) return;
        const mime = recordedMimeTypeRef.current || 'audio/webm';
        const blob = new Blob(audioChunksRef.current, { type: mime });
        if (blob.size > 0) {
          const url = URL.createObjectURL(blob);
          setPreviewUrl(url);
        }
        setRecordingState('stopped');
      };
      try {
        mr.stop();
      } catch {
        setRecordingState('stopped');
      }
    } else {
      const mime = recordedMimeTypeRef.current || 'audio/webm';
      const blob = new Blob(audioChunksRef.current, { type: mime });
      if (blob.size > 0) {
        const url = URL.createObjectURL(blob);
        setPreviewUrl(url);
      }
      setRecordingState('stopped');
    }

    // Stop live microphone stream tracks
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => {
        try {
          t.stop();
        } catch {}
      });
      streamRef.current = null;
    }
  };

  // Discard recording cleanly and prevent accidental send
  const handleDiscard = () => {
    isDiscardedRef.current = true;
    audioChunksRef.current = [];
    stopAndCleanup();
    onCancel();
  };

  // Toggle preview playback
  const togglePreviewPlay = () => {
    if (!previewUrl) return;

    if (!previewAudioRef.current) {
      const audio = new Audio(previewUrl);
      previewAudioRef.current = audio;

      audio.ontimeupdate = () => {
        setPreviewCurrentTime(audio.currentTime);
      };

      audio.onended = () => {
        setPreviewIsPlaying(false);
        setPreviewCurrentTime(0);
        try {
          audio.currentTime = 0;
        } catch {}
      };

      audio.onerror = () => {
        setPreviewIsPlaying(false);
      };
    }

    const audio = previewAudioRef.current;
    if (previewIsPlaying) {
      audio.pause();
      setPreviewIsPlaying(false);
    } else {
      if (audio.ended || audio.currentTime >= recordingSeconds) {
        audio.currentTime = 0;
        setPreviewCurrentTime(0);
      }
      audio.play().then(() => {
        setPreviewIsPlaying(true);
      }).catch((e) => {
        console.warn('Preview playback error:', e);
        setPreviewIsPlaying(false);
      });
    }
  };

  // Upload and send voice note to authoritative backend
  const handleUploadAndSend = async () => {
    if (isDiscardedRef.current) return;

    // If still actively recording, stop first and get chunks
    if (recordingState === 'recording' && mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      if (timerRef.current) clearInterval(timerRef.current);
      mediaRecorderRef.current.onstop = () => {
        finalizeAndUpload();
      };
      try {
        mediaRecorderRef.current.stop();
      } catch {
        finalizeAndUpload();
      }
      return;
    }

    await finalizeAndUpload();
  };

  const finalizeAndUpload = async () => {
    if (isDiscardedRef.current) return;

    const mime = recordedMimeTypeRef.current || 'audio/webm';
    const audioBlob = new Blob(audioChunksRef.current, { type: mime });

    if (audioBlob.size < 50 || recordingSeconds <= 0) {
      setErrorMessage('Audio recording is empty. Please record audio before sending.');
      return;
    }

    const safeDuration = Math.min(MAX_RECORDING_SECONDS, Math.max(1, recordingSeconds));

    setRecordingState('uploading');
    setErrorMessage(null);

    try {
      // Convert to base64 for reliable transmission
      const base64Data: string = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onloadend = () => {
          if (typeof reader.result === 'string') {
            resolve(reader.result);
          } else {
            reject(new Error('Failed to encode audio data'));
          }
        };
        reader.onerror = reject;
        reader.readAsDataURL(audioBlob);
      });

      // Prepare auth headers
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
      };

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

      let activeSenderId = senderId;
      if (!activeSenderId && savedUserStr) {
        try {
          const userObj = JSON.parse(savedUserStr);
          if (userObj?.id) {
            activeSenderId = userObj.id;
          }
        } catch {}
      }
      if (!activeSenderId) {
        activeSenderId = adminToken ? 'admin' : 'currentUser';
      }

      headers['x-student-id'] = activeSenderId;

      const response = await fetch('/api/voice-notes/upload', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          senderId: activeSenderId,
          receiverId: receiverId || (activeSenderId === 'admin' ? 'currentUser' : 'admin'),
          duration: safeDuration,
          mimeType: mime,
          audioData: base64Data,
        }),
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok || !data.success || !data.voiceNote?.url) {
        const errorDetail = data.message || `Upload failed with status ${response.status}`;
        throw new Error(errorDetail);
      }

      // Successful upload: notify parent with authoritative URL and duration
      stopAndCleanup();
      onSendVoiceNote(data.voiceNote.url, data.voiceNote.duration || safeDuration);
    } catch (err: any) {
      console.warn('Voice note upload failed:', err);
      setRecordingState('stopped');
      setErrorMessage(`Upload failed: ${err.message || 'Network error'}. You can retry or discard.`);
    }
  };

  const formatSeconds = (s: number) => {
    const safe = Math.max(0, Math.round(s));
    const m = Math.floor(safe / 60);
    const secs = safe % 60;
    return `${m}:${secs.toString().padStart(2, '0')}`;
  };

  // Render error modal / banner
  if (errorMessage && recordingState !== 'stopped' && recordingState !== 'uploading') {
    return (
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-3 bg-rose-50 border border-rose-200 rounded-2xl text-rose-700 text-xs gap-3">
        <div className="flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
          <span className="font-medium leading-relaxed">{errorMessage}</span>
        </div>
        <div className="flex items-center gap-2 shrink-0 self-end sm:self-auto">
          <button
            type="button"
            onClick={startRecording}
            className="px-3 py-1.5 bg-rose-200 hover:bg-rose-300 text-rose-900 rounded-xl font-bold transition-colors cursor-pointer"
          >
            Retry
          </button>
          <button
            type="button"
            onClick={handleDiscard}
            className="px-3 py-1.5 bg-slate-200 hover:bg-slate-300 text-slate-800 rounded-xl font-bold transition-colors cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      {/* 10-Minute Maximum Limit Exceeded Notification */}
      {isLimitReached && (
        <div className="flex items-center gap-2 px-3 py-1.5 bg-amber-50 border border-amber-300 rounded-xl text-amber-800 text-[11px] font-semibold animate-fadeIn">
          <AlertCircle className="w-3.5 h-3.5 text-amber-600 shrink-0" />
          <span>Maximum recording limit of 10 minutes (600s) reached. You can preview, send, or discard.</span>
        </div>
      )}

      {/* Upload Error notification with retry option */}
      {errorMessage && (
        <div className="flex items-center justify-between gap-2 px-3 py-2 bg-rose-50 border border-rose-300 rounded-xl text-rose-800 text-xs">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-3.5 h-3.5 text-rose-600 shrink-0" />
            <span className="font-medium">{errorMessage}</span>
          </div>
          <button
            type="button"
            onClick={handleUploadAndSend}
            className="px-2 py-1 bg-rose-600 text-white rounded-lg text-[11px] font-bold hover:bg-rose-700 transition-colors shrink-0"
          >
            Retry Send
          </button>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between p-2.5 sm:p-3 bg-rose-50/95 border border-rose-200 rounded-2xl shadow-xs gap-2 sm:gap-3 touch-manipulation">
        <div className="flex items-center gap-2.5 sm:gap-3">
          {/* Status Indicator */}
          {recordingState === 'recording' ? (
            <div className="flex items-center gap-2">
              <span className="relative flex h-3 w-3">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-3 w-3 bg-rose-600" />
              </span>
              <span className="text-xs sm:text-sm font-mono font-bold text-rose-700">
                {formatSeconds(recordingSeconds)} / 10:00
              </span>
            </div>
          ) : recordingState === 'uploading' ? (
            <div className="flex items-center gap-2 text-rose-700 text-xs sm:text-sm font-medium">
              <Loader2 className="w-4 h-4 animate-spin text-rose-600" />
              <span>Uploading voice note...</span>
            </div>
          ) : (
            // Stopped / Preview State
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={togglePreviewPlay}
                className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-rose-600 text-white flex items-center justify-center hover:bg-rose-700 active:scale-95 transition-all shadow-xs cursor-pointer"
                title={previewIsPlaying ? 'Pause preview' : 'Listen to recording preview'}
                aria-label={previewIsPlaying ? 'Pause preview' : 'Listen to preview'}
              >
                {previewIsPlaying ? <Pause className="w-3.5 h-3.5 fill-current" /> : <Play className="w-3.5 h-3.5 fill-current ml-0.5" />}
              </button>
              <div className="flex flex-col">
                <span className="text-xs font-mono font-bold text-rose-800">
                  {formatSeconds(previewIsPlaying ? previewCurrentTime : recordingSeconds)} / {formatSeconds(recordingSeconds)}
                </span>
                <span className="text-[10px] text-slate-500 font-medium">
                  {isLimitReached ? '10-minute maximum reached' : 'Ready to send'}
                </span>
              </div>
            </div>
          )}

          {/* Animated waveform bars while active recording */}
          {recordingState === 'recording' && (
            <div className="hidden xs:flex items-center gap-0.5 sm:gap-1">
              {[25, 60, 90, 45, 100, 70, 85, 40, 65, 30].map((h, i) => (
                <span
                  key={i}
                  className="w-1 bg-rose-500 rounded-full animate-pulse"
                  style={{
                    height: `${h * 0.2}px`,
                    animationDelay: `${i * 120}ms`,
                  }}
                />
              ))}
            </div>
          )}
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          {/* Re-record button when stopped */}
          {recordingState === 'stopped' && (
            <button
              type="button"
              onClick={startRecording}
              className="p-2 text-slate-600 hover:text-blue-600 hover:bg-blue-50 rounded-xl transition-colors cursor-pointer"
              title="Record again"
              aria-label="Record again"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          )}

          {/* Stop Recording button while actively recording */}
          {recordingState === 'recording' && (
            <button
              type="button"
              onClick={() => handleStopRecording(false)}
              className="px-2.5 py-1.5 bg-slate-200 hover:bg-slate-300 text-slate-800 rounded-xl text-xs font-semibold flex items-center gap-1 transition-colors cursor-pointer active:scale-95"
              title="Stop and preview recording"
              aria-label="Stop recording"
            >
              <Square className="w-3.5 h-3.5 fill-current" />
              <span className="hidden sm:inline">Stop</span>
            </button>
          )}

          {/* Cancel / Discard Button */}
          <button
            type="button"
            onClick={handleDiscard}
            disabled={recordingState === 'uploading'}
            className="p-2 text-slate-500 hover:text-rose-600 hover:bg-rose-100 rounded-xl transition-colors cursor-pointer disabled:opacity-50"
            title="Discard Voice Note"
            aria-label="Discard recording"
          >
            <Trash2 className="w-4 h-4" />
          </button>

          {/* Send Button */}
          <button
            type="button"
            onClick={handleUploadAndSend}
            disabled={recordingState === 'uploading'}
            className="px-3.5 py-1.5 sm:px-4 sm:py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-bold shadow-sm flex items-center gap-1.5 transition-all cursor-pointer active:scale-95 disabled:opacity-50"
            aria-label="Send voice note"
          >
            {recordingState === 'uploading' ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                <span>Sending...</span>
              </>
            ) : (
              <>
                <Send className="w-3.5 h-3.5" />
                <span>Send</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
