'use client';
import { useEffect, useState, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useGameStore } from '@/store/gameStore';
import { LobbyScreen } from '@/components/game/LobbyScreen';
import { GameplayScreen } from '@/components/game/GameplayScreen';
import { RevealScreen } from '@/components/game/RevealScreen';
import { LeaderboardScreen } from '@/components/game/LeaderboardScreen';

export default function RoomPage() {
  const params = useParams();
  const router = useRouter();
  const roomId = params.roomId as string;
  const { syncState, phase, reset, currentRound } = useGameStore();

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const savedPlayerStr = sessionStorage.getItem(`player_${roomId}`);
    if (!savedPlayerStr) {
      router.push('/');
      return;
    }
    const savedPlayer = JSON.parse(savedPlayerStr);
    useGameStore.getState().setCurrentPlayer(savedPlayer);

    const pollState = async () => {
      try {
        const res = await fetch(`/api/sync?roomId=${roomId}`);
        if (!res.ok) throw new Error('Poll failed');
        const data = await res.json();
        
        syncState(data);
        setError(null);
      } catch (err: any) {
        setError(err.message || 'Connection lost');
      } finally {
        setLoading(false);
      }
    };

    pollState(); // Initial load
    const interval = setInterval(pollState, 2000); // Poll every 2 seconds

    return () => clearInterval(interval);
  }, [roomId, router, syncState]);

  const handleReveal = useCallback(async () => {
    if (!currentRound) return;
    // The state will inherently shift to 'reveal' on the next poll when currentRound.revealed_at is set by the host's api/game/reveal POST
  }, [currentRound]);

  const handleNext = useCallback(() => {
    // Next round is handled natively when the server finishes the reveal sequence and generates a new round without revealed_at date
  }, []);

  const handlePlayAgain = () => {
    reset();
    router.push('/');
  };

  if (loading) {
    return (
      <div className="min-h-dvh flex flex-col items-center justify-center gap-4">
        <div style={{ color: 'var(--marigold)', fontSize: 32 }} className="loading-dots">
          <span/><span/><span/>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-dvh flex flex-col items-center justify-center gap-4 px-4 bg-black">
        <p style={{ fontSize: 32 }}>🚫</p>
        <p style={{ color: '#EF6B6B', textAlign: 'center' }}>{error}</p>
        <button onClick={() => router.push('/')} style={{ color: 'var(--marigold)', textDecoration: 'underline' }}>Go home</button>
      </div>
    );
  }

  return (
    <>
      {phase === 'lobby' && <LobbyScreen roomId={roomId} />}
      {phase === 'playing' && <GameplayScreen onReveal={handleReveal} />}
      {phase === 'reveal' && <RevealScreen onNext={handleNext} />}
      {phase === 'leaderboard' && <LeaderboardScreen onPlayAgain={handlePlayAgain} />}
    </>
  );
}
