import { useState, useRef, useEffect, useCallback } from "react";
import { motion } from "framer-motion";
import { Mic, Trash2, Send, Play, Pause, Lock, ChevronLeft } from "lucide-react";

interface VoiceNoteProps {
  onSend: (audioBlob: Blob, duration: number) => void;
  onCancel: () => void;
}

const BAR_COUNT = 28;

function formatTime(seconds: number) {
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, "0")}`;
}

/**
 * WhatsApp-style recorder: press and hold the mic to record, slide left to
 * cancel, slide up to lock hands-free recording.
 */
export function VoiceNoteRecorder({ onSend, onCancel }: VoiceNoteProps) {
  const [isRecording, setIsRecording] = useState(false);
  const [isLocked, setIsLocked] = useState(false);
  const [recordedBlob, setRecordedBlob] = useState<Blob | null>(null);
  const [duration, setDuration] = useState(0);
  const [slideX, setSlideX] = useState(0);
  const [levels, setLevels] = useState<number[]>(Array(BAR_COUNT).fill(0.15));
  const [isPlaying, setIsPlaying] = useState(false);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const cancelledRef = useRef(false);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const rafRef = useRef<number | null>(null);

  const cleanup = useCallback(() => {
    if (timerRef.current) clearInterval(timerRef.current);
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    streamRef.current?.getTracks().forEach((t) => t.stop());
    audioCtxRef.current?.close().catch(() => {});
    audioCtxRef.current = null;
    analyserRef.current = null;
  }, []);

  useEffect(() => () => {
    cleanup();
    audioRef.current?.pause();
    audioRef.current = null;
  }, [cleanup]);

  const sampleLevels = useCallback(() => {
    const analyser = analyserRef.current;
    if (!analyser) return;
    const data = new Uint8Array(analyser.frequencyBinCount);
    analyser.getByteTimeDomainData(data);
    let peak = 0;
    for (let i = 0; i < data.length; i++) {
      peak = Math.max(peak, Math.abs(data[i] - 128) / 128);
    }
    setLevels((prev) => [...prev.slice(1), Math.max(0.12, Math.min(1, peak * 2.2))]);
    rafRef.current = requestAnimationFrame(sampleLevels);
  }, []);

  const startRecording = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      cancelledRef.current = false;

      const ctx = new AudioContext();
      const source = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 512;
      source.connect(analyser);
      audioCtxRef.current = ctx;
      analyserRef.current = analyser;
      rafRef.current = requestAnimationFrame(sampleLevels);

      const recorder = new MediaRecorder(stream, {
        mimeType: MediaRecorder.isTypeSupported("audio/webm;codecs=opus")
          ? "audio/webm;codecs=opus"
          : "audio/webm",
      });
      mediaRecorderRef.current = recorder;
      chunksRef.current = [];

      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };
      recorder.onstop = () => {
        cleanup();
        if (cancelledRef.current) {
          onCancel();
          return;
        }
        setRecordedBlob(new Blob(chunksRef.current, { type: recorder.mimeType || "audio/webm" }));
      };

      recorder.start(250);
      setIsRecording(true);
      setDuration(0);
      timerRef.current = setInterval(() => setDuration((d) => d + 1), 1000);
    } catch {
      onCancel();
    }
  }, [cleanup, onCancel, sampleLevels]);

  const stopRecording = useCallback((cancelled = false) => {
    cancelledRef.current = cancelled;
    setIsLocked(false);
    setIsRecording(false);
    setSlideX(0);
    if (mediaRecorderRef.current?.state === "recording") {
      mediaRecorderRef.current.stop();
    } else {
      cleanup();
      if (cancelled) onCancel();
    }
  }, [cleanup, onCancel]);

  const handlePointerDown = () => { if (!isRecording) startRecording(); };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!isRecording || isLocked) return;
    const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
    const dx = Math.min(0, e.clientX - (rect.left + rect.width / 2));
    const dy = e.clientY - (rect.top + rect.height / 2);
    setSlideX(dx);
    if (dx < -90) stopRecording(true);
    else if (dy < -70) setIsLocked(true);
  };

  const handlePointerUp = () => {
    if (isRecording && !isLocked) stopRecording(false);
  };

  const togglePreview = () => {
    if (!recordedBlob) return;
    if (!audioRef.current) {
      audioRef.current = new Audio(URL.createObjectURL(recordedBlob));
      audioRef.current.onended = () => setIsPlaying(false);
    }
    if (isPlaying) audioRef.current.pause();
    else audioRef.current.play();
    setIsPlaying(!isPlaying);
  };

  // Preview + send state
  if (recordedBlob) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center gap-3 p-2.5 surface-panel"
      >
        <button
          onClick={() => { audioRef.current?.pause(); setRecordedBlob(null); setIsPlaying(false); onCancel(); }}
          aria-label="Delete recording"
          className="disc-btn w-10 h-10"
        >
          <Trash2 className="h-[18px] w-[18px] text-destructive" strokeWidth={1.5} />
        </button>

        <button onClick={togglePreview} aria-label={isPlaying ? "Pause" : "Play"} className="disc-btn w-10 h-10">
          {isPlaying
            ? <Pause className="h-[18px] w-[18px] text-primary" strokeWidth={1.5} />
            : <Play className="h-[18px] w-[18px] text-primary" strokeWidth={1.5} />}
        </button>

        <div className="flex-1 flex items-center gap-[3px] h-9">
          {levels.map((l, i) => (
            <span
              key={i}
              className="flex-1 rounded-full bg-primary/70"
              style={{ height: `${Math.max(12, l * 100)}%` }}
            />
          ))}
        </div>

        <span className="text-[12px] font-semibold text-muted-foreground tabular-nums">{formatTime(duration)}</span>

        <button
          onClick={() => onSend(recordedBlob, duration)}
          aria-label="Send voice note"
          className="w-11 h-11 rounded-full flex items-center justify-center"
          style={{ background: "var(--gradient-primary)", boxShadow: "0 8px 22px hsl(var(--primary) / 0.45)" }}
        >
          <Send className="h-[18px] w-[18px] text-primary-foreground" strokeWidth={1.5} />
        </button>
      </motion.div>
    );
  }

  // Recording / idle state
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex items-center gap-3 p-2.5 surface-panel select-none"
    >
      {isRecording ? (
        <>
          <span className="w-2.5 h-2.5 rounded-full bg-destructive animate-pulse ml-2 shrink-0" />
          <span className="text-[13px] font-semibold text-foreground tabular-nums w-11">{formatTime(duration)}</span>
          <div className="flex-1 flex items-center gap-[3px] h-8 overflow-hidden">
            {levels.map((l, i) => (
              <span key={i} className="flex-1 rounded-full bg-secondary/80" style={{ height: `${Math.max(10, l * 100)}%` }} />
            ))}
          </div>
          {isLocked ? (
            <button
              onClick={() => stopRecording(false)}
              className="px-4 h-10 rounded-full text-[12px] font-bold text-primary-foreground"
              style={{ background: "var(--gradient-primary)" }}
            >
              Stop
            </button>
          ) : (
            <span className="flex items-center gap-1 text-[12px] text-muted-foreground shrink-0 pr-1">
              <ChevronLeft className="h-3.5 w-3.5" strokeWidth={1.5} /> slide to cancel
            </span>
          )}
        </>
      ) : (
        <>
          <span className="flex-1 text-[13px] text-muted-foreground pl-3">Hold the mic to record</span>
          <button onClick={onCancel} aria-label="Close recorder" className="disc-btn w-10 h-10">
            <Trash2 className="h-[18px] w-[18px] text-muted-foreground" strokeWidth={1.5} />
          </button>
        </>
      )}

      <div className="relative shrink-0">
        {isRecording && !isLocked && (
          <span className="absolute -top-12 left-1/2 -translate-x-1/2 disc-btn w-9 h-9">
            <Lock className="h-4 w-4 text-muted-foreground" strokeWidth={1.5} />
          </span>
        )}
        <button
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          aria-label="Hold to record voice note"
          className="w-12 h-12 rounded-full flex items-center justify-center touch-none"
          style={{
            background: isRecording ? "var(--gradient-live)" : "var(--gradient-primary)",
            transform: `translateX(${slideX / 3}px) scale(${isRecording ? 1.08 : 1})`,
            boxShadow: "0 10px 26px hsl(var(--primary) / 0.5)",
          }}
        >
          <Mic className="h-5 w-5 text-primary-foreground" strokeWidth={1.5} />
        </button>
      </div>
    </motion.div>
  );
}

interface VoiceNotePlayerProps {
  audioUrl: string;
  duration: number;
  isSent: boolean;
}

export function VoiceNotePlayer({ audioUrl, duration, isSent }: VoiceNotePlayerProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [speed, setSpeed] = useState(1);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const bars = Array.from({ length: BAR_COUNT }, (_, i) => 0.3 + Math.abs(Math.sin(i * 1.7)) * 0.7);

  const togglePlay = () => {
    if (!audioRef.current) {
      audioRef.current = new Audio(audioUrl);
      audioRef.current.onended = () => { setIsPlaying(false); setProgress(0); };
      audioRef.current.ontimeupdate = () => {
        const a = audioRef.current;
        if (a?.duration) setProgress((a.currentTime / a.duration) * 100);
      };
    }
    audioRef.current.playbackRate = speed;
    if (isPlaying) audioRef.current.pause();
    else audioRef.current.play();
    setIsPlaying(!isPlaying);
  };

  const cycleSpeed = () => {
    const next = speed === 1 ? 1.5 : speed === 1.5 ? 2 : 1;
    setSpeed(next);
    if (audioRef.current) audioRef.current.playbackRate = next;
  };

  return (
    <div className="flex items-center gap-3 min-w-[210px] py-1">
      <button
        onClick={togglePlay}
        aria-label={isPlaying ? "Pause voice note" : "Play voice note"}
        className="w-9 h-9 rounded-full flex items-center justify-center shrink-0"
        style={{ background: isSent ? "hsl(var(--primary-foreground) / 0.2)" : "hsl(var(--primary) / 0.18)" }}
      >
        {isPlaying
          ? <Pause className="h-4 w-4 text-foreground" strokeWidth={1.5} />
          : <Play className="h-4 w-4 text-foreground ml-0.5" strokeWidth={1.5} />}
      </button>

      <div className="flex-1 flex items-center gap-[2px] h-7">
        {bars.map((b, i) => {
          const played = (i / bars.length) * 100 <= progress;
          return (
            <span
              key={i}
              className="flex-1 rounded-full transition-colors"
              style={{
                height: `${b * 100}%`,
                background: played ? "hsl(var(--tertiary))" : "hsl(var(--foreground) / 0.28)",
              }}
            />
          );
        })}
      </div>

      <div className="flex flex-col items-end gap-1 shrink-0">
        <button
          onClick={cycleSpeed}
          aria-label="Change playback speed"
          className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-foreground/10 text-foreground/80"
        >
          {speed}x
        </button>
        <span className="text-[10px] text-muted-foreground tabular-nums">{formatTime(duration)}</span>
      </div>
    </div>
  );
}
