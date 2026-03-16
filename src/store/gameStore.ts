'use client';
import { create } from 'zustand';
import { Player, Room, Song, Round, Vote } from '@/types/game';

interface GameStore {
  room: Room | null;
  players: Player[];
  currentPlayer: Player | null;
  songs: Song[];
  currentRound: Round | null;
  votes: Vote[];
  audioEnabled: boolean;
  isPlaying: boolean;
  phase: string;

  setRoom: (room: Room | null) => void;
  setPlayers: (players: Player[]) => void;
  setCurrentPlayer: (player: Player | null) => void;
  setSongs: (songs: Song[]) => void;
  setCurrentRound: (round: Round | null) => void;
  setVotes: (votes: Vote[]) => void;
  setAudioEnabled: (enabled: boolean) => void;
  setIsPlaying: (playing: boolean) => void;
  addPlayer: (player: Player) => void;
  updatePlayer: (player: Player) => void;
  addSong: (song: Song) => void;
  addVote: (vote: Vote) => void;
  syncState: (data: { room: Room | null, players: Player[], songs: Song[], currentRound: Round | null, votes: Vote[] }) => void;
  reset: () => void;
}

export const useGameStore = create<GameStore>((set) => ({
  room: null,
  players: [],
  currentPlayer: null,
  songs: [],
  currentRound: null,
  votes: [],
  audioEnabled: false,
  isPlaying: false,
  phase: 'lobby',

  setRoom: (room) => set({ room }),
  setPlayers: (players) => set({ players }),
  setCurrentPlayer: (player) => set({ currentPlayer: player }),
  setSongs: (songs) => set({ songs }),
  setCurrentRound: (round) => set({ currentRound: round }),
  setVotes: (votes) => set({ votes }),
  setAudioEnabled: (enabled) => set({ audioEnabled: enabled }),
  setIsPlaying: (playing) => set({ isPlaying: playing }),

  addPlayer: (player) =>
    set((state) => ({
      players: state.players.find((p) => p.id === player.id)
        ? state.players.map((p) => (p.id === player.id ? player : p))
        : [...state.players, player],
    })),

  updatePlayer: (player) =>
    set((state) => ({
      players: state.players.map((p) => (p.id === player.id ? player : p)),
      currentPlayer:
        state.currentPlayer?.id === player.id ? player : state.currentPlayer,
    })),

  addSong: (song) =>
    set((state) => ({
      songs: state.songs.find((s) => s.id === song.id)
        ? state.songs
        : [...state.songs, song],
    })),

  addVote: (vote) =>
    set((state) => ({
      votes: state.votes.find((v) => v.id === vote.id)
        ? state.votes
        : [...state.votes, vote],
    })),

  syncState: (data) =>
    set((state) => {
       const phase = data.room?.status === 'finished' 
           ? (state.phase === 'reveal' ? 'reveal' : 'leaderboard')
           : data.room?.status === 'playing' ? (data.currentRound?.revealed_at ? 'reveal' : 'playing') : 'lobby';
       return {
         ...data,
         phase: state.phase === 'force_leaderboard' ? 'leaderboard' : phase,
         currentPlayer: data.players.find(p => p.id === state.currentPlayer?.id) || state.currentPlayer
       };
    }),

  reset: () =>
    set({
      room: null,
      players: [],
      currentPlayer: null,
      songs: [],
      currentRound: null,
      votes: [],
      audioEnabled: false,
      isPlaying: false,
      phase: 'lobby',
    }),
}));
