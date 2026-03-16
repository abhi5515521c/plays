'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function HomePage() {
  const router = useRouter();
  const [mode, setMode] = useState<null | 'create' | 'join'>(null);
  const [hostName, setHostName] = useState('');
  const [roomCode, setRoomCode] = useState('');
  const [playerName, setPlayerName] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleCreate = async () => {
    if (hostName.trim().length < 2) { setError('Name must be at least 2 characters'); return; }
    setLoading(true); setError(null);
    try {
      const res = await fetch('/api/rooms', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ hostName: hostName.trim() }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      sessionStorage.setItem(`player_${data.room.id}`, JSON.stringify(data.player));
      router.push(`/room/${data.room.id}`);
    } catch (e: any) { setError(e.message); setLoading(false); }
  };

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

  const back = () => { setMode(null); setError(null); setHostName(''); setRoomCode(''); setPlayerName(''); };

  return (
    <div className="min-h-dvh flex flex-col items-center relative" style={{ zIndex: 1 }}>

      {/* Mandala ring decorations */}
      <div className="mandala-bg-ring" style={{ width: 420, height: 420, top: 60, opacity: 0.4 }} />
      <div className="mandala-bg-ring" style={{ width: 300, height: 300, top: 120, opacity: 0.3 }} />
      <div className="mandala-bg-ring" style={{ width: 180, height: 180, top: 180, opacity: 0.25 }} />
      {/* Center dot */}
      <div style={{
        position: 'absolute', left: '50%', top: 270, transform: 'translateX(-50%)',
        width: 6, height: 6, borderRadius: '50%', background: 'rgba(200,160,60,0.5)',
        boxShadow: '0 0 12px rgba(200,160,60,0.6)',
      }} />
      {/* Cross lines */}
      <div style={{
        position: 'absolute', left: '50%', top: 90, transform: 'translateX(-50%)',
        width: 1, height: 360, background: 'linear-gradient(to bottom, transparent, rgba(200,160,60,0.12), transparent)',
        pointerEvents: 'none',
      }} />
      <div style={{
        position: 'absolute', left: '50%', top: 270, transform: 'translate(-50%, -50%)',
        height: 1, width: 420, background: 'linear-gradient(to right, transparent, rgba(200,160,60,0.12), transparent)',
        pointerEvents: 'none',
      }} />

      {/* Hero content */}
      <div className="flex flex-col items-center text-center pt-24 pb-8 px-6 w-full fade-up" style={{ position: 'relative', zIndex: 2 }}>
        <div className="label-caps mb-4 flex items-center gap-2">
          <span style={{ fontSize: 13 }}>♪</span>
          A MUSICAL PARTY GAME
          <span style={{ fontSize: 13 }}>♪</span>
        </div>
        <h1 className="title-display" style={{ fontSize: 'clamp(44px, 12vw, 64px)', marginBottom: 14 }}>
          Play My<br />Playlist
        </h1>
        <p style={{ color: 'rgba(255,255,255,0.45)', fontSize: 15, lineHeight: 1.6, maxWidth: 280 }}>
          Guess who added the song · Win points · Celebrate!
        </p>
      </div>

      {/* Star divider */}
      <div className="star-divider fade-up-1" style={{ width: '85%', maxWidth: 360, position: 'relative', zIndex: 2 }}>
        <span style={{ fontSize: 16 }}>★</span>
      </div>

      {/* CTA / Forms */}
      <div className="w-full px-6 mt-6" style={{ maxWidth: 400, position: 'relative', zIndex: 2 }}>

        {!mode && (
          <div className="flex flex-col gap-3 fade-up-2">
            <button className="btn-primary" onClick={() => setMode('create')}>
              <span>🎉</span> Create a Room
            </button>
            <button className="btn-primary" onClick={() => setMode('join')}>
              <span>🔗</span> Join with Room Code
            </button>
          </div>
        )}

        {mode === 'create' && (
          <div className="card-glow p-5 fade-up flex flex-col gap-4">
            <h2 style={{ textAlign: 'center', color: 'var(--marigold)', fontWeight: 700, fontSize: 18, letterSpacing: '0.02em' }}>
              Create a Room
            </h2>
            <div>
              <label style={{ display: 'block', color: 'rgba(255,255,255,0.5)', fontSize: 12, fontWeight: 600, letterSpacing: '0.12em', textTransform: 'uppercase', marginBottom: 8 }}>
                Your Name
              </label>
              <input
                className="input-field"
                placeholder="What should we call you?"
                value={hostName}
                onChange={e => setHostName(e.target.value)}
                maxLength={30}
                autoFocus
                onKeyDown={e => e.key === 'Enter' && handleCreate()}
              />
            </div>
            {error && <p style={{ color: '#EF6B6B', fontSize: 13, textAlign: 'center' }}>⚠ {error}</p>}
            <button className="btn-solid" onClick={handleCreate} disabled={loading}>
              {loading ? <span className="loading-dots"><span/><span/><span/></span> : '🚀 Create Room'}
            </button>
            <button className="btn-ghost" onClick={back}>← Back</button>
          </div>
        )}

        {mode === 'join' && (
          <div className="card-glow p-5 fade-up flex flex-col gap-4">
            <h2 style={{ textAlign: 'center', color: 'var(--marigold)', fontWeight: 700, fontSize: 18, letterSpacing: '0.02em' }}>
              Join a Room
            </h2>
            <div>
              <label style={{ display: 'block', color: 'rgba(255,255,255,0.5)', fontSize: 12, fontWeight: 600, letterSpacing: '0.12em', textTransform: 'uppercase', marginBottom: 8 }}>
                Room Code
              </label>
              <input
                className="input-field"
                placeholder="ABCD12"
                value={roomCode}
                onChange={e => setRoomCode(e.target.value.toUpperCase())}
                maxLength={6}
                autoFocus
                style={{ textAlign: 'center', letterSpacing: '0.3em', fontWeight: 700, fontSize: 22 }}
              />
            </div>
            <div>
              <label style={{ display: 'block', color: 'rgba(255,255,255,0.5)', fontSize: 12, fontWeight: 600, letterSpacing: '0.12em', textTransform: 'uppercase', marginBottom: 8 }}>
                Your Name
              </label>
              <input
                className="input-field"
                placeholder="What should we call you?"
                value={playerName}
                onChange={e => setPlayerName(e.target.value)}
                maxLength={30}
                onKeyDown={e => e.key === 'Enter' && handleJoin()}
              />
            </div>
            {error && <p style={{ color: '#EF6B6B', fontSize: 13, textAlign: 'center' }}>⚠ {error}</p>}
            <button className="btn-solid" onClick={handleJoin} disabled={loading}>
              {loading ? <span className="loading-dots"><span/><span/><span/></span> : '🎮 Join Game'}
            </button>
            <button className="btn-ghost" onClick={back}>← Back</button>
          </div>
        )}
      </div>

      {/* How it works */}
      {!mode && (
        <div className="w-full px-6 mt-10 pb-12 fade-up-3" style={{ maxWidth: 400, position: 'relative', zIndex: 2 }}>
          <div className="ornament-divider mb-6">HOW IT WORKS</div>

          <div className="flex flex-col gap-3">
            {[
              { n: 1, text: "Everyone adds their favorite songs from Spotify" },
              { n: 2, text: "A mystery song plays — guess who added it!" },
              { n: 3, text: "Score points for correct guesses. Most points wins 🏆" },
            ].map(({ n, text }) => (
              <div key={n} style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                <div className="step-badge">{n}</div>
                <p style={{ color: 'rgba(255,255,255,0.6)', fontSize: 14, lineHeight: 1.5 }}>{text}</p>
              </div>
            ))}
          </div>

          {/* Scoring pills */}
          <div className="ornament-divider mt-8 mb-4">SCORING</div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div className="card" style={{ padding: '16px 12px', textAlign: 'center' }}>
              <div style={{ fontSize: 28, fontWeight: 900, color: '#6EE7B7', fontFamily: 'Cinzel, serif' }}>+2</div>
              <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.45)', marginTop: 4 }}>Correct guess</div>
            </div>
            <div className="card" style={{ padding: '16px 12px', textAlign: 'center' }}>
              <div style={{ fontSize: 28, fontWeight: 900, color: 'var(--marigold)', fontFamily: 'Cinzel, serif' }}>+3</div>
              <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.45)', marginTop: 4 }}>Nobody guesses your song</div>
            </div>
          </div>
        </div>
      )}

      {/* Footer */}
      <div style={{ marginTop: 'auto', paddingBottom: 20, color: 'rgba(255,255,255,0.15)', fontSize: 12, textAlign: 'center', position: 'relative', zIndex: 2 }}>
        Made with ♪ &amp; ✦ for the best parties
      </div>
    </div>
  );
}
