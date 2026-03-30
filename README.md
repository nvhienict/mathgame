# Math Game MVP

A classroom-friendly real-time multiplayer math quiz web app inspired by Kahoot, designed for Grades 1-5. A teacher hosts a room, kids join with a game PIN or QR code, and everyone answers the same 10 multiple-choice math questions live.

## What the app does

- Lets a teacher create a live game room by grade and topic
- Generates a unique 6-digit game PIN plus a QR code join link
- Supports a player lobby with live join updates
- Runs 10 timed multiple-choice math questions in real time
- Scores answers using correctness plus speed bonus
- Shows a leaderboard after every round and final top 3 winners

## Tech stack

- Next.js 16 with App Router
- React 19 + TypeScript
- Tailwind CSS
- Socket.IO for real-time room updates
- Custom Node server to host Next.js and Socket.IO together
- In-memory session store for MVP runtime state
- Static JSON question bank

## Folder structure

```text
app/
  api/
  game/[pin]/
  host/setup/
  join/
  lobby/[pin]/
  results/[pin]/
components/
data/
lib/
server/
types/
public/
```

## How to install

```bash
npm install
```

## How to run locally

1. Copy `.env.example` to `.env.local` if you want to customize the app URL.
2. Install dependencies:

```bash
npm install
```

3. Start the dev server:

```bash
npm run dev
```

4. Open [http://localhost:3000](http://localhost:3000)

## How real-time multiplayer works

- A custom `server/index.ts` file starts both the Next.js app and a Socket.IO server on the same port.
- Session state lives in `server/store.ts` using an in-memory `Map`.
- Players and hosts subscribe to a room named after the game PIN.
- REST API routes create sessions, join players, start games, submit answers, and reset sessions.
- After every important state change, the server emits a fresh session snapshot over Socket.IO so all connected clients stay in sync.

## Seed data

- `data/questions.json` contains 1000 seed questions across Grades 1-5.
- Questions include id, grade, topic, prompt text, 4 answer options, and the correct answer index.

## MVP limitations

- Sessions are in memory only, so restarting the server clears active games.
- There is no authentication, persistence, or teacher moderation tooling yet.
- The app is built for local development MVP use, not production-scale hosting.
- QR codes are generated on the client after room creation.
- Answer history is intentionally lightweight and not stored long-term.

## Suggested next improvements

- Persist sessions and results in a database
- Add teacher controls for pausing, skipping, and manual next-question pacing
- Add sound effects, celebratory animations, and more avatar choices
- Add reconnect recovery and stronger host/player authorization
- Add larger question banks and question authoring tools

## Main flows included

- Landing page with Host Game / Join Game
- Host setup page
- Join page
- Live lobby
- Host and player game views
- Final results page
- Play again reset flow
