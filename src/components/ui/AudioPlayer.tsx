'use client';
import { useEffect, useRef, useState } from 'react';
import { useGameStore } from '@/store/gameStore';

interface AudioPlayerProps {
  previewUrl: string;
  onEnded?: () => void;
}

export function AudioPlayer({ previewUrl, onEnded }: AudioPlayerProps) {
  const audioRef = useRef<HTMLAudioElement>(null);
  const { audioEnabled, setAudioEnabled, isPlaying, setIsPlaying } = useGameStore();
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(30);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.src = previewUrl;
    audio.load();
    if (audioEnabled) audio.play().catch(() => {});

    const onTime = () => { setProgress(audio.currentTime); setDuration(audio.duration || 30); };
    const onEnd = () => { setIsPlaying(false); onEnded?.(); };
    audio.addEventListener('timeupdate', onTime);
    audio.addEventListener('ended', onEnd);
    audio.addEventListener('play', () => setIsPlaying(true));
    audio.addEventListener('pause', () => setIsPlaying(false));
    return () => {
      audio.removeEventListener('timeupdate', onTime);
      audio.removeEventListener('ended', onEnd);
      audio.pause();
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [previewUrl]);

  const enableAudio = async () => {
    setAudioEnabled(true);
    const audio = audioRef.current;
    if (audio) { audio.load(); try { await audio.play(); } catch {} }
  };

  const pct = Math.min((progress / duration) * 100, 100);

  if (!audioEnabled) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12, padding: '20px 0' }}>
        <button
          onClick={enableAudio}
          className="pulse-soft"
          style={{
            padding: '16px 32px',
            borderRadius: 14,
            border: '1.5px solid rgba(232,135,58,0.6)',
            background: 'rgba(232,135,58,0.12)',
            color: '#fff',
            fontSize: 16,
            fontWeight: 700,
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            letterSpacing: '0.02em',
          }}
        >
          <span style={{ fontSize: 22 }}>♫</span>
          Tap to Enable Audio
        </button>
        <p style={{ color: 'rgba(255,255,255,0.3)', fontSize: 12 }}>Required on mobile browsers</p>
      </div>
    );
  }

  return (
    <div style={{ padding: '8px 20px 16px' }}>
      <audio ref={audioRef} preload="auto" />

      {/* Wave visualizer */}
      <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 12 }}>
        {isPlaying ? (
          <div className="audio-wave">
            {[1,2,3,4,5].map(i => <div key={i} className="audio-wave-bar" style={{ height: `${30 + i * 8}px` }} />)}
          </div>
        ) : (
          <span style={{ color: 'rgba(255,255,255,0.3)', fontSize: 13 }}>⏸ Paused</span>
        )}
      </div>

      {/* Progress */}
      <div className="progress-bar" style={{ height: 3 }}>
        <div className="progress-fill" style={{ width: `${pct}%` }} />
      </div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 6, fontSize: 11, color: 'rgba(255,255,255,0.3)' }}>
        <span>{Math.floor(progress)}s</span>
        <span>{Math.floor(duration)}s</span>
      </div>
    </div>
  );
}
