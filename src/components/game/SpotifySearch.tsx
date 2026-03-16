'use client';
import { useState, useCallback, useRef } from 'react';
import { SpotifyTrack } from '@/types/game';

interface SpotifySearchProps {
  onAddSong: (track: SpotifyTrack) => Promise<void>;
  addedCount: number;
  maxSongs: number;
  addedTrackIds: string[];
}

export function SpotifySearch({ onAddSong, addedCount, maxSongs, addedTrackIds }: SpotifySearchProps) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SpotifyTrack[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [addingId, setAddingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const search = useCallback(async (q: string) => {
    if (q.trim().length < 2) {
      setResults([]);
      return;
    }
    setIsSearching(true);
    setError(null);
    try {
      const res = await fetch(`/api/spotify/search?q=${encodeURIComponent(q)}`);
      const data = await res.json();
      setResults(data.tracks ?? []);
    } catch {
      setError('Search failed. Try again.');
    } finally {
      setIsSearching(false);
    }
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setQuery(val);
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => search(val), 500);
  };

  const handleAdd = async (track: SpotifyTrack) => {
    if (addedCount >= maxSongs) return;
    setAddingId(track.id);
    try {
      await onAddSong(track);
      setResults((prev) => prev.filter((t) => t.id !== track.id));
    } catch (err: any) {
      setError(err.message || 'Failed to add song');
    } finally {
      setAddingId(null);
    }
  };

  const isFull = addedCount >= maxSongs;

  return (
    <div className="w-full">
      <div className="flex items-center gap-2 mb-2">
        <h3 className="text-[#F7C948] font-bold text-base">🎵 Add Your Songs</h3>
        <span className={`ml-auto text-sm font-bold px-3 py-0.5 rounded-full ${isFull ? 'bg-green-500/20 text-green-400' : 'bg-white/10 text-white/60'}`}>
          {addedCount}/{maxSongs}
        </span>
      </div>

      {isFull ? (
        <div className="text-center py-6 rounded-2xl bg-green-500/10 border border-green-500/20">
          <p className="text-2xl mb-1">✅</p>
          <p className="text-green-400 font-semibold">All songs added!</p>
          <p className="text-white/40 text-sm">Wait for the host to start the game</p>
        </div>
      ) : (
        <>
          <div className="relative mb-3">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[#F7C948]/60 text-lg">🔍</span>
            <input
              type="search"
              value={query}
              onChange={handleChange}
              placeholder="Search songs, artists..."
              className="w-full bg-white/8 border border-[#F7C948]/20 rounded-xl pl-10 pr-4 py-3 text-white placeholder:text-white/30 focus:outline-none focus:border-[#FF6B35] focus:ring-1 focus:ring-[#FF6B35]/40 transition-all text-base"
              autoComplete="off"
              autoCorrect="off"
              spellCheck={false}
            />
            {isSearching && (
              <div className="absolute right-3 top-1/2 -translate-y-1/2">
                <div className="w-5 h-5 border-2 border-[#F7C948]/30 border-t-[#F7C948] rounded-full animate-spin" />
              </div>
            )}
          </div>

          {error && (
            <p className="text-red-400 text-sm mb-2 flex items-center gap-1">⚠️ {error}</p>
          )}

          {/* Search Results */}
          {results.length > 0 && (
            <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
              {results.map((track) => {
                const alreadyAdded = addedTrackIds.includes(track.id);
                const albumArt = track.album?.images?.[1]?.url || track.album?.images?.[0]?.url;

                return (
                  <div
                    key={track.id}
                    className="flex items-center gap-3 p-2.5 rounded-xl bg-white/5 border border-white/10 hover:bg-white/8 hover:border-[#F7C948]/20 transition-all"
                  >
                    {albumArt ? (
                      <img
                        src={albumArt}
                        alt={track.name}
                        className="w-12 h-12 rounded-lg object-cover flex-shrink-0"
                        loading="lazy"
                      />
                    ) : (
                      <div className="w-12 h-12 rounded-lg bg-white/10 flex items-center justify-center flex-shrink-0 text-xl">
                        🎵
                      </div>
                    )}

                    <div className="flex-1 min-w-0">
                      <p className="text-white font-medium text-sm truncate">{track.name}</p>
                      <p className="text-white/50 text-xs truncate">
                        {track.artists.map((a) => a.name).join(', ')}
                      </p>
                    </div>

                    <button
                      onClick={() => !alreadyAdded && handleAdd(track)}
                      disabled={alreadyAdded || addingId === track.id || isFull}
                      className={`flex-shrink-0 w-9 h-9 rounded-full flex items-center justify-center font-bold text-lg transition-all btn-press
                        ${alreadyAdded
                          ? 'bg-green-500/20 text-green-400 cursor-not-allowed'
                          : addingId === track.id
                          ? 'bg-white/10 cursor-wait'
                          : isFull
                          ? 'opacity-40 cursor-not-allowed bg-white/10'
                          : 'bg-gradient-to-br from-[#FF6B35] to-[#F7C948] text-white hover:scale-110 active:scale-95'
                        }`}
                    >
                      {alreadyAdded ? '✓' : addingId === track.id ? '…' : '+'}
                    </button>
                  </div>
                );
              })}
            </div>
          )}

          {query.length >= 2 && !isSearching && results.length === 0 && (
            <div className="text-center py-8 text-white/40">
              <p className="text-2xl mb-1">🎵</p>
              <p>No songs with preview found</p>
              <p className="text-xs mt-1">Try a different search</p>
            </div>
          )}

          {query.length === 0 && (
            <div className="text-center py-6 text-white/30 text-sm">
              <p className="text-3xl mb-2">🎶</p>
              <p>Search for your favourite tracks!</p>
              <p className="text-xs mt-1">Only tracks with previews are shown</p>
            </div>
          )}
        </>
      )}
    </div>
  );
}
