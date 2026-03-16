'use client';
import { useGameStore } from '@/store/gameStore';

interface LeaderboardScreenProps { onPlayAgain: () => void; }

const MEDALS = ['🥇', '🥈', '🥉'];

export function LeaderboardScreen({ onPlayAgain }: LeaderboardScreenProps) {
  const { players } = useGameStore();
  const sorted = [...players].sort((a, b) => b.score - a.score);
  const winner = sorted[0];

  return (
    <div className="min-h-dvh flex flex-col" style={{ position: 'relative', zIndex: 1 }}>
      {/* bg rings */}
      <div className="mandala-bg-ring" style={{ width: 320, height: 320, top: 20, opacity: 0.3 }} />
      <div className="mandala-bg-ring" style={{ width: 200, height: 200, top: 80, opacity: 0.2 }} />

      <div style={{ flex: 1, overflowY: 'auto', padding: '40px 20px 120px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 24 }}>

        {/* Title */}
        <div className="fade-up-1" style={{ textAlign: 'center' }}>
          <div className="label-caps" style={{ marginBottom: 8 }}>Game Over</div>
          <h1 className="title-display" style={{ fontSize: 36 }}>Leaderboard</h1>
        </div>

        {/* Winner card */}
        {winner && (
          <div className="card-glow fade-up-2" style={{ width: '100%', padding: '28px 20px', textAlign: 'center', borderColor: 'rgba(212,168,67,0.4)', background: 'rgba(212,168,67,0.07)' }}>
            <div style={{ fontSize: 32, marginBottom: 12 }}>👑</div>
            <div className="avatar-ring" style={{ width: 72, height: 72, margin: '0 auto 14px' }}>
              <div className="avatar-ring-inner" style={{ width: 62, height: 62, fontSize: 30 }}>{winner.avatar}</div>
            </div>
            <h2 style={{ fontFamily: 'Cinzel, serif', fontSize: 26, fontWeight: 700, color: '#fff', marginBottom: 6 }}>{winner.name}</h2>
            <div style={{ fontFamily: 'Cinzel, serif', fontSize: 32, fontWeight: 700, color: 'var(--marigold)' }}>{winner.score}</div>
            <div style={{ color: 'rgba(255,255,255,0.35)', fontSize: 13 }}>points</div>
          </div>
        )}

        {/* Leaderboard rows */}
        <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: 10 }}>
          {sorted.map((player, i) => (
            <div
              key={player.id}
              className={`lb-row fade-up-${Math.min(i + 3, 4)}`}
              style={i === 0 ? { borderColor: 'rgba(212,168,67,0.35)', background: 'rgba(212,168,67,0.07)' } : {}}
            >
              <div style={{ width: 32, textAlign: 'center', fontSize: i < 3 ? 22 : 16, color: i >= 3 ? 'rgba(255,255,255,0.3)' : undefined, fontWeight: 700 }}>
                {MEDALS[i] ?? `#${i + 1}`}
              </div>
              <div className="avatar-ring" style={{ width: 44, height: 44, flexShrink: 0 }}>
                <div className="avatar-ring-inner" style={{ width: 36, height: 36, fontSize: 18 }}>{player.avatar}</div>
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <p style={{ fontWeight: 600, fontSize: 15, color: '#fff' }}>
                  {player.name}
                  {player.is_host && <span style={{ marginLeft: 6, fontSize: 10, color: 'var(--marigold)', verticalAlign: 'middle' }}>HOST</span>}
                </p>
                <p style={{ color: 'rgba(255,255,255,0.3)', fontSize: 12 }}>{player.songs_added} songs</p>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontFamily: 'Cinzel, serif', fontWeight: 700, fontSize: 22, color: i === 0 ? 'var(--marigold)' : '#fff' }}>{player.score}</div>
                <div style={{ color: 'rgba(255,255,255,0.25)', fontSize: 11 }}>pts</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Actions */}
      <div style={{ position: 'fixed', bottom: 0, left: 0, right: 0, padding: '16px 20px', gap: 10, display: 'flex', flexDirection: 'column', background: 'linear-gradient(to top, #0D0B1A 70%, transparent)' }}>
        <button className="btn-solid" onClick={onPlayAgain}>🎉 Play Again</button>
        <button className="btn-primary" onClick={() => window.location.href = '/'}>← Back to Home</button>
      </div>
    </div>
  );
}
