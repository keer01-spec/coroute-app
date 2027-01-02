# CoRoute

Campus ride sharing for IIT (ISM) Dhanbad. Students going the same way form a group and split the fare.

## Features
- Sign up and log in
- Post, edit and cancel rides
- Two-stage destination matching (saved aliases, then AI)
- Ride ranking with visible scores
- Seat requests with host approval and no overbooking
- Private group chat and fare split

## Ranking
Destination 50%, time overlap 30%, pickup distance 20%.

## Tech stack
Next.js, TypeScript, Tailwind CSS, PostgreSQL (Neon), Drizzle ORM, Better Auth, Zod, Vercel AI SDK with Gemini

## Run locally
1. `npm install`
2. Create `.env.local`:
```
DATABASE_URL=
BETTER_AUTH_SECRET=
BETTER_AUTH_URL=http://localhost:3000
GOOGLE_GENERATIVE_AI_API_KEY=
```
3. `npx drizzle-kit push`
4. `npx tsx db/seed.ts`
5. `npx tsx db/seed-pickups.ts`
6. `npm run dev`

## Testing
Log in and open `/api/compare` to compare alias and AI matching.

## Future improvements
Map, waitlist, reminders and invite links