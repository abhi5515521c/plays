export type RoomStatus = 'lobby' | 'playing' | 'finished';

export interface Room {
  id: string;
  code: string;
  host_player_id: string | null;
  status: RoomStatus;
  current_round: number;
  total_rounds: number;
  songs_per_player: number;
  created_at: string;
  updated_at: string;
}

export interface Player {
  id: string;
  room_id: string;
  name: string;
  avatar: string;
  is_host: boolean;
  is_ready: boolean;
  score: number;
  songs_added: number;
  joined_at: string;
}

export interface Song {
  id: string;
  room_id: string;
  player_id: string;
  spotify_track_id: string;
  title: string;
  artist: string;
  album_art: string | null;
  preview_url: string;
  is_used: boolean;
  created_at: string;
}

export interface Round {
  id: string;
  room_id: string;
  song_id: string;
  round_number: number;
  started_at: string;
  ended_at: string | null;
  revealed_at: string | null;
  song?: Song;
}

export interface Vote {
  id: string;
  round_id: string;
  voter_player_id: string;
  guessed_player_id: string;
  is_correct: boolean;
  created_at: string;
}

export interface SpotifyTrack {
  id: string;
  name: string;
  artists: { name: string }[];
  album: {
    name: string;
    images: { url: string; width: number; height: number }[];
  };
  preview_url: string | null;
  duration_ms: number;
}

export interface GameState {
  room: Room | null;
  players: Player[];
  currentPlayer: Player | null;
  songs: Song[];
  currentRound: Round | null;
  votes: Vote[];
  phase: 'lobby' | 'playing' | 'voting' | 'reveal' | 'leaderboard';
}
