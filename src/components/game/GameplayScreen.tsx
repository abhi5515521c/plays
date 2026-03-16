'use client';
import { useEffect, useState } from 'react';
import { useGameStore } from '@/store/gameStore';
import { Song } from '@/types/game';


interface GameplayScreenProps { onReveal: () => void; }

export function GameplayScreen({ onReveal }: GameplayScreenProps) {
  const { room, players, currentPlayer, currentRound, votes, songs } = useGameStore();
  const [songData, setSongData] = useState<Song | null>(null);
  const [hasVoted, setHasVoted] = useState(false);
  const [votingFor, setVotingFor] = useState<string | null>(null);
  const [revealing, setRevealing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [timeLeft, setTimeLeft] = useState(30);

  const isHost = currentPlayer?.is_host ?? false;
  const roundNumber = room?.current_round ?? 1;
  const totalRounds = room?.total_rounds ?? 0;
  const roundVotes = votes.filter(v => v.round_id === currentRound?.id);
  const votablePlayers = players.filter(p => p.id !== currentPlayer?.id);

  // Load song
  useEffect(() => {
    if (!currentRound?.song_id) return;
    setSongData(songs.find(s => s.id === currentRound.song_id) || null);
    setHasVoted(false); setVotingFor(null); setError(null); setTimeLeft(30);
  }, [currentRound?.id, currentRound?.song_id, songs]);

  // Check my vote
  useEffect(() => {
    if (!currentPlayer) return;
    const my = votes.find(v => v.voter_player_id === currentPlayer.id && v.round_id === currentRound?.id);
    if (my) { setHasVoted(true); setVotingFor(my.guessed_player_id); }
  }, [votes, currentPlayer?.id, currentRound?.id]);

  // Countdown
  useEffect(() => {
    setTimeLeft(30);
    const t = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          clearInterval(t);
          if (isHost) handleReveal();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(t);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentRound?.id]);

  const handleVote = async (pid: string) => {
    if (!currentRound || !currentPlayer || hasVoted) return;
    if (pid === currentPlayer.id) return;
    setVotingFor(pid); setError(null);
    const res = await fetch('/api/game/vote', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ roundId: currentRound.id, voterId: currentPlayer.id, guessedPlayerId: pid }),
    });
    const data = await res.json();
    if (!res.ok) { setError(data.error); setVotingFor(null); }
    else setHasVoted(true);
  };

  const handleReveal = async () => {
    if (!currentRound || !currentPlayer || !room || revealing) return;
    setRevealing(true);
    const res = await fetch('/api/game/reveal', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ roomId: room.id, roundId: currentRound.id, hostPlayerId: currentPlayer.id }),
    });
    if (!res.ok) setRevealing(false);
    else onReveal();
  };

  const eligibleVoters = players.filter(p => songData && p.id !== songData.player_id);
  const votedCount = roundVotes.length;
  const timerColor = timeLeft <= 10 ? '#E8873A' : 'var(--marigold)';

  return (
    <div className="min-h-dvh flex flex-col" style={{ position: 'relative', zIndex: 1 }}>
      {/* Header row */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '16px 20px', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
        <div>
          <div className="label-caps">Round</div>
          <div style={{ fontFamily: 'Cinzel, serif', fontWeight: 700, fontSize: 26, color: 'var(--marigold)', lineHeight: 1 }}>
            {roundNumber}<span style={{ color: 'rgba(255,255,255,0.2)', fontSize: 15, fontFamily: 'Outfit, sans-serif', fontWeight: 400 }}> / {totalRounds}</span>
          </div>
        </div>

        {/* Circular countdown */}
        <div style={{ position: 'relative', width: 64, height: 64 }}>
          <svg width={64} height={64} style={{ transform: 'rotate(-90deg)' }}>
            <circle cx={32} cy={32} r={27} fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth={4} />
            <circle cx={32} cy={32} r={27} fill="none" stroke={timerColor} strokeWidth={4} strokeLinecap="round"
              strokeDasharray={2 * Math.PI * 27}
              strokeDashoffset={(1 - timeLeft / 30) * 2 * Math.PI * 27}
              style={{ transition: 'stroke-dashoffset 0.9s linear, stroke 0.3s' }}
            />
          </svg>
          <span style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: 20, color: timerColor, fontVariantNumeric: 'tabular-nums' }}>
            {timeLeft}
          </span>
        </div>

        <div style={{ textAlign: 'right' }}>
          <div className="label-caps">Votes</div>
          <div style={{ fontFamily: 'Cinzel, serif', fontWeight: 700, fontSize: 26, color: 'var(--marigold)', lineHeight: 1 }}>
            {votedCount}<span style={{ color: 'rgba(255,255,255,0.2)', fontSize: 15, fontFamily: 'Outfit, sans-serif', fontWeight: 400 }}>/{eligibleVoters.length}</span>
          </div>
        </div>
      </div>

      <div style={{ flex: 1, overflowY: 'auto' }}>
        {/* Song display */}
        {songData && (
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '24px 20px 16px', gap: 16 }}>
            <div style={{ position: 'relative' }}>
              {songData.album_art ? (
                <img src={songData.album_art} alt="Album" style={{
                  width: 180, height: 180, borderRadius: 24, objectFit: 'cover',
                  boxShadow: '0 0 60px rgba(232,135,58,0.2), 0 20px 60px rgba(0,0,0,0.6)'
                }} />
              ) : (
                <div style={{ width: 180, height: 180, borderRadius: 24, background: 'linear-gradient(135deg, rgba(232,135,58,0.3), rgba(194,24,91,0.2))', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 60 }}>♫</div>
              )}
              <div style={{
                position: 'absolute', bottom: -14, left: '50%', transform: 'translateX(-50%)',
                background: '#1A1530', border: '1px solid rgba(200,160,60,0.3)', borderRadius: 20,
                padding: '4px 14px', whiteSpace: 'nowrap'
              }}>
                <span className="label-caps" style={{ fontSize: 10 }}>Guess Whose Song?</span>
              </div>
            </div>

            <div style={{ textAlign: 'center', marginTop: 8 }}>
              <h2 style={{ fontWeight: 700, fontSize: 20, color: '#fff', lineHeight: 1.3 }}>{songData.title}</h2>
              <p style={{ color: 'rgba(255,255,255,0.45)', fontSize: 14, marginTop: 4 }}>{songData.artist}</p>
            </div>
          </div>
        )}

        {/* YouTube Link */}
        {songData && (
          <div style={{ padding: '0 20px 10px' }}>
            <a
              href={`https://www.youtube.com/results?search_query=${encodeURIComponent(songData.title)}`}
              target="_blank"
              rel="noreferrer"
              style={{
                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10,
                padding: '12px 20px', borderRadius: 12, background: 'linear-gradient(135deg, #FF0000, #CC0000)',
                color: '#fff', fontWeight: 700, fontSize: 16, textDecoration: 'none',
                boxShadow: '0 4px 16px rgba(255,0,0,0.3)', transition: 'transform 0.2s'
              }}
              onMouseOver={e => e.currentTarget.style.transform = 'scale(1.02)'}
              onMouseOut={e => e.currentTarget.style.transform = 'scale(1)'}
            >
              <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
                <path d="M19.615 3.184c-3.604-.246-11.631-.245-15.23 0-3.897.266-4.356 2.62-4.385 8.816.029 6.185.484 8.549 4.385 8.816 3.6.245 11.626.246 15.23 0 3.897-.266 4.356-2.62 4.385-8.816-.029-6.185-.484-8.549-4.385-8.816zm-10.615 12.816v-8l8 3.993-8 4.007z"/>
              </svg>
              Search on YouTube
            </a>
          </div>
        )}

        {/* Divider */}
        <div className="star-divider" style={{ margin: '0 20px 16px', color: 'rgba(200,160,60,0.4)' }}>
          <span style={{ fontSize: 14 }}>★</span>
        </div>

        {/* Vote grid */}
        <div style={{ padding: '0 20px' }}>
          <p style={{ textAlign: 'center', fontSize: 13, color: 'rgba(255,255,255,0.45)', marginBottom: 14, letterSpacing: '0.05em' }}>
            {hasVoted ? '✅ Vote submitted — waiting for others...' : '🎯 Who added this song?'}
          </p>
          {error && <p style={{ color: '#EF6B6B', fontSize: 13, textAlign: 'center', marginBottom: 10 }}>⚠ {error}</p>}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 12 }}>
            {votablePlayers.map(player => {
              const isSelected = votingFor === player.id;
              const othersVoted = roundVotes.filter(v => v.guessed_player_id === player.id).length;
              return (
                <button
                  key={player.id}
                  className={`vote-card ${isSelected ? 'selected' : ''} ${hasVoted ? 'voted' : ''}`}
                  onClick={() => handleVote(player.id)}
                  disabled={hasVoted}
                  style={{ cursor: hasVoted ? 'not-allowed' : 'pointer', border: isSelected ? '1.5px solid var(--marigold)' : '1.5px solid rgba(200,160,60,0.15)', background: isSelected ? 'rgba(212,168,67,0.1)' : 'rgba(255,255,255,0.03)' }}
                >
                  <div className="avatar-ring" style={{ width: 52, height: 52 }}>
                    <div className="avatar-ring-inner" style={{ width: 44, height: 44, fontSize: 22 }}>{player.avatar}</div>
                  </div>
                  <span style={{ fontWeight: 600, fontSize: 14, color: isSelected ? 'var(--marigold)' : '#fff' }}>{player.name}</span>
                  {othersVoted > 0 && <span style={{ fontSize: 11, color: 'rgba(200,160,60,0.6)' }}>{othersVoted} vote{othersVoted > 1 ? 's' : ''}</span>}
                  {isSelected && <span style={{ fontSize: 16, color: 'var(--marigold)' }}>✓</span>}
                </button>
              );
            })}
          </div>
        </div>

        {/* Host reveal */}
        {isHost && (
          <div style={{ padding: '20px 20px 32px' }}>
            <button className="btn-primary" onClick={handleReveal} disabled={revealing}>
              {revealing ? <span className="loading-dots"><span/><span/><span/></span> : '🎭 Reveal Now'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
