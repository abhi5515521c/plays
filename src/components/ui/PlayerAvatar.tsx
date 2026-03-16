'use client';

interface PlayerAvatarProps {
  avatar: string;
  name: string;
  size?: 'sm' | 'md' | 'lg';
  score?: number;
  isHost?: boolean;
}

const sizeMap = {
  sm: { outer: 40, inner: 32, emoji: 'text-base', ring: 2 },
  md: { outer: 56, inner: 44, emoji: 'text-2xl', ring: 3 },
  lg: { outer: 80, inner: 64, emoji: 'text-4xl', ring: 4 },
};

export function PlayerAvatar({ avatar, name, size = 'md', score, isHost }: PlayerAvatarProps) {
  const s = sizeMap[size];

  return (
    <div className="flex flex-col items-center gap-1.5">
      <div
        className="mandala-avatar"
        style={{ width: s.outer, height: s.outer }}
      >
        <div
          className="mandala-avatar-inner"
          style={{ width: s.inner, height: s.inner, padding: s.ring }}
        >
          <span className={s.emoji} role="img" aria-label={name}>
            {avatar}
          </span>
        </div>
      </div>
      <div className="text-center">
        <p className="text-white font-medium text-sm truncate max-w-[80px]">
          {name}
          {isHost && <span className="ml-1 text-[10px] text-[#F7C948]">♛</span>}
        </p>
        {score !== undefined && (
          <p className="text-[#F7C948] text-xs font-bold">{score} pts</p>
        )}
      </div>
    </div>
  );
}
