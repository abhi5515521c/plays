import { NextResponse } from 'next/server';
import { getDb, saveDb } from '@/lib/localDb';
import { nanoid } from 'nanoid';

export async function POST(req: Request) {
  try {
    const { roundId, voterId, guessedPlayerId } = await req.json();

    if (!roundId || !voterId || !guessedPlayerId) {
      return NextResponse.json({ error: 'Missing req details' }, { status: 400 });
    }

    if (voterId === guessedPlayerId) {
      return NextResponse.json({ error: 'You cannot vote for yourself' }, { status: 400 });
    }

    const db = getDb();
    
    const round = db.rounds.find(r => r.id === roundId);
    if (!round) return NextResponse.json({ error: 'Round not found' }, { status: 404 });
    if (round.revealed_at) return NextResponse.json({ error: 'Round already revealed' }, { status: 400 });

    const existingVote = db.votes.find(v => v.round_id === roundId && v.voter_player_id === voterId);
    if (existingVote) return NextResponse.json({ error: 'You already voted this round' }, { status: 400 });

    const song = db.songs.find(s => s.id === round.song_id);
    if (!song) return NextResponse.json({ error: 'Song missing' }, { status: 404 });

    const isCorrect = song.player_id === guessedPlayerId;

    const vote = {
      id: nanoid(),
      round_id: roundId,
      voter_player_id: voterId,
      guessed_player_id: guessedPlayerId,
      is_correct: isCorrect,
      created_at: new Date().toISOString()
    };

    db.votes.push(vote);
    saveDb(db);

    return NextResponse.json({ success: true, vote });
  } catch (error) {
    console.error('Vote error:', error);
    return NextResponse.json({ error: 'Failed to submit vote' }, { status: 500 });
  }
}
