import { NextResponse } from 'next/server';
import { shuffle } from '@/lib/utils';
import { getDb, saveDb } from '@/lib/localDb';
import { nanoid } from 'nanoid';

export async function POST(req: Request) {
  try {
    const { roomId, hostPlayerId } = await req.json();

    if (!roomId || !hostPlayerId) {
      return NextResponse.json({ error: 'Missing req' }, { status: 400 });
    }

    const db = getDb();
    const room = db.rooms.find(r => r.id === roomId);
    if (!room) return NextResponse.json({ error: 'Room not found' }, { status: 404 });

    if (room.host_player_id !== hostPlayerId) {
      return NextResponse.json({ error: 'Only host can start game' }, { status: 403 });
    }

    if (room.status !== 'lobby') {
      return NextResponse.json({ error: 'Game already started' }, { status: 400 });
    }

    const roomSongs = db.songs.filter(s => s.room_id === roomId);
    const roomPlayers = db.players.filter(p => p.room_id === roomId);

    if (roomSongs.length < roomPlayers.length || roomPlayers.length < 2) {
      return NextResponse.json({ error: 'Not enough players or songs' }, { status: 400 });
    }

    // Assign round numbers to shuffled songs
    const shuffledSongs = shuffle([...roomSongs]);
    for (let i = 0; i < shuffledSongs.length; i++) {
        const dbSong = db.songs.find(s => s.id === shuffledSongs[i].id);
        if (dbSong) dbSong.is_used = true;
    }

    room.status = 'playing';
    room.total_rounds = shuffledSongs.length;
    room.current_round = 1;
    room.updated_at = new Date().toISOString();

    const round = {
      id: nanoid(),
      room_id: roomId,
      song_id: shuffledSongs[0].id,
      round_number: 1,
      started_at: new Date().toISOString(),
      ended_at: null,
      revealed_at: null,
    };

    db.rounds.push(round);
    saveDb(db);

    return NextResponse.json({ success: true, round });
  } catch (error) {
    console.error('Start game error:', error);
    return NextResponse.json({ error: 'Failed to start game' }, { status: 500 });
  }
}
