# 🎵 Play My Playlist

> A festive Indian-themed multiplayer party music guessing game. Add songs, guess who added them, earn points!

## ⚡ Quick Start (Same Day Deploy)

### Prerequisites
- Node.js 18+
- [Supabase](https://supabase.com) account (free)
- [Spotify Developer](https://developer.spotify.com/dashboard) account (free)
- [Vercel](https://vercel.com) account (free)

---

## 🗄️ Step 1: Set Up Supabase

1. Go to [supabase.com](https://supabase.com) → Create a new project
2. Go to **SQL Editor** → New Query
3. Paste the entire contents of `supabase/schema.sql` and run it
4. Go to **Project Settings → API** and copy:
   - `Project URL` → `NEXT_PUBLIC_SUPABASE_URL`
   - `anon / public` key → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `service_role` key → `SUPABASE_SERVICE_ROLE_KEY`

---

## 🎵 Step 2: Set Up Spotify API

1. Go to [developer.spotify.com/dashboard](https://developer.spotify.com/dashboard)
2. Create a new app (any name/description, Redirect URI: `http://localhost:3000`)
3. Copy:
   - `Client ID` → `SPOTIFY_CLIENT_ID`
   - `Client Secret` → `SPOTIFY_CLIENT_SECRET`

---

## 🔧 Step 3: Local Development

```bash
# Clone and install
npm install

# Create .env.local
cp .env.local .env.local  # already exists, just fill in the values

# Fill in your values in .env.local:
NEXT_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJh...
SUPABASE_SERVICE_ROLE_KEY=eyJh...
SPOTIFY_CLIENT_ID=your_client_id
SPOTIFY_CLIENT_SECRET=your_client_secret

# Run locally
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) on your phone (via local network IP) or browser.

---

## 🚀 Step 4: Deploy to Vercel

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel

# Follow prompts, then add environment variables in Vercel dashboard:
# Project → Settings → Environment Variables
```

Or deploy via GitHub:
1. Push to GitHub
2. Import repo on [vercel.com](https://vercel.com)
3. Add all 5 environment variables
4. Deploy!

---

## 📁 Project Structure

```
src/
├── app/
│   ├── page.tsx              # Landing page
│   ├── join/page.tsx         # Join room page (shareable link)
│   ├── room/[roomId]/page.tsx # Main game orchestrator
│   ├── layout.tsx
│   ├── globals.css           # Indian party theme CSS
│   └── api/
│       ├── rooms/route.ts          # POST: Create room
│       ├── rooms/join/route.ts     # POST: Join room
│       ├── spotify/search/route.ts # GET: Search tracks
│       ├── songs/route.ts          # POST: Add song
│       └── game/
│           ├── start/route.ts  # POST: Start game
│           ├── vote/route.ts   # POST: Submit vote
│           └── reveal/route.ts # POST: Reveal + next round
├── components/
│   ├── ui/
│   │   ├── Button.tsx
│   │   ├── Input.tsx
│   │   ├── PlayerAvatar.tsx    # Mandala avatar frame
│   │   ├── CountdownTimer.tsx  # SVG countdown ring
│   │   └── AudioPlayer.tsx     # Mobile-safe audio with tap-to-enable
│   └── game/
│       ├── SpotifySearch.tsx   # Debounced search + add flow
│       ├── LobbyScreen.tsx     # Waiting room + song submission
│       ├── GameplayScreen.tsx  # Playing + voting phase
│       ├── RevealScreen.tsx    # Reveal + scoring
│       └── LeaderboardScreen.tsx
├── lib/
│   ├── supabase.ts       # Browser client
│   ├── supabase-admin.ts # Server-side client
│   ├── spotify.ts        # Server-side Spotify API
│   └── utils.ts
├── store/
│   └── gameStore.ts      # Zustand global state
└── types/
    └── game.ts           # All TypeScript types
```

---

## 🎮 Game Flow

```
Landing → Create Room (host) or Join Room (players)
       → Lobby: Everyone adds 3 songs via Spotify search
       → Host clicks "Start Game"
       → Round: Song preview plays for 30s
       → Everyone votes on who added it
       → Host reveals answer → scores update
       → Repeat until all songs used
       → Final Leaderboard
```

---

## 🏅 Scoring System

| Action | Points |
|--------|--------|
| Correctly guess who added a song | +2 pts |
| Nobody guesses your song | +3 bonus pts |

---

## 📱 Mobile Audio

Mobile browsers block autoplay. The `AudioPlayer` component shows a **"Tap to Enable Audio"** button on first load that unlocks audio for the session.

---

## 🔑 Environment Variables

| Variable | Where to get it |
|----------|----------------|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase → Project Settings → API |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase → Project Settings → API |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase → Project Settings → API |
| `SPOTIFY_CLIENT_ID` | Spotify Developer Dashboard |
| `SPOTIFY_CLIENT_SECRET` | Spotify Developer Dashboard |

---

## 🐛 Troubleshooting

**"No preview available" songs** — Spotify doesn't provide previews for all tracks. The app filters them out automatically. Try different songs.

**Real-time not updating** — Make sure you ran the full `schema.sql` including the `ALTER PUBLICATION supabase_realtime` commands.

**Audio not playing on iPhone** — Tap the "Tap to Enable Audio" button. iOS requires user interaction.

**Room code not found** — Codes are case-insensitive. Make sure the game hasn't started yet.
