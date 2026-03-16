'use client';
import { useEffect, useRef } from 'react';
import { useGameStore } from '@/store/gameStore';
import { Song, Vote } from '@/types/game';

const COLORS = ['#E8873A', '#D4A843', '#C2185B', '#00897B', '#1B4FD8', '#9C27B0'];

function spawnConfetti() {
  if (typeof window === 'undefined') return;
  for (let i = 0; i < 40; i++) {
    const el = document.createElement('div');
    el.className = 'confetti-p';
    el.style.left = `${Math.random() * 100}vw`;
    el.style.top = `${-20 - Math.random() * 30}px`;
    el.style.width = `${5 + Math.random() * 7}px`;
    el.style.height = `${5 + Math.random() * 7}px`;
    el.style.borderRadius = Math.random() > 0.5 ? '50%' : '2px';
    el.style.background = COLORS[Math.floor(Math.random() * COLORS.length)];
    el.style.animationDuration = `${1.8 + Math.random() * 2}s`;
    el.style.animationDelay = `${Math.random() * 0.6}s`;
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 4000);
  }
}

interface RevealScreenProps {
  onNext: () => void;
}

export function RevealScreen({ onNext }: RevealScreenProps) {
  const { room, players, currentRound, songs, votes } = useGameStore();
  const didConfetti = useRef(false);

  const revealedSong = songs.find(s => s.id === currentRound?.song_id) || null;
  const isLastRound = room ? room.current_round >= room.total_rounds : false;
  
  const owner = players.find(p => p.id === revealedSong?.player_id);
  const roundVotes = votes.filter(v => v.round_id === currentRound?.id);
  const correctVoters = roundVotes.filter(v => v.is_correct).map(v => players.find(p => p.id === v.voter_player_id)).filter(Boolean);
  const wrongVotes = roundVotes.filter(v => !v.is_correct);
  const noneGuessed = correctVoters.length === 0;

  useEffect(() => {
    if (!didConfetti.current) {
      didConfetti.current = true;
      setTimeout(spawnConfetti, 300);
    }
  }, []);

  return (
    <div className="min-h-dvh flex flex-col" style={{ position: 'relative', zIndex: 1 }}>
      {/* bg rings */}
      <div className="mandala-bg-ring" style={{ width: 340, height: 340, top: 40, opacity: 0.25 }} />

      <div style={{ flex: 1, overflowY: 'auto', padding: '40px 20px 120px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 24 }}>

        {/* Label */}
        <div className="label-caps holi-reveal" style={{ animationDelay: '0s' }}>It was...</div>

        {/* Owner reveal */}
        {owner && (
          <div className="holi-reveal" style={{ animationDelay: '0.1s', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14 }}>
            <div style={{ position: 'relative' }}>
              <div className="avatar-ring" style={{ width: 88, height: 88 }}>
                <div className="avatar-ring-inner" style={{ width: 76, height: 76, fontSize: 38 }}>{owner.avatar}</div>
              </div>
              <div style={{ position: 'absolute', top: -16, left: '50%', transform: 'translateX(-50%)', fontSize: 28 }}>👑</div>
            </div>
            <h1 style={{
              fontFamily: 'Cinzel, serif', fontSize: 32, fontWeight: 700, color: '#fff',
              textShadow: '0 0 40px rgba(232,135,58,0.6)'
            }}>{owner.name}!</h1>
          </div>
        )}

        {/* Song card */}
        {revealedSong && (
          <div className="card holi-reveal" style={{ width: '100%', padding: '14px 16px', display: 'flex', alignItems: 'center', gap: 14, animationDelay: '0.2s' }}>
            {revealedSong.album_art ? (
              <img src={revealedSong.album_art} alt="" style={{ width: 60, height: 60, borderRadius: 10, objectFit: 'cover', flexShrink: 0 }} />
            ) : (
              <div style={{ width: 60, height: 60, borderRadius: 10, background: 'rgba(232,135,58,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 28, flexShrink: 0 }}>♫</div>
            )}
            <div style={{ flex: 1, minWidth: 0 }}>
              <p style={{ fontWeight: 700, fontSize: 15, color: '#fff', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{revealedSong.title}</p>
              <p style={{ color: 'rgba(255,255,255,0.4)', fontSize: 13, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{revealedSong.artist}</p>
            </div>
          </div>
        )}

        <div className="star-divider holi-reveal" style={{ width: '100%', animationDelay: '0.25s', color: 'rgba(200,160,60,0.4)' }}>
          <span style={{ fontSize: 14 }}>★</span>
        </div>

        {/* Score card */}
        {noneGuessed ? (
          <div className="card holi-reveal" style={{ width: '100%', padding: 20, textAlign: 'center', animationDelay: '0.3s', borderColor: 'rgba(212,168,67,0.3)', background: 'rgba(212,168,67,0.06)' }}>
            <div style={{ fontSize: 36, marginBottom: 10 }}>🤭</div>
            <p style={{ color: 'var(--marigold)', fontWeight: 700, fontSize: 18 }}>Nobody guessed it!</p>
            <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: 14, marginTop: 6 }}>
              <strong style={{ color: '#fff' }}>{owner?.name}</strong> earns <strong style={{ color: 'var(--marigold)' }}>+3 bonus points!</strong>
            </p>
          </div>
        ) : (
          <div className="card holi-reveal" style={{ width: '100%', padding: 20, animationDelay: '0.3s', borderColor: 'rgba(110,231,183,0.25)', background: 'rgba(110,231,183,0.05)' }}>
            <p style={{ color: '#6EE7B7', fontWeight: 700, textAlign: 'center', marginBottom: 14, fontSize: 15 }}>
              🎉 {correctVoters.length} got it right — +2 pts each!
            </p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, justifyContent: 'center' }}>
              {correctVoters.map(p => (
                <div key={p!.id} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span style={{ fontSize: 22 }}>{p!.avatar}</span>
                  <span style={{ color: '#fff', fontSize: 14, fontWeight: 600 }}>{p!.name}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Wrong guesses */}
        {wrongVotes.length > 0 && (
          <div className="holi-reveal" style={{ width: '100%', animationDelay: '0.35s' }}>
            <p style={{ color: 'rgba(255,255,255,0.3)', fontSize: 12, textAlign: 'center', marginBottom: 8, letterSpacing: '0.1em', textTransform: 'uppercase' }}>Wrong guesses</p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, justifyContent: 'center' }}>
              {wrongVotes.map(v => {
                const voter = players.find(p => p.id === v.voter_player_id);
                const guessed = players.find(p => p.id === v.guessed_player_id);
                return voter && guessed ? (
                  <span key={v.id} style={{ fontSize: 12, padding: '5px 12px', borderRadius: 20, background: 'rgba(255,255,255,0.05)', color: 'rgba(255,255,255,0.4)', border: '1px solid rgba(255,255,255,0.08)' }}>
                    {voter.name} → {guessed.name}
                  </span>
                ) : null;
              })}
            </div>
          </div>
        )}
      </div>

      {/* Next button */}
      <div style={{ position: 'fixed', bottom: 0, left: 0, right: 0, padding: '16px 20px', background: 'linear-gradient(to top, #0D0B1A 70%, transparent)' }}>
        <button className="btn-solid" onClick={onNext}>
          {isLastRound ? '🏆 See Final Scores!' : '→ Next Round'}
        </button>
      </div>
    </div>
  );
}
