import { NextResponse } from 'next/server';
import { getRandomAvatar } from '@/lib/utils';
import { nanoid } from 'nanoid';
import { getDb, saveDb } from '@/lib/localDb';

export async function POST(req: Request) {
  try {
    const { code, playerName } = await req.json();

    if (!code || !playerName) {
      return NextResponse.json({ error: 'Missing code or name' }, { status: 400 });
    }

    const db = getDb();
    const room = db.rooms.find(r => r.code.toUpperCase() === code.toUpperCase());

    if (!room) {
      return NextResponse.json({ error: 'Room not found' }, { status: 404 });
    }

    if (room.status !== 'lobby') {
      return NextResponse.json({ error: 'Game has already started' }, { status: 400 });
    }

    const currentPlayers = db.players.filter(p => p.room_id === room.id);

    if (currentPlayers.some(p => p.name.toLowerCase() === playerName.toLowerCase())) {
      return NextResponse.json({ error: 'Name already taken in this room' }, { status: 400 });
    }

    if (currentPlayers.length >= 10) {
      return NextResponse.json({ error: 'Room is full' }, { status: 400 });
    }

    const player = {
      id: nanoid(),
      room_id: room.id,
      name: playerName.trim(),
      avatar: getRandomAvatar(),
      is_host: false,
      is_ready: true,
      score: 0,
      songs_added: 0,
      joined_at: new Date().toISOString()
    };

    db.players.push(player);
    saveDb(db);

    return NextResponse.json({ room, player });
  } catch (error) {
    console.error('Join room error:', error);
    return NextResponse.json({ error: 'Failed to join room' }, { status: 500 });
  }
}
