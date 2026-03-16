import { NextResponse } from 'next/server';
import { getDb } from '@/lib/localDb';

export const dynamic = 'force-dynamic'; // Never cache polling

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const roomId = searchParams.get('roomId');

    if (!roomId) {
      return NextResponse.json({ error: 'Missing roomId' }, { status: 400 });
    }

    const db = getDb();
    
    const room = db.rooms.find(r => r.id === roomId) || null;
    const players = db.players.filter(p => p.room_id === roomId);
    const songs = db.songs.filter(s => s.room_id === roomId);
    
    // The current round is the one matching current_round number
    const currentRound = room ? db.rounds.find(r => r.room_id === roomId && r.round_number === room.current_round) || null : null;
    const votes = currentRound ? db.votes.filter(v => v.round_id === currentRound.id) : [];

    return NextResponse.json({
      room,
      players,
      songs,
      currentRound,
      votes
    });
  } catch (error) {
    console.error('Sync error:', error);
    return NextResponse.json({ error: 'Failed to sync' }, { status: 500 });
  }
}
