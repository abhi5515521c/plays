'use client';
import { useEffect, useState, useCallback, useRef } from 'react';
import { useGameStore } from '@/store/gameStore';

interface LobbyScreenProps { roomId: string; }

export function LobbyScreen({ roomId }: LobbyScreenProps) {
  const { room, players, currentPlayer, songs, setPlayers, setSongs, updatePlayer } = useGameStore();
  const [query, setQuery] = useState('');
  const [addingId, setAddingId] = useState<string | null>(null);
  const [starting, setStarting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copyLabel, setCopyLabel] = useState('Share Link');
  const debRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const isHost = currentPlayer?.is_host ?? false;
  const mySongs = songs.filter(s => s.player_id === currentPlayer?.id);
  const maxSongs = room?.songs_per_player ?? 3;
  const isFull = mySongs.length >= maxSongs;



  const handleAddManual = async () => {
    if (!currentPlayer || !room || isFull || query.trim().length < 2) return;
    setAddingId('manual'); setError(null);
    try {
      const res = await fetch('/api/songs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ roomId: room.id, playerId: currentPlayer.id, trackName: query.trim() }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setSongs([...songs, data.song]);
      updatePlayer({ ...currentPlayer, songs_added: mySongs.length + 1 });
      setQuery(''); // Clear the input so they can add another
    } catch (e: any) { setError(e.message); }
    finally { setAddingId(null); }
  };

  const handleStart = async () => {
    if (!currentPlayer || !room) return;
    setStarting(true); setError(null);
    try {
      const res = await fetch('/api/game/start', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ roomId: room.id, hostPlayerId: currentPlayer.id }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
    } catch (e: any) { setError(e.message); setStarting(false); }
  };

  const handleShare = () => {
    const url = `${window.location.origin}/join?room=${room?.code}`;
    navigator.clipboard.writeText(url).then(() => { setCopyLabel('Copied!'); setTimeout(() => setCopyLabel('Share Link'), 2000); });
  };

  const canStart = isHost && songs.length >= players.length && players.length >= 2;

  return (
    <div className="min-h-dvh flex flex-col" style={{ position: 'relative', zIndex: 1 }}>
      {/* Mandala rings top */}
      <div className="mandala-bg-ring" style={{ width: 280, height: 280, top: -80, opacity: 0.3 }} />

      {/* Header */}
      <div style={{ padding: '20px 20px 16px', borderBottom: '1px solid rgba(255,255,255,0.06)', textAlign: 'center' }}>
        <div className="label-caps" style={{ marginBottom: 6 }}>Room Code</div>
        <div className="room-code">{room?.code}</div>
        <button className="btn-ghost" style={{ margin: '10px auto 0', width: 'auto', padding: '8px 20px' }} onClick={handleShare}>
          🔗 {copyLabel}
        </button>
      </div>

      <div style={{ flex: 1, overflowY: 'auto', padding: '16px 20px', display: 'flex', flexDirection: 'column', gap: 16 }}>
        {/* Players */}
        <div className="card" style={{ padding: 16 }}>
          <div className="ornament-divider" style={{ marginBottom: 14 }}>
            PLAYERS ({players.length})
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12 }}>
            {players.map(p => {
              const pSongs = songs.filter(s => s.player_id === p.id).length;
              return (
                <div key={p.id} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
                  <div className="avatar-ring" style={{ width: 44, height: 44 }}>
                    <div className="avatar-ring-inner" style={{ width: 36, height: 36, fontSize: 18 }}>{p.avatar}</div>
                  </div>
                  <span style={{ fontSize: 11, fontWeight: 600, color: 'rgba(255,255,255,0.75)', maxWidth: 60, textAlign: 'center', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {p.name}{p.is_host && ' ♛'}
                  </span>
                  <span style={{ fontSize: 10, color: 'var(--marigold)' }}>{pSongs}/{maxSongs}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Song count bar */}
        <div className="card" style={{ padding: '12px 16px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8, fontSize: 13 }}>
            <span style={{ color: 'rgba(255,255,255,0.45)' }}>Song Pool</span>
            <span style={{ color: 'var(--marigold)', fontWeight: 700 }}>{songs.length} songs</span>
          </div>
          <div className="progress-bar">
            <div className="progress-fill" style={{ width: `${Math.min((songs.length / Math.max(players.length * maxSongs, 1)) * 100, 100)}%` }} />
          </div>
        </div>

        {/* Search */}
        <div className="card" style={{ padding: 16 }}>
          <div className="ornament-divider" style={{ marginBottom: 14 }}>ADD YOUR SONGS ({mySongs.length}/{maxSongs})</div>

          {isFull ? (
            <div style={{ textAlign: 'center', padding: '20px 0' }}>
              <div style={{ fontSize: 32, marginBottom: 8 }}>✅</div>
              <p style={{ color: '#6EE7B7', fontWeight: 600 }}>All your songs are in!</p>
              <p style={{ color: 'rgba(255,255,255,0.35)', fontSize: 13, marginTop: 4 }}>Wait for the host to start</p>
            </div>
          ) : (
            <>
              <div style={{ position: 'relative', marginBottom: 12 }}>
                <span style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'rgba(255,255,255,0.3)', fontSize: 16 }}>♫</span>
                <input
                  className="input-field"
                  style={{ paddingLeft: 38 }}
                  placeholder="Enter a song name..."
                  value={query}
                  onChange={e => setQuery(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && handleAddManual()}
                  autoComplete="off"
                />
              </div>

              {error && <p style={{ color: '#EF6B6B', fontSize: 13, marginBottom: 8 }}>⚠ {error}</p>}
                
              <button 
                 onClick={handleAddManual}
                 disabled={query.trim().length < 2 || addingId !== null}
                 style={{ 
                    width: '100%', padding: '12px', fontSize: 15, fontWeight: 700, borderRadius: 12,
                    background: query.trim().length < 2 ? 'rgba(255,255,255,0.05)' : 'linear-gradient(135deg, #E8873A, #D4A843)',
                    color: query.trim().length < 2 ? 'rgba(255,255,255,0.2)' : '#1A0A00',
                    border: 'none', cursor: query.trim().length < 2 ? 'not-allowed' : 'pointer',
                    transition: 'all 0.2s'
                 }}
              >
                  {addingId === 'manual' ? 'Adding...' : 'Add Song'}
              </button>
            </>
          )}
        </div>

        {/* My songs list */}
        {mySongs.length > 0 && (
          <div className="card" style={{ padding: 16 }}>
            <div className="ornament-divider" style={{ marginBottom: 12 }}>YOUR SONGS</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {mySongs.map(song => (
                <div key={song.id} className="song-result">
                  {song.album_art ? <img src={song.album_art} alt="" style={{ width: 40, height: 40, borderRadius: 8, objectFit: 'cover', flexShrink: 0 }} /> : <div style={{ width: 40, height: 40, borderRadius: 8, background: 'rgba(255,255,255,0.08)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18 }}>♫</div>}
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <p style={{ fontWeight: 600, fontSize: 13, color: '#fff', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{song.title}</p>
                    <p style={{ fontSize: 11, color: 'rgba(255,255,255,0.4)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{song.artist}</p>
                  </div>
                  <a
                    href={`https://www.youtube.com/results?search_query=${encodeURIComponent(song.title)}`}
                    target="_blank"
                    rel="noreferrer"
                    style={{
                      display: 'flex', alignItems: 'center', justifyContent: 'center', 
                      width: 28, height: 28, borderRadius: '50%', background: 'rgba(255,0,0,0.15)',
                      color: '#FF4444', textDecoration: 'none', transition: 'all 0.2s',
                    }}
                    onMouseOver={e => { e.currentTarget.style.background = '#FF0000'; e.currentTarget.style.color = '#FFF'; }}
                    onMouseOut={e => { e.currentTarget.style.background = 'rgba(255,0,0,0.15)'; e.currentTarget.style.color = '#FF4444'; }}
                    title="Play on YouTube"
                  >
                    ▶
                  </a>
                  <span style={{ fontSize: 14, color: '#6EE7B7', marginLeft: 4 }}>✓</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Error / start */}
        {error && !isFull && <p style={{ color: '#EF6B6B', fontSize: 13, textAlign: 'center' }}>⚠ {error}</p>}

        {isHost ? (
          <div style={{ paddingBottom: 24 }}>
            <button className="btn-solid" onClick={handleStart} disabled={!canStart || starting} style={{ opacity: canStart ? 1 : 0.4 }}>
              {starting ? <span className="loading-dots"><span/><span/><span/></span> : '🎮 Start Game'}
            </button>
            {!canStart && <p style={{ color: 'rgba(255,255,255,0.3)', fontSize: 12, textAlign: 'center', marginTop: 8 }}>
              {players.length < 2 ? 'Need at least 2 players' : `Need at least ${players.length} song${players.length > 1 ? 's' : ''} to start`}
            </p>}
          </div>
        ) : (
          <div style={{ textAlign: 'center', padding: '16px 0 24px', color: 'rgba(255,255,255,0.35)', fontSize: 14 }}>
            <div style={{ fontSize: 24, marginBottom: 8 }}>⏳</div>
            Waiting for the host to start...
          </div>
        )}
      </div>
    </div>
  );
}
