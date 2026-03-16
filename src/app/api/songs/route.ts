import { NextResponse } from 'next/server';
import { getDb, saveDb } from '@/lib/localDb';
import { nanoid } from 'nanoid';

export async function POST(req: Request) {
  try {
    const { roomId, playerId, trackName } = await req.json();

    if (!roomId || !playerId || !trackName) {
      return NextResponse.json({ error: 'Invalid song name' }, { status: 400 });
    }

    const db = getDb();
    
    // Check room and player limits
    const room = db.rooms.find(r => r.id === roomId);
    if (!room) return NextResponse.json({ error: 'Room not found' }, { status: 404 });
    if (room.status !== 'lobby') return NextResponse.json({ error: 'Game already started' }, { status: 400 });

    const existingSongs = db.songs.filter(s => s.player_id === playerId);
    if (existingSongs.length >= room.songs_per_player) {
      return NextResponse.json({ error: 'You have added the maximum number of songs' }, { status: 400 });
    }

    // Check duplicate
    const duplicate = db.songs.find(s => s.room_id === roomId && s.title.toLowerCase() === trackName.toLowerCase());
    if (duplicate) {
      return NextResponse.json({ error: 'Someone already added this exact track!' }, { status: 400 });
    }

    // Insert song
    const song = {
      id: nanoid(),
      room_id: roomId,
      player_id: playerId,
      spotify_track_id: nanoid(),
      title: trackName,
      artist: 'Unknown',
      album_art: null,
      preview_url: '',
      is_used: false,
      created_at: new Date().toISOString()
    };
    
    db.songs.push(song);
    
    // Update player
    const player = db.players.find(p => p.id === playerId);
    if (player) {
      player.songs_added += 1;
    }

    saveDb(db);

    return NextResponse.json({ song });
  } catch (error) {
    console.error('Add song error:', error);
    return NextResponse.json({ error: 'Failed to add song' }, { status: 500 });
  }
}
