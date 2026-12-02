# GitHub Wrap // Terminal Arcade

Turn your year on GitHub (1 January to now) into a 10-stage animated story recap styled as a retro terminal arcade game.

## Stack

- **Next.js (App Router)** + **TypeScript (strict)** + **Tailwind CSS v4**
- **Auth.js (`next-auth@beta`)** with GitHub OAuth (`read:user` scope only)
- **GitHub GraphQL API** (called strictly from the server)
- **Motion (`motion/react`)** for animations & `prefers-reduced-motion` support
- **`next/og`** for `1080x1920` PNG share cards
- **Web Audio API** for optional, muted-by-default 8-bit sound effects
- **Vitest** for unit tests

## Privacy & Security

- Requests **only** `read:user` scope — never `repo`.
- OAuth access tokens stay server-side in encrypted Auth.js JWT cookies and are never exposed to client components.
- Public repositories only (`privacy: PUBLIC` + server-side `!isPrivate` filter); private repository names and details are excluded from all stages and share cards.

## Local Setup

### 1. Install dependencies

```bash
npm install
```

### 2. Create a GitHub OAuth App

1. Open [GitHub Developer Settings](https://github.com/settings/developers) → **OAuth Apps** → **New OAuth App**.
2. Set:
   - **Application name**: `GitHub Wrap Local`
   - **Homepage URL**: `http://localhost:3000`
   - **Authorization callback URL**: `http://localhost:3000/api/auth/callback/github`
3. Generate a **Client Secret** and copy your **Client ID** and **Client Secret**.

### 3. Configure environment variables

Copy `.env.example` to `.env.local`:

```bash
cp .env.example .env.local
```

Generate `AUTH_SECRET` (or run `npx auth secret`) and fill in your GitHub OAuth credentials:

```env
AUTH_SECRET="your-generated-secret"
AUTH_GITHUB_ID="your-github-client-id"
AUTH_GITHUB_SECRET="your-github-client-secret"
```

### 4. Run locally

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) and click **`> PRESS START`** to sign in with GitHub.

## Scripts

- `npm run dev` — Start Next.js development server
- `npm test` — Run Vitest unit tests
- `npm run typecheck` — Run `tsc --noEmit`
- `npm run build` — Build for production

## Customizing Game Rules

All XP weights, level formulas, achievement thresholds, character class rules, and story timings are centralized in [`src/config/game-rules.ts`](src/config/game-rules.ts).

## Deploying to Vercel

1. Push this repository to GitHub (or import it into [Vercel](https://vercel.com/new)).
2. Create a **production** GitHub OAuth App in [GitHub Developer Settings](https://github.com/settings/developers):
   - **Homepage URL**: `https://your-app.vercel.app`
   - **Authorization callback URL**: `https://your-app.vercel.app/api/auth/callback/github`
3. In your Vercel project's **Settings → Environment Variables**, add:
   - `AUTH_SECRET`
   - `AUTH_GITHUB_ID`
   - `AUTH_GITHUB_SECRET`
4. Deploy. Any developer who visits your Vercel URL can sign in with their own GitHub account to generate their recap and `1080x1920` share card.
