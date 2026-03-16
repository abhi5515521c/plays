'use client';
import { useState, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';

function JoinContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const prefilledCode = searchParams.get('room') ?? '';
  const [roomCode, setRoomCode] = useState(prefilledCode.toUpperCase());
  const [playerName, setPlayerName] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleJoin = async () => {
    if (!roomCode.trim()) { setError('Enter a room code'); return; }
    if (playerName.trim().length < 2) { setError('Name must be at least 2 characters'); return; }
    setLoading(true); setError(null);
    try {
      const res = await fetch('/api/rooms/join', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: roomCode.toUpperCase(), playerName: playerName.trim() }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      sessionStorage.setItem(`player_${data.room.id}`, JSON.stringify(data.player));
      router.push(`/room/${data.room.id}`);
    } catch (e: any) { setError(e.message); setLoading(false); }
  };

  return (
    <div className="min-h-dvh flex flex-col items-center justify-center px-6 py-10" style={{ position: 'relative', zIndex: 1 }}>
      <div className="mandala-bg-ring" style={{ width: 300, height: 300, top: 60, left: '50%', transform: 'translateX(-50%)', opacity: 0.3 }} />

      <div style={{ width: '100%', maxWidth: 400 }}>
        <div className="fade-up-1" style={{ textAlign: 'center', marginBottom: 32 }}>
          <div className="label-caps" style={{ marginBottom: 10 }}>Join Game</div>
          <h1 className="title-display" style={{ fontSize: 36 }}>Enter Room</h1>
          <p style={{ color: 'rgba(255,255,255,0.4)', fontSize: 14, marginTop: 8 }}>Ask your host for the 6-letter code</p>
        </div>

        <div className="card-glow fade-up-2" style={{ padding: 24, display: 'flex', flexDirection: 'column', gap: 18 }}>
          <div>
            <label style={{ display: 'block', fontSize: 11, fontWeight: 600, letterSpacing: '0.15em', textTransform: 'uppercase', color: 'rgba(255,255,255,0.4)', marginBottom: 8 }}>
              Room Code
            </label>
            <input
              className="input-field"
              value={roomCode}
              onChange={e => setRoomCode(e.target.value.toUpperCase())}
              placeholder="ABCD12"
              maxLength={6}
              autoFocus={!prefilledCode}
              style={{ textAlign: 'center', letterSpacing: '0.3em', fontWeight: 800, fontSize: 24 }}
            />
          </div>
          <div>
            <label style={{ display: 'block', fontSize: 11, fontWeight: 600, letterSpacing: '0.15em', textTransform: 'uppercase', color: 'rgba(255,255,255,0.4)', marginBottom: 8 }}>
              Your Nickname
            </label>
            <input
              className="input-field"
              value={playerName}
              onChange={e => setPlayerName(e.target.value)}
              placeholder="What should we call you?"
              maxLength={30}
              autoFocus={!!prefilledCode}
              onKeyDown={e => e.key === 'Enter' && handleJoin()}
            />
          </div>
          {error && <p style={{ color: '#EF6B6B', fontSize: 13, textAlign: 'center' }}>⚠ {error}</p>}
          <button className="btn-solid" onClick={handleJoin} disabled={loading}>
            {loading ? <span className="loading-dots"><span/><span/><span/></span> : '🎮 Join Game'}
          </button>
        </div>

        <button
          onClick={() => router.push('/')}
          className="btn-ghost fade-up-3"
          style={{ width: '100%', marginTop: 14, justifyContent: 'center' }}
        >
          ← Back to Home
        </button>
      </div>
    </div>
  );
}

export default function JoinPage() {
  return (
    <Suspense fallback={<div className="min-h-dvh flex items-center justify-center"><div style={{ color: 'var(--marigold)', fontSize: 24 }}>♫</div></div>}>
      <JoinContent />
    </Suspense>
  );
}
