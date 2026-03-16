import { NextResponse } from 'next/server';
import { getDb, saveDb } from '@/lib/localDb';
import { nanoid } from 'nanoid';

export async function POST(req: Request) {
  try {
    const { roomId, roundId, hostPlayerId } = await req.json();

    if (!roomId || !roundId || !hostPlayerId) {
      return NextResponse.json({ error: 'Missing requirements' }, { status: 400 });
    }

    const db = getDb();
    
    // Check room and host
    const room = db.rooms.find(r => r.id === roomId);
    if (!room) return NextResponse.json({ error: 'Room not found' }, { status: 404 });
    if (room.host_player_id !== hostPlayerId) return NextResponse.json({ error: 'Only host can reveal' }, { status: 403 });

    const round = db.rounds.find(r => r.id === roundId);
    if (!round) return NextResponse.json({ error: 'Round missing' }, { status: 404 });

    // Mark round end
    if (!round.ended_at) {
      round.ended_at = new Date().toISOString();
      round.revealed_at = new Date().toISOString();

      const song = db.songs.find(s => s.id === round.song_id);
      if (!song) return NextResponse.json({ error: 'Song missing' }, { status: 404 });

      // Score logic based on db.votes
      const roundVotes = db.votes.filter(v => v.round_id === roundId);
      const correctVotes = roundVotes.filter(v => v.is_correct);

      // Award 2 points per correct guess
      for (const vote of correctVotes) {
        const voter = db.players.find(p => p.id === vote.voter_player_id);
        if (voter) voter.score += 2;
      }

      // 3 bonus points if NOBODY guessed correctly
      if (correctVotes.length === 0) {
        const owner = db.players.find(p => p.id === song.player_id);
        if (owner) owner.score += 3;
      }
      
      const isLastRound = room.current_round >= room.total_rounds;

      if (!isLastRound) { // Create next round
          const unplayedSongs = db.songs.filter(s => s.room_id === roomId && !db.rounds.some(r => r.song_id === s.id && r.id !== roundId)); // Make sure not to exclude the current round if somehow it triggers twice
          
          if (unplayedSongs.length > 0) {
             room.current_round += 1;
             const nextRound = {
                id: nanoid(),
                room_id: roomId,
                song_id: unplayedSongs[0].id,
                round_number: room.current_round,
                started_at: new Date().toISOString(),
                ended_at: null,
                revealed_at: null,
             };
             db.rounds.push(nextRound);
          }
      } else if (isLastRound) {
          room.status = 'finished';
      }
    }

    room.updated_at = new Date().toISOString();
    saveDb(db);

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Reveal error:', error);
    return NextResponse.json({ error: 'Failed to reveal results' }, { status: 500 });
  }
}
