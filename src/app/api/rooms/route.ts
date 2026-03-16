import { NextResponse } from 'next/server';
import { generateRoomCode, getRandomAvatar } from '@/lib/utils';
import { nanoid } from 'nanoid';
import { getDb, saveDb } from '@/lib/localDb';

export async function POST(req: Request) {
  try {
    const { hostName } = await req.json();
    if (!hostName) return NextResponse.json({ error: 'Name required' }, { status: 400 });

    const db = getDb();
    
    // Create new room
    const room = {
      id: nanoid(),
      code: generateRoomCode(),
      host_player_id: null as string | null,
      status: 'lobby' as const,
      current_round: 1,
      total_rounds: 0,
      songs_per_player: 3,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    // Create host player
    const player = {
      id: nanoid(),
      room_id: room.id,
      name: hostName.trim(),
      avatar: getRandomAvatar(),
      is_host: true,
      is_ready: true,
      score: 0,
      songs_added: 0,
      joined_at: new Date().toISOString()
    };
    
    room.host_player_id = player.id;

    db.rooms.push(room);
    db.players.push(player);
    saveDb(db);

    return NextResponse.json({ room, player });
  } catch (error: any) {
    console.error('Create room error:', error);
    return NextResponse.json(
      { error: error?.message || 'Failed to create room' },
      { status: 500 }
    );
  }
}
