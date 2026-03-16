import fs from 'fs';
import path from 'path';
import { Room, Player, Song, Round, Vote } from '@/types/game';

interface DbSchema {
  rooms: Room[];
  players: Player[];
  songs: Song[];
  rounds: Round[];
  votes: Vote[];
}

const dbPath = path.join(process.cwd(), '.data', 'db.json');

export function getDb(): DbSchema {
  if (!fs.existsSync(dbPath)) {
    if (!fs.existsSync(path.dirname(dbPath))) {
      fs.mkdirSync(path.dirname(dbPath), { recursive: true });
    }
    const empty = { rooms: [], players: [], songs: [], rounds: [], votes: [] };
    fs.writeFileSync(dbPath, JSON.stringify(empty, null, 2));
    return empty;
  }
  try {
    return JSON.parse(fs.readFileSync(dbPath, 'utf8'));
  } catch {
    return { rooms: [], players: [], songs: [], rounds: [], votes: [] };
  }
}

export function saveDb(data: DbSchema) {
  fs.writeFileSync(dbPath, JSON.stringify(data, null, 2));
}
