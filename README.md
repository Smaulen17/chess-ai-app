# ♞ Chess AI

A full-stack chess app where you play against Stockfish AI with coaching, leaderboard, and authentication.

**Stack:** Next.js 14 · TypeScript · Tailwind CSS · Supabase · Stockfish WASM · Zustand

---

## Features

- ♟ Play vs Stockfish AI — 5 difficulty levels (600–2000 Elo)
- 🦉 AI Coach — real-time tips and commentary
- ⏱ Time controls — 1+0 to 30+0
- 🎨 5 board themes — Classic, Ocean, Forest, Sunset, Midnight
- 🔍 Analysis mode — move both sides freely
- 🔐 Google + GitHub auth via Supabase
- 💾 Auto-save game results after each game
- 🏆 Global leaderboard (wins/losses/draws)
- 🌙 Dark/light mode
- 📱 Fully responsive

---

## Setup

### 1. Install dependencies

```bash
npm install
```

### 2. Environment variables

```bash
cp .env.local.example .env.local
```

Fill in your Supabase credentials:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
```

### 3. Supabase database

Run in Supabase → SQL Editor:

```sql
-- Profiles (extends Supabase auth)
create table profiles (
  id uuid references auth.users on delete cascade primary key,
  username text unique,
  avatar_url text,
  created_at timestamp default now()
);

-- Game history
create table games (
  id uuid default gen_random_uuid() primary key,
  player_id uuid references profiles(id) on delete cascade,
  result text check (result in ('win', 'loss', 'draw')),
  player_color text check (player_color in ('w', 'b')),
  difficulty int,
  moves int,
  duration int,
  pgn text,
  created_at timestamp default now()
);

-- Leaderboard view
create view leaderboard as
select
  p.username,
  count(*) filter (where g.result = 'win') as wins,
  count(*) filter (where g.result = 'loss') as losses,
  count(*) filter (where g.result = 'draw') as draws,
  count(*) as total_games
from profiles p
left join games g on g.player_id = p.id
group by p.username
order by wins desc;

alter view public.leaderboard set (security_invoker = true);

-- Row level security
alter table profiles enable row level security;
alter table games enable row level security;

create policy "Users can view all profiles" on profiles for select using (true);
create policy "Users can update own profile" on profiles for update using (auth.uid() = id);
create policy "Users can insert own profile" on profiles for insert with check (auth.uid() = id);

create policy "Users can view all games" on games for select using (true);
create policy "Users can insert own games" on games for insert with check (auth.uid() = player_id);

-- Auto-create profile on signup
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, username)
  values (
    new.id,
    coalesce(
      new.raw_user_meta_data->>'user_name',
      new.raw_user_meta_data->>'name',
      split_part(new.email, '@', 1),
      'Player'
    )
  );
  return new;
end;
$$ language plpgsql security definer;

create or replace trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();
```

### 4. OAuth providers

In Supabase → Authentication → Providers, enable **Google** and **GitHub**.

Add redirect URLs:
- Local: `http://localhost:3000/**`
- Production: `https://your-app.vercel.app/**`

### 5. Stockfish engine

Download from https://github.com/nicvagn/stockfish-js/releases:
- `stockfish.js`
- `stockfish.wasm`

Place both files in `public/stockfish/`.

> Without Stockfish: AI falls back to random legal moves.

### 6. Run

```bash
npm run dev
```

Open http://localhost:3000

---

## Project Structure

```
src/
├── app/
│   ├── layout.tsx          # Root layout with ThemeProvider
│   ├── page.tsx            # Main game page
│   └── globals.css         # Global styles
├── components/
│   ├── AuthModal.tsx       # Google + GitHub sign in
│   ├── Leaderboard.tsx     # Leaderboard from Supabase
│   ├── ThemeProvider.tsx   # Dark/light theme
│   └── game/
│       ├── ChessBoard.tsx  # Board with full chess rules
│       ├── AICoach.tsx     # Coaching panel
│       └── SettingsPanel.tsx # Difficulty, theme, time
├── hooks/
│   ├── useAuth.ts          # Supabase auth hook
│   └── useStockfish.ts     # Stockfish WASM hook
├── store/
│   └── gameStore.ts        # Zustand state + game saving
├── lib/supabase/
│   └── supabase.ts         # Supabase client + types
└── types/
    └── index.ts            # TypeScript types
```

---

## Deploy to Vercel

1. Push to GitHub
2. Import repo on vercel.com
3. Add env variables:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
4. Deploy
